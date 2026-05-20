/**
 * Resume Controller
 * Handles resume upload, parsing via Python service, and data storage
 */
const path = require('path');
const multer = require('multer');
const { ResumeData, ResumeSkill, Skill, User } = require('../models');
const pythonService = require('../services/pythonService');

// Multer configuration for PDF uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueName = `resume_${req.user.id}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

exports.uploadMiddleware = upload.single('resume');

/**
 * Upload and parse a resume
 */
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF file.' });
    }

    const filePath = req.file.path;
    const fileName = req.file.originalname;

    // Send to Python service for parsing
    const parsedData = await pythonService.parseResume(filePath);

    // Find or create resume data record for this user
    let resumeData = await ResumeData.findOne({ where: { userId: req.user.id } });

    const resumeFields = {
      userId: req.user.id,
      filePath: filePath,
      fileName: fileName,
      rawText: parsedData.raw_text || '',
      experience: parsedData.experience || [],
      education: parsedData.education || [],
      summary: parsedData.summary || '',
      yearsOfExperience: parsedData.years_of_experience || 0,
      parsedAt: new Date(),
    };

    if (resumeData) {
      await resumeData.update(resumeFields);
    } else {
      resumeData = await ResumeData.create(resumeFields);
    }

    // Clear existing resume skills and add new ones
    await ResumeSkill.destroy({ where: { resumeId: resumeData.id } });

    if (parsedData.skills && parsedData.skills.length > 0) {
      for (const skillName of parsedData.skills) {
        // Normalize skill name
        const normalizedName = skillName.trim().split(' ').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        ).join(' ');
        
        // Find or create the skill in master list
        let [skill] = await Skill.findOrCreate({
          where: { name: normalizedName },
          defaults: { name: normalizedName, category: 'technical' },
        });

        await ResumeSkill.create({
          resumeId: resumeData.id,
          skillId: skill.id,
          proficiency: 'intermediate',
        });
      }
    }

    // Fetch complete resume data with skills
    const fullResume = await ResumeData.findByPk(resumeData.id, {
      include: [{
        model: ResumeSkill,
        as: 'resumeSkills',
        include: [{ model: Skill, as: 'skill' }],
      }],
    });

    res.status(200).json({
      message: 'Resume uploaded and parsed successfully',
      resume: fullResume,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user's resume data
 */
exports.getMyResume = async (req, res, next) => {
  try {
    const resume = await ResumeData.findOne({
      where: { userId: req.user.id },
      include: [{
        model: ResumeSkill,
        as: 'resumeSkills',
        include: [{ model: Skill, as: 'skill' }],
      }],
    });

    if (!resume) {
      return res.status(404).json({ error: 'No resume found. Please upload your resume.' });
    }

    res.json({ resume });
  } catch (error) {
    next(error);
  }
};
