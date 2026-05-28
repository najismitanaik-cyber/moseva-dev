const { Sequelize } = require('sequelize');

const url = "postgresql://postgres:xpkYNrY7R1N6MFnK@db.hpktysxjplmteyswmpic.supabase.co:5432/postgres";

async function testSupabase() {
  console.log('Testing connection to Supabase database...');
  const sequelize = new Sequelize(url, {
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  });

  try {
    await sequelize.authenticate();
    console.log('🎉 SUCCESS! Connected to Supabase PostgreSQL successfully!');
    await sequelize.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Connection to Supabase failed:', err.message);
    process.exit(1);
  }
}

testSupabase();
