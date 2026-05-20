const { Application, sequelize } = require('./src/models');

async function checkIndexes() {
  try {
    await sequelize.authenticate();
    console.log('✅ DB Connected');
    
    const indexes = await sequelize.getQueryInterface().showIndex('applications');
    console.log('Indexes for applications table:');
    console.log(JSON.stringify(indexes, null, 2));
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkIndexes();
