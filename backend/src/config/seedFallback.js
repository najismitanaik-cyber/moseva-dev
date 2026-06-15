// src/config/seedFallback.js
const bcrypt = require('bcrypt');

async function seedFallback(models) {
  console.log('🌱 Initializing SQLite fallback in-memory seeder...');

  try {
    const { User, Category, Job, Booking } = models;

    // 1. Seed Categories if empty
    const categoryCount = await Category.count();
    let cleaningCat, cookingCat, babysittingCat, elderlyCareCat, laundryCat, drivingCat, tutoringCat, homeMaintenanceCat, domesticSupportCat;

    if (categoryCount === 0) {
      console.log('Seeding default categories in SQLite...');
      cleaningCat = await Category.create({ name: 'Cleaning Services', slug: 'cleaning-services', description: 'Residential, deep clean, and move-out support' });
      cookingCat = await Category.create({ name: 'Cooking Services', slug: 'cooking-services', description: 'Experienced home chefs and festival food preparers' });
      babysittingCat = await Category.create({ name: 'Babysitting & Childcare', slug: 'babysitting-childcare', description: 'Trusted child sitters and baby care specialists' });
      elderlyCareCat = await Category.create({ name: 'Elderly Care', slug: 'elderly-care', description: 'Compassionate care, medical accompaniment, and support' });
      laundryCat = await Category.create({ name: 'Laundry & Washing', slug: 'laundry-washing', description: 'Ironing, dry cleaning, and everyday washing assistance' });
      drivingCat = await Category.create({ name: 'Driving Assistance', slug: 'driving-assistance', description: 'Licensed private drivers and local courier logistics' });
      tutoringCat = await Category.create({ name: 'Tutoring Services', slug: 'tutoring-services', description: 'School academic subjects and remote skill learning support' });
      homeMaintenanceCat = await Category.create({ name: 'Home Maintenance', slug: 'home-maintenance', description: 'Plumbing, electrical, carpentry, and handyperson services' });
      domesticSupportCat = await Category.create({ name: 'Domestic Support Services', slug: 'domestic-support-services', description: 'Local grocery helpers, garden work, and helper tasks' });
    } else {
      cleaningCat = await Category.findOne({ where: { name: 'Cleaning Services' } });
      cookingCat = await Category.findOne({ where: { name: 'Cooking Services' } });
      babysittingCat = await Category.findOne({ where: { name: 'Babysitting & Childcare' } });
      elderlyCareCat = await Category.findOne({ where: { name: 'Elderly Care' } });
      laundryCat = await Category.findOne({ where: { name: 'Laundry & Washing' } });
      drivingCat = await Category.findOne({ where: { name: 'Driving Assistance' } });
      tutoringCat = await Category.findOne({ where: { name: 'Tutoring Services' } });
      homeMaintenanceCat = await Category.findOne({ where: { name: 'Home Maintenance' } });
      domesticSupportCat = await Category.findOne({ where: { name: 'Domestic Support Services' } });
    }

    // Hash password for dummy users
    const defaultPasswordHash = 'password123'; // Will be auto-hashed by model hooks

    // 2. Seed Admin Users (No fake customers/workers)
    console.log('Seeding simulated admin accounts in SQLite...');

    // Superadmin: superadmin@moseva.com
    const superadmin = await User.create({
      username: 'superadmin',
      email: 'superadmin@moseva.com',
      passwordHash: defaultPasswordHash,
      role: 'superadmin',
      firstName: 'Super',
      lastName: 'Admin',
      isVerified: true,
      phone: '9999999999',
      bio: 'System Administrator for MoSeva Platform backoffice operations.'
    });

    const superadmin2 = await User.create({
      username: 'system_admin',
      email: 'admin@moseva.in',
      passwordHash: defaultPasswordHash,
      role: 'superadmin',
      firstName: 'System',
      lastName: 'Admin',
      isVerified: true,
      phone: '9999999998',
      bio: 'Lead System Operations Admin for managing platform integrations and critical roles.'
    });

    console.log('Admin accounts seeded successfully. No mock production data generated.');

    console.log('🎉 Seeding of SQLite in-memory database completed successfully.');
  } catch (err) {
    console.error('❌ Failed seeding in-memory database:', err);
  }
}

module.exports = seedFallback;
