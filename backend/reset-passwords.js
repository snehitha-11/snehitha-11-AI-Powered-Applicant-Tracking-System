const bcrypt = require('bcryptjs');
const { User, sequelize } = require('./src/models');

async function resetPasswords() {
  try {
    await sequelize.authenticate();
    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    // Update Admin
    await User.update(
      { passwordHash: hashedPassword },
      { where: { email: 'admin@resumeai.com' } }
    );
    console.log('✅ Admin password reset to: admin123');

    // Update Recruiter
    const recruiterHashedPassword = await bcrypt.hash('recruiter123', 12);
    await User.update(
      { passwordHash: recruiterHashedPassword },
      { where: { email: 'recruiter@hireflow.com' } }
    );
    console.log('✅ Recruiter password reset to: recruiter123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error resetting passwords:', error);
    process.exit(1);
  }
}

resetPasswords();
