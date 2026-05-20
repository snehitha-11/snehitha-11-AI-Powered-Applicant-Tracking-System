const { Job, User, Skill, JobSkill, sequelize } = require('./src/models');

async function seedJobs() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database');

    const recruiter = await User.findOne({ where: { role: 'recruiter' } });
    if (!recruiter) {
      console.error('❌ No recruiter found. Run seed-users.js first.');
      process.exit(1);
    }

    const sampleJobs = [
      {
        title: 'Senior MERN Developer',
        company: 'TechSolutions Pune',
        location: 'Pune, Maharashtra',
        description: 'We are looking for a Senior MERN stack developer with 5+ years of experience in building scalable web applications.',
        employmentType: 'full-time',
        salaryRange: '18 - 25 LPA',
        minExperience: 5,
        maxExperience: 10,
        skills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript']
      },
      {
        title: 'Full Stack Java Developer',
        company: 'Innova Chennai',
        location: 'Chennai, Tamil Nadu',
        description: 'Seeking a Java Full Stack developer proficient in Spring Boot and Angular.',
        employmentType: 'full-time',
        salaryRange: '12 - 18 LPA',
        minExperience: 2,
        maxExperience: 5,
        skills: ['Java', 'Spring Boot', 'Angular', 'PostgreSQL']
      },
      {
        title: 'AI/ML Engineer',
        company: 'DataFlow Bangalore',
        location: 'Bangalore, Karnataka',
        description: 'Join our AI team to build state-of-the-art NLP models.',
        employmentType: 'full-time',
        salaryRange: '25 - 40 LPA',
        minExperience: 3,
        maxExperience: 8,
        skills: ['Python', 'PyTorch', 'NLP', 'Scikit-learn']
      }
    ];

    for (const jobData of sampleJobs) {
      const { skills, ...jobInfo } = jobData;
      const [job] = await Job.findOrCreate({
        where: { title: jobInfo.title, company: jobInfo.company },
        defaults: { ...jobInfo, recruiterId: recruiter.id, status: 'open' }
      });

      for (const skillName of skills) {
        try {
          const [skill] = await Skill.findOrCreate({
            where: { name: skillName },
            defaults: { name: skillName, category: 'technical' }
          });

          await JobSkill.findOrCreate({
            where: { jobId: job.id, skillId: skill.id },
            defaults: { jobId: job.id, skillId: skill.id, isRequired: true }
          });
        } catch (e) {
          console.log(`Skipping duplicate skill ${skillName} for job ${job.id}`);
        }
      }
    }

    console.log('✅ Sample jobs seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding jobs:', error);
    process.exit(1);
  }
}

seedJobs();
