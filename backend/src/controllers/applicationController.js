/**
 * Application Controller
 * Handles job applications, match scoring, and status management
 */
const { Application, Job, JobSkill, Skill, User, ResumeData, ResumeSkill } = require('../models');
const pythonService = require('../services/pythonService');

/**
 * Apply to a job - triggers match scoring
 */
exports.applyToJob = async (req, res, next) => {
  try {
    const { jobId } = req.body;

    // Verify job exists and is open
    const job = await Job.findByPk(jobId, {
      include: [{
        model: JobSkill,
        as: 'jobSkills',
        include: [{ model: Skill, as: 'skill' }],
      }],
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    if (job.status !== 'open') {
      return res.status(400).json({ error: 'This job is no longer accepting applications.' });
    }

    // Check if already applied
    const existingApp = await Application.findOne({
      where: { userId: req.user.id, jobId },
    });

    if (existingApp) {
      return res.status(409).json({ error: 'You have already applied to this job.' });
    }

    // Get user's resume data
    const resume = await ResumeData.findOne({
      where: { userId: req.user.id },
      include: [{
        model: ResumeSkill,
        as: 'resumeSkills',
        include: [{ model: Skill, as: 'skill' }],
      }],
    });

    if (!resume) {
      return res.status(400).json({ error: 'Please upload your resume before applying.' });
    }

    // Prepare data for matching
    const resumeSkillNames = resume.resumeSkills.map(rs => rs.skill.name);
    const jobSkillNames = job.jobSkills.map(js => js.skill.name);

    const resumePayload = {
      skills: resumeSkillNames,
      experience: resume.experience,
      education: resume.education,
      years_of_experience: resume.yearsOfExperience,
      summary: resume.summary,
    };

    const jobPayload = {
      title: job.title,
      description: job.description,
      required_skills: jobSkillNames,
      min_experience: job.minExperience,
      max_experience: job.maxExperience,
      location: job.location,
    };

    // Get match score from Python service
    const matchResult = await pythonService.matchJob(resumePayload, jobPayload);

    // Create application
    const application = await Application.create({
      userId: req.user.id,
      jobId: job.id,
      resumeId: resume.id,
      matchScore: matchResult.match_score || 0,
      missingSkills: matchResult.missing_skills || [],
      recommendations: matchResult.recommendations || [],
      status: 'pending',
      appliedAt: new Date(),
    });

    res.status(201).json({
      message: 'Application submitted successfully',
      application: {
        ...application.toJSON(),
        job: {
          id: job.id,
          title: job.title,
          company: job.company,
          location: job.location,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user's applications
 */
exports.getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: Job,
          as: 'job',
          include: [
            { model: User, as: 'recruiter', attributes: ['id', 'fullName', 'email'] },
            {
              model: JobSkill,
              as: 'jobSkills',
              include: [{ model: Skill, as: 'skill' }],
            },
          ],
        },
      ],
      order: [['appliedAt', 'DESC']],
    });

    res.json({ applications });
  } catch (error) {
    next(error);
  }
};

/**
 * Update application status (Recruiter only)
 */
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'reviewed', 'shortlisted', 'rejected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    const application = await Application.findByPk(req.params.id, {
      include: [{ model: Job, as: 'job' }],
    });

    if (!application) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    // Only the recruiter who owns the job or admin can update
    if (application.job.recruiterId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied.' });
    }

    await application.update({ status });

    res.json({ message: 'Application status updated', application });
  } catch (error) {
    next(error);
  }
};
