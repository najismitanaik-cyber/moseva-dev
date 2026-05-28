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

    // 2. Seed Users
    console.log('Seeding simulated social accounts in SQLite...');

    // Patron 1: Aarav Patnaik
    const patron1 = await User.create({
      username: 'aarav_patnaik',
      email: 'aarav@moseva.in',
      passwordHash: defaultPasswordHash,
      role: 'patron',
      firstName: 'Aarav',
      lastName: 'Patnaik',
      isVerified: true,
      phone: '9876543210',
      bio: 'Coffee planter and farm owner located in Tikiri, looking for handymen and transport support.'
    });

    // Patron 2: Nisha Tripathy
    const patron2 = await User.create({
      username: 'nisha_tripathy',
      email: 'nisha@moseva.in',
      passwordHash: defaultPasswordHash,
      role: 'patron',
      firstName: 'Nisha',
      lastName: 'Tripathy',
      isVerified: true,
      phone: '9876543211',
      bio: 'School headmaster in Kashipur town center, looking for cleaning and academic services.'
    });

    // Service Partner 1: Rajesh Naik
    const partner1 = await User.create({
      username: 'rajesh_naik',
      email: 'rajesh@moseva.in',
      passwordHash: defaultPasswordHash,
      role: 'service_partner',
      firstName: 'Rajesh',
      lastName: 'Naik',
      isVerified: true,
      phone: '9876543212',
      bio: 'Certified electrician and water pump mechanic from Sunger village. Expert in motor rewinding.'
    });

    // Service Partner 2: Sunita Majhi
    const partner2 = await User.create({
      username: 'sunita_majhi',
      email: 'sunita@moseva.in',
      passwordHash: defaultPasswordHash,
      role: 'service_partner',
      firstName: 'Sunita',
      lastName: 'Majhi',
      isVerified: true,
      phone: '9876543213',
      bio: 'Experienced in household support, sanitization, deep cleaning and festival setups. Located in Hadiguda.'
    });

    // Stewards / Moderators
    const steward1 = await User.create({
      username: 'devendra_mohanty',
      email: 'devendra@moseva.in',
      passwordHash: defaultPasswordHash,
      role: 'steward',
      firstName: 'Devendra',
      lastName: 'Mohanty',
      isVerified: true,
      phone: '9876543214',
      bio: 'Operations supervisor in Rayagada district backoffice, verifying local listings.'
    });

    const steward2 = await User.create({
      username: 'gitanjali_panda',
      email: 'gitanjali@moseva.in',
      passwordHash: defaultPasswordHash,
      role: 'steward',
      firstName: 'Gitanjali',
      lastName: 'Panda',
      isVerified: true,
      phone: '9876543215',
      bio: 'Community coordinator and supervisor specializing in agricultural and remote jobs.'
    });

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

    console.log('Simulated accounts seeded successfully.');

    // 3. Seed Jobs (using seeded categories if resolved)
    console.log('Seeding jobs in SQLite...');
    const job1 = await Job.create({
      patronId: patron1.userId,
      categoryId: homeMaintenanceCat ? homeMaintenanceCat.categoryId : null,
      title: 'Water Pump Installation & Electrical Fix',
      description: 'Need assistance fixing the agricultural water pump motor in Sunger village. The pump trips the breaker immediately on turning on. Requires toolkits and electrical multimeters.',
      budgetMin: 800.00,
      budgetMax: 1200.00,
      deadline: '2026-06-15',
      location: 'Sunger, Rayagada',
      locationType: 'onsite',
      status: 'approved',
      priority: 'high',
      viewedCount: 14
    });

    const job2 = await Job.create({
      patronId: patron1.userId,
      categoryId: drivingCat ? drivingCat.categoryId : null,
      title: 'Transporting Paddy Harvest Bags to Tikiri Mandi',
      description: 'Require a partner with a small tractor or trolley to transport 25 bags of paddy harvest from Podapadi farm fields to the Tikiri cooperative procurement center (Mandi). Distance is approximately 8km.',
      budgetMin: 2000.00,
      budgetMax: 2500.00,
      deadline: '2026-06-12',
      location: 'Podapadi - Tikiri, Rayagada',
      locationType: 'onsite',
      status: 'approved',
      priority: 'medium',
      viewedCount: 9
    });

    const job3 = await Job.create({
      patronId: patron2.userId,
      categoryId: cleaningCat ? cleaningCat.categoryId : null,
      title: 'Deep House Cleaning before Raja Festival',
      description: 'Looking for home cleaning support before the upcoming Raja Parba festival. Includes dusting high walls, kitchen oil stain removal, courtyard cleaning, and washing windows in Kashipur town center.',
      budgetMin: 1200.00,
      budgetMax: 1500.00,
      deadline: '2026-06-18',
      location: 'Kashipur, Rayagada',
      locationType: 'onsite',
      status: 'approved',
      priority: 'medium',
      viewedCount: 18
    });

    console.log('Jobs seeded successfully.');

    // 4. Seed Proposals / Bookings
    console.log('Seeding bookings/bids in SQLite...');
    await Booking.create({
      jobId: job1.jobId,
      patronId: patron1.userId,
      servicePartnerId: partner1.userId,
      proposedPrice: 1100.00,
      proposalText: 'I can do this tomorrow morning. I live in Sunger village and have standard handtools and replacement capacitors.',
      proposedTimeline: 1,
      status: 'pending'
    });

    await Booking.create({
      jobId: job3.jobId,
      patronId: patron2.userId,
      servicePartnerId: partner2.userId,
      proposedPrice: 1400.00,
      proposalText: 'I am available this Friday. I bring eco-friendly cleaning soaps and scrubbing tools from Hadiguda. Will clean your double-story home fully.',
      proposedTimeline: 2,
      status: 'pending'
    });

    console.log('🎉 Seeding of SQLite in-memory database completed successfully.');
  } catch (err) {
    console.error('❌ Failed seeding in-memory database:', err);
  }
}

module.exports = seedFallback;
