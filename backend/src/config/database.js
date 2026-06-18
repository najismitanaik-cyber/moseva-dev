// src/config/database.js
require('dotenv').config();
const { Sequelize } = require('sequelize');
const { execSync } = require('child_process');
const seedFallback = require('./seedFallback');

// 1. Determine database connection parameters
const dbUrl = process.env.DATABASE_URL;
let host = process.env.DB_HOST || 'localhost';
let port = process.env.DB_PORT || 5432;

if (dbUrl) {
  try {
    // Parse DATABASE_URL for host and port
    // Format: postgresql://user:password@host:port/database
    const match = dbUrl.match(/@([^:/]+)(?::(\d+))?/);
    if (match) {
      if (match[1]) host = match[1];
      if (match[2]) port = parseInt(match[2], 10);
    }
  } catch (e) {
    console.error('Error parsing DATABASE_URL:', e);
  }
}

// 2. Perform a fast, synchronous connection/DNS reachability check
let isInMemoryFallback = false;

if (host !== 'localhost' && host !== '127.0.0.1') {
  try {
    console.log(`🔍 Checking database host reachability: ${host}:${port}...`);
    
    // First, run a quick DNS lookup via Node's native dns module (fails instantly if host is DNS-unreachable/ENOTFOUND)
    const dnsCheckCmd = `node -e "require('dns').lookup('${host}', (err) => process.exit(err ? 1 : 0))"`;
    execSync(dnsCheckCmd, { stdio: 'ignore', timeout: 1500 });
    
    // Second, perform a fast TCP port connection test via a tiny synchronous Node script
    const tcpCheckCmd = `node -e "const net = require('net'); const s = net.connect(${port}, '${host}', () => { s.end(); process.exit(0); }); s.on('error', () => process.exit(1)); s.setTimeout(1200, () => process.exit(1));"`;
    execSync(tcpCheckCmd, { stdio: 'ignore' });
    
    console.log('✅ Primary database host is reachable and online.');
  } catch (err) {
    console.warn(`⚠️ Primary database host (${host}:${port}) is unreachable or paused.`);
    console.warn('⚠️ Activating SQLite in-memory fallback...');
    isInMemoryFallback = true;
  }
} else {
  // If it's a local database, check if it's actually running
  try {
    const tcpCheckCmd = `node -e "const net = require('net'); const s = net.connect(${port}, '${host}', () => { s.end(); process.exit(0); }); s.on('error', () => process.exit(1)); s.setTimeout(800, () => process.exit(1));"`;
    execSync(tcpCheckCmd, { stdio: 'ignore' });
  } catch (err) {
    console.warn('⚠️ Local PostgreSQL instance is not running.');
    console.warn('⚠️ Activating SQLite in-memory fallback...');
    isInMemoryFallback = true;
  }
}

// 3. Initialize the appropriate Sequelize instance
let sequelize;

if (isInMemoryFallback) {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false
  });
} else {
  sequelize = dbUrl
    ? new Sequelize(dbUrl, {
        dialect: 'postgres',
        logging: false,
        dialectOptions: process.env.NODE_ENV === 'production' ? {
          ssl: {
            require: true,
            rejectUnauthorized: false
          }
        } : {}
      })
    : new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'postgres',
        logging: false,
      });
}

// 4. Implement graceful connection and synchronization method
async function connectDatabase() {
  try {
    if (isInMemoryFallback) {
      console.log('🚀 Running in SQLite offline fallback mode.');
      
      // Dynamically require models to register relationships
      const models = require('../models');
      
      // SQLite starts completely empty, force-sync tables to create schemas
      await sequelize.sync({ force: true });
      console.log('🎉 SQLite in-memory database synchronized successfully.');
      
      // Populate SQLite memory database with simulated categories and active accounts
      await seedFallback(models);
    } else {
      await sequelize.authenticate();
      console.log('Database connection established successfully.');

      const models = require('../models');
      
      // Sync PostgreSQL tables
      await sequelize.sync({ alter: true });
      console.log('Database tables synchronized successfully.');

      // One-time migration: sync is_verified with verificationStatus for existing approved users
      try {
        await sequelize.query(`
          UPDATE users 
          SET verification_status = 'approved' 
          WHERE is_verified = true AND (verification_status IS NULL OR verification_status = 'pending')
        `);
        console.log('Successfully migrated verificationStatus for verified users.');
      } catch (migErr) {
        console.error('Failed to run verificationStatus migration:', migErr);
      }

      // Seed default categories if Postgres is empty
      const categoryCount = await models.Category.count();
      if (categoryCount === 0) {
        console.log('Seeding default categories...');
        const defaultCategories = [
          { name: 'Cleaning Services', slug: 'cleaning-services', description: 'Residential, deep clean, and move-out support' },
          { name: 'Cooking Services', slug: 'cooking-services', description: 'Experienced home chefs and festival food preparers' },
          { name: 'Babysitting & Childcare', slug: 'babysitting-childcare', description: 'Trusted child sitters and baby care specialists' },
          { name: 'Elderly Care', slug: 'elderly-care', description: 'Compassionate care, medical accompaniment, and support' },
          { name: 'Laundry & Washing', slug: 'laundry-washing', description: 'Ironing, dry cleaning, and everyday washing assistance' },
          { name: 'Driving Assistance', slug: 'driving-assistance', description: 'Licensed private drivers and local courier logistics' },
          { name: 'Tutoring Services', slug: 'tutoring-services', description: 'School academic subjects and remote skill learning support' },
          { name: 'Home Maintenance', slug: 'home-maintenance', description: 'Plumbing, electrical, carpentry, and handyperson services' },
          { name: 'Domestic Support Services', slug: 'domestic-support-services', description: 'Local grocery helpers, garden work, and helper tasks' }
        ];

        for (const cat of defaultCategories) {
          await models.Category.create(cat);
        }
        console.log('Default categories seeded successfully.');
      }
    }
  } catch (err) {
    console.error('Unable to connect to the database:', err);
    throw err;
  }
}

module.exports = { sequelize, connectDatabase };
