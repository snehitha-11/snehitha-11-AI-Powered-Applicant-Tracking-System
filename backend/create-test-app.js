const { Application, Job, User, ResumeData, sequelize } = require('./src/models');

async function createTestApp() {
  try {
    await sequelize.authenticate();
    
    const candidate = await User.findOne({ where: { role: 'candidate' } });
    const job = await Job.findOne();
    const resume = await ResumeData.findOne({ where: { userId: candidate.id } });
    
    if (!candidate || !job || !resume) {
      console.log('Missing candidate, job, or resume to create application.');
      process.exit(0);
    }
    
    await Application.findOrCreate({
      where: { userId: candidate.id, jobId: job.id },
      defaults: {
        userId: candidate.id,
        jobId: job.id,
        resumeId: resume.id,
        matchScore: 85,
        status: 'pending'
      }
    });
    
    console.log(`✅ Created test application for ${candidate.email} to job ${job.title}`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

createTestApp();
