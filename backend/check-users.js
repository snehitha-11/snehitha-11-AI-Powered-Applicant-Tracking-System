const { User, sequelize } = require('./src/models');

async function checkUsers() {
  try {
    await sequelize.authenticate();
    const users = await User.findAll({
      attributes: ['id', 'email', 'role', 'fullName']
    });
    console.log('Current Users in DB:');
    console.table(users.map(u => u.toJSON()));
    process.exit(0);
  } catch (error) {
    console.error('Error checking users:', error);
    process.exit(1);
  }
}

checkUsers();
