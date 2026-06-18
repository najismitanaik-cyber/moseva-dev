const { Sequelize } = require('sequelize');
const sequelize = new Sequelize('postgresql://postgres:Naji224@localhost:5432/postgres', { logging: false });

async function migrate() {
  try {
    await sequelize.query("UPDATE users SET role='service_partner', is_verified=true WHERE email='tpravalika198@gmail.com'");
    console.log('Successfully updated account!');
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}

migrate();
