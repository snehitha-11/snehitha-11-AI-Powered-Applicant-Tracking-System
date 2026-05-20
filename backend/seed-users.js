const bcrypt = require('bcryptjs');
const { User, sequelize } = require('./src/models');

async function seedFixedUsers() {
  try {
    await sequelize.authenticate();
    const hashedPasswordAdmin = await bcrypt.hash('admin123', 12);
    const hashedPasswordRec = await bcrypt.hash('recruiter123', 12);
    
    // Upsert Admin
    const [admin, adminCreated] = await User.findOrCreate({
      where: { email: 'admin@resumeai.com' },
      defaults: {
        email: 'admin@resumeai.com',
        passwordHash: hashedPasswordAdmin,
        fullName: 'System Admin',
        role: 'admin'
      }
    });
    if (!adminCreated) {
      admin.passwordHash = hashedPasswordAdmin;
      admin.role = 'admin';
      await admin.save();
    }
    console.log('✅ Admin user ready: admin@resumeai.com / admin123');

    // Upsert Recruiter
    const [rec, recCreated] = await User.findOrCreate({
      where: { email: 'recruiter@hireflow.com' },
      defaults: {
        email: 'recruiter@hireflow.com',
        passwordHash: hashedPasswordRec,
        fullName: 'Talent Acquisition',
        role: 'recruiter'
      }
    });
    if (!recCreated) {
      rec.passwordHash = hashedPasswordRec;
      rec.role = 'recruiter';
      await rec.save();
    }
    console.log('✅ Recruiter user ready: recruiter@hireflow.com / recruiter123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    process.exit(1);
  }
}

seedFixedUsers();
