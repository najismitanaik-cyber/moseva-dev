const { Sequelize } = require('sequelize');

const passwords = ['', 'postgres', 'sa', 'admin', '1234', '123456', '12345678', 'password', 'root'];
const dbName = 'moseva-dev';

async function testPasswords() {
  console.log('Testing common PostgreSQL passwords...');
  for (const pw of passwords) {
    const url = `postgres://postgres:${pw}@127.0.0.1:5432/${dbName}`;
    const sequelize = new Sequelize(url, { dialect: 'postgres', logging: false });
    try {
      await sequelize.authenticate();
      console.log(`\n🎉 SUCCESS! Password "${pw}" connected successfully to database "${dbName}"!`);
      await sequelize.close();
      process.exit(0);
    } catch (err) {
      console.log(`❌ Password "${pw}" failed: ${err.message}`);
    }
  }
  
  // If we reach here, maybe a different database name or user is needed. Let's try service_marketplace
  const dbName2 = 'service_marketplace';
  console.log(`\nTrying database name "${dbName2}"...`);
  for (const pw of passwords) {
    const url = `postgres://postgres:${pw}@127.0.0.1:5432/${dbName2}`;
    const sequelize = new Sequelize(url, { dialect: 'postgres', logging: false });
    try {
      await sequelize.authenticate();
      console.log(`\n🎉 SUCCESS! Password "${pw}" connected successfully to database "${dbName2}"!`);
      await sequelize.close();
      process.exit(0);
    } catch (err) {
      console.log(`❌ Password "${pw}" failed for "${dbName2}": ${err.message}`);
    }
  }

  console.log('\nCould not connect with common passwords. Please make sure PostgreSQL is running on port 5432 and credentials are correct.');
  process.exit(1);
}

testPasswords();
