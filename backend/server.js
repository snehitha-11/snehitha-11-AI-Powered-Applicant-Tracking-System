/**
 * Server Entry Point
 * Initializes database connection and starts the Express server
 */
require('dotenv').config();
const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    // Sync all models
    await sequelize.sync();
    console.log('✅ Database models synchronized.');

    // Seed default admin and recruiter users if none exist
    try {
      const { User } = require('./src/models');
      const adminExists = await User.findOne({ where: { role: 'admin' } });
      if (!adminExists) {
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('admin123', 12);
        await User.create({
          email: 'admin@resumeai.com',
          passwordHash: hashedPassword,
          fullName: 'System Admin',
          role: 'admin',
        });
        console.log('✅ Default admin user created (admin@resumeai.com / admin123)');
      }

      const recruiterExists = await User.findOne({ where: { role: 'recruiter' } });
      if (!recruiterExists) {
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('recruiter123', 12);
        await User.create({
          email: 'recruiter@hireflow.com',
          passwordHash: hashedPassword,
          fullName: 'Talent Acquisition',
          role: 'recruiter',
        });
        console.log('✅ Default recruiter user created (recruiter@hireflow.com / recruiter123)');
      }
    } catch (seedError) {
      console.warn('⚠️ Seeding skipped or encountered a non-critical error:', seedError.message);
    }

    // Seed some default skills if none exist
    const { Skill } = require('./src/models');
    const skillCount = await Skill.count();
    if (skillCount === 0) {
      const defaultSkills = [
        // Technical Skills
        { name: 'JavaScript', category: 'technical' },
        { name: 'TypeScript', category: 'technical' },
        { name: 'Python', category: 'technical' },
        { name: 'Java', category: 'technical' },
        { name: 'C++', category: 'technical' },
        { name: 'C#', category: 'technical' },
        { name: 'Go', category: 'technical' },
        { name: 'Rust', category: 'technical' },
        { name: 'Ruby', category: 'technical' },
        { name: 'PHP', category: 'technical' },
        { name: 'Swift', category: 'technical' },
        { name: 'Kotlin', category: 'technical' },
        { name: 'React', category: 'technical' },
        { name: 'Angular', category: 'technical' },
        { name: 'Vue.js', category: 'technical' },
        { name: 'Node.js', category: 'technical' },
        { name: 'Express.js', category: 'technical' },
        { name: 'Django', category: 'technical' },
        { name: 'Flask', category: 'technical' },
        { name: 'Spring Boot', category: 'technical' },
        { name: 'Next.js', category: 'technical' },
        { name: 'HTML', category: 'technical' },
        { name: 'CSS', category: 'technical' },
        { name: 'SQL', category: 'technical' },
        { name: 'NoSQL', category: 'technical' },
        { name: 'GraphQL', category: 'technical' },
        { name: 'REST API', category: 'technical' },
        { name: 'Machine Learning', category: 'technical' },
        { name: 'Deep Learning', category: 'technical' },
        { name: 'Data Science', category: 'technical' },
        { name: 'DevOps', category: 'technical' },
        { name: 'Cloud Computing', category: 'technical' },
        // Tools
        { name: 'Docker', category: 'tool' },
        { name: 'Kubernetes', category: 'tool' },
        { name: 'AWS', category: 'tool' },
        { name: 'Azure', category: 'tool' },
        { name: 'GCP', category: 'tool' },
        { name: 'Git', category: 'tool' },
        { name: 'Jenkins', category: 'tool' },
        { name: 'PostgreSQL', category: 'tool' },
        { name: 'MongoDB', category: 'tool' },
        { name: 'Redis', category: 'tool' },
        { name: 'Elasticsearch', category: 'tool' },
        { name: 'Terraform', category: 'tool' },
        { name: 'Linux', category: 'tool' },
        { name: 'Jira', category: 'tool' },
        { name: 'Figma', category: 'tool' },
        // Soft Skills
        { name: 'Leadership', category: 'soft' },
        { name: 'Communication', category: 'soft' },
        { name: 'Problem Solving', category: 'soft' },
        { name: 'Teamwork', category: 'soft' },
        { name: 'Project Management', category: 'soft' },
        { name: 'Agile', category: 'soft' },
        { name: 'Scrum', category: 'soft' },
      ];
      await Skill.bulkCreate(defaultSkills, { ignoreDuplicates: true });
      console.log(`✅ Seeded ${defaultSkills.length} default skills.`);
    }

    // Start server
    app.listen(PORT, () => {
      console.log(`\n🚀 Backend server running on http://localhost:${PORT}`);
      console.log(`📚 API Docs: http://localhost:${PORT}/api-docs\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    if (error.errors) {
      error.errors.forEach(err => console.error(`- ${err.message}`));
    }
    process.exit(1);
  }
}

startServer();
