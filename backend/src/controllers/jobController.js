/**
 * Job Controller
 * Handles CRUD operations for jobs and applicant retrieval
 */
const { Op } = require('sequelize');
const { Job, JobSkill, Skill, User, Application, ResumeData, ResumeSkill } = require('../models');

/**
 * Create a new job listing (Recruiter only)
 */
exports.createJob = async (req, res, next) => {
  try {
    const { title, description, company, location, employmentType, minExperience, maxExperience, salaryRange, skills } = req.body;

    const job = await Job.create({
      recruiterId: req.user.id,
      title,
      description,
      company,
      location,
      employmentType: employmentType || 'full-time',
      minExperience: minExperience || 0,
      maxExperience: maxExperience || 99,
      salaryRange,
      status: 'open',
    });

    // Link skills to job
    if (skills && skills.length > 0) {
      const addedSkillIds = new Set();
      for (const skillItem of skills) {
        const skillName = skillItem.name || skillItem;
        if (!skillName || typeof skillName !== 'string') continue;
        
        // Normalize skill name
        const normalizedName = skillName.trim().split(' ').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        ).join(' ');
        
        // Find or create skill
        let [skill] = await Skill.findOrCreate({
          where: { name: normalizedName },
          defaults: { name: normalizedName, category: skillItem.category || 'technical' },
        });

        if (!addedSkillIds.has(skill.id)) {
          await JobSkill.create({
            jobId: job.id,
            skillId: skill.id,
            isRequired: skillItem.isRequired !== undefined ? skillItem.isRequired : true,
          });
          addedSkillIds.add(skill.id);
        }
      }
    }

    // Fetch the complete job with skills
    const fullJob = await Job.findByPk(job.id, {
      include: [
        {
          model: JobSkill,
          as: 'jobSkills',
          include: [{ model: Skill, as: 'skill' }],
        },
        { model: User, as: 'recruiter', attributes: ['id', 'fullName', 'email'] },
      ],
    });

    res.status(201).json({ message: 'Job created successfully', job: fullJob });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all jobs with filtering
 */
exports.getJobs = async (req, res, next) => {
  try {
    const { search, location, employmentType, minExperience, maxExperience, status, page = 1, limit = 20 } = req.query;

    const where = {};
    
    // Default: show only open jobs for non-recruiters
    if (req.user.role === 'candidate') {
      where.status = 'open';
    } else if (status) {
      where.status = status;
    }

    // If recruiter, only show their own jobs
    if (req.user.role === 'recruiter') {
      where.recruiterId = req.user.id;
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { company: { [Op.like]: `%${search}%` } },
      ];
    }

    if (location) {
      where.location = { [Op.like]: `%${location}%` };
    }

    if (employmentType) {
      where.employmentType = employmentType;
    }

    if (minExperience) {
      where.minExperience = { [Op.lte]: parseInt(minExperience) };
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const applicationInclude = {
      model: Application,
      as: 'applications',
      required: false,
      attributes: ['id', 'status'],
    };

    if (req.user.role === 'candidate') {
      applicationInclude.where = { userId: req.user.id };
    }

    const { rows: jobs, count: total } = await Job.findAndCountAll({
      where,
      include: [
        {
          model: JobSkill,
          as: 'jobSkills',
          include: [{ model: Skill, as: 'skill' }],
        },
        { model: User, as: 'recruiter', attributes: ['id', 'fullName', 'email'] },
        applicationInclude,
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
      distinct: true,
    });

    res.json({
      jobs,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single job by ID
 */
exports.getJob = async (req, res, next) => {
  try {
    const applicationInclude = {
      model: Application,
      as: 'applications',
      required: false,
      attributes: ['id', 'status'],
    };

    if (req.user.role === 'candidate') {
      applicationInclude.where = { userId: req.user.id };
    }

    const job = await Job.findByPk(req.params.id, {
      include: [
        {
          model: JobSkill,
          as: 'jobSkills',
          include: [{ model: Skill, as: 'skill' }],
        },
        { model: User, as: 'recruiter', attributes: ['id', 'fullName', 'email'] },
        applicationInclude,
      ],
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    res.json({ job });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a job (Recruiter who created it only)
 */
exports.updateJob = async (req, res, next) => {
  try {
    const job = await Job.findByPk(req.params.id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    // Only the recruiter who created the job or an admin can update
    if (job.recruiterId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only edit your own jobs.' });
    }

    const { title, description, company, location, employmentType, minExperience, maxExperience, salaryRange, status, skills } = req.body;

    await job.update({
      title: title || job.title,
      description: description || job.description,
      company: company || job.company,
      location: location !== undefined ? location : job.location,
      employmentType: employmentType || job.employmentType,
      minExperience: minExperience !== undefined ? minExperience : job.minExperience,
      maxExperience: maxExperience !== undefined ? maxExperience : job.maxExperience,
      salaryRange: salaryRange !== undefined ? salaryRange : job.salaryRange,
      status: status || job.status,
    });

    // Update skills if provided
    if (skills) {
      await JobSkill.destroy({ where: { jobId: job.id } });
      const addedSkillIds = new Set();
      for (const skillItem of skills) {
        const skillName = skillItem.name || skillItem;
        if (!skillName || typeof skillName !== 'string') continue;

        let [skill] = await Skill.findOrCreate({
          where: { name: { [Op.like]: skillName } },
          defaults: { name: skillName, category: skillItem.category || 'technical' },
        });
        
        if (!addedSkillIds.has(skill.id)) {
          await JobSkill.create({
            jobId: job.id,
            skillId: skill.id,
            isRequired: skillItem.isRequired !== undefined ? skillItem.isRequired : true,
          });
          addedSkillIds.add(skill.id);
        }
      }
    }

    // Fetch updated job
    const updatedJob = await Job.findByPk(job.id, {
      include: [
        {
          model: JobSkill,
          as: 'jobSkills',
          include: [{ model: Skill, as: 'skill' }],
        },
        { model: User, as: 'recruiter', attributes: ['id', 'fullName', 'email'] },
      ],
    });

    res.json({ message: 'Job updated successfully', job: updatedJob });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a job
 */
exports.deleteJob = async (req, res, next) => {
  try {
    console.log(`[DELETE] Job ID: ${req.params.id} by User ID: ${req.user.id}`);
    const job = await Job.findByPk(req.params.id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    if (job.recruiterId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only delete your own jobs.' });
    }

    // Delete related records first
    await JobSkill.destroy({ where: { jobId: job.id } });
    await Application.destroy({ where: { jobId: job.id } });
    await job.destroy();

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get applicants for a specific job (Recruiter only)
 */
exports.getApplicants = async (req, res, next) => {
  try {
    const job = await Job.findByPk(req.params.id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    if (job.recruiterId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const applications = await Application.findAll({
      where: { jobId: job.id },
      include: [
        { model: User, as: 'user', attributes: ['id', 'fullName', 'email', 'phone', 'location'] },
        { model: ResumeData, as: 'resume', attributes: ['id', 'filePath', 'fileName'] },
      ],
      order: [['matchScore', 'DESC']],
    });

    res.json({ job, applications });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all available skills (for dropdowns)
 */
exports.getSkills = async (req, res, next) => {
  try {
    const { search, category } = req.query;
    const where = {};
    if (search) where.name = { [Op.like]: `%${search}%` };
    if (category) where.category = category;

    const skills = await Skill.findAll({ where, order: [['name', 'ASC']], limit: 100 });
    res.json({ skills });
  } catch (error) {
    next(error);
  }
};
/**
 * Get recommended jobs for the current candidate based on skill match
 */
exports.getRecommendedJobs = async (req, res, next) => {
  try {
    if (req.user.role !== 'candidate') {
      return res.status(403).json({ error: 'Only candidates can get recommendations.' });
    }

    // 1. Get user's resume and skills
    const resume = await ResumeData.findOne({
      where: { userId: req.user.id },
      include: [{
        model: ResumeSkill,
        as: 'resumeSkills',
        include: [{ model: Skill, as: 'skill' }],
      }],
    });

    if (!resume) {
      return res.json({ jobs: [], message: 'Upload a resume to get personalized recommendations.' });
    }

    const candidateSkillIds = (resume.resumeSkills || []).map(rs => rs.skillId);

    // 2. Fetch all open jobs with their skills
    const jobs = await Job.findAll({
      where: { status: 'open' },
      include: [
        {
          model: JobSkill,
          as: 'jobSkills',
          include: [{ model: Skill, as: 'skill' }],
        },
        { model: User, as: 'recruiter', attributes: ['id', 'fullName', 'email'] },
        {
          model: Application,
          as: 'applications',
          where: { userId: req.user.id },
          required: false,
        }
      ],
    });

    // 3. Simple scoring: Count matching skills
    const recommendedJobs = jobs
      .filter(job => !job.applications || job.applications.length === 0) // Only recommend jobs they haven't applied to
      .map(job => {
        const jobSkillIds = (job.jobSkills || []).map(js => js.skillId);
        if (jobSkillIds.length === 0) return { ...job.toJSON(), recommendationScore: 0 };
        
        const matchCount = jobSkillIds.filter(id => candidateSkillIds.includes(id)).length;
        const score = (matchCount / jobSkillIds.length) * 100;
        
        return {
          ...job.toJSON(),
          recommendationScore: Math.round(score)
        };
      })
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, 5);

    res.json({ jobs: recommendedJobs });
  } catch (error) {
    next(error);
  }
};
