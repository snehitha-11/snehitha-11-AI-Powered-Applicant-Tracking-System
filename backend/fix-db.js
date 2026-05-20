const { sequelize } = require('./src/models');

async function fixDb() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database');
    
    // Drop applications table to remove the incorrect unique constraint on user_id
    await sequelize.getQueryInterface().dropTable('applications');
    console.log('✅ Dropped "applications" table. It will be recreated on next server start.');
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Error fixing database:', err);
    process.exit(1);
  }
}

fixDb();
