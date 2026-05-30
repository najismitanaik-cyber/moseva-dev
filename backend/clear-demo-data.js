const { sequelize, User, Job, Booking, Conversation, Message, RefreshToken, Feedback, DataRemovalRequest } = require('./src/models');

async function clearData() {
  console.log('🧹 Purging all MoSeva simulated demo data...');

  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // 1. Wipe all dependent transactions and accounts
    console.log('Truncating tables...');
    await Booking.destroy({ where: {}, truncate: { cascade: true } });
    await Job.destroy({ where: {}, truncate: { cascade: true } });
    await Conversation.destroy({ where: {}, truncate: { cascade: true } });
    await Message.destroy({ where: {}, truncate: { cascade: true } });
    await RefreshToken.destroy({ where: {}, truncate: { cascade: true } });
    await Feedback.destroy({ where: {}, truncate: { cascade: true } });
    await DataRemovalRequest.destroy({ where: {}, truncate: { cascade: true } });
    await User.destroy({ where: {}, truncate: { cascade: true } });
    
    console.log('Tables cleared successfully.');

    // 2. Seed a single clean Administrative / Steward account
    console.log('Seeding clean system admin account...');
    const adminUser = await User.create({
      username: 'system_admin',
      email: 'admin@moseva.in',
      passwordHash: 'password123', // Will be auto-hashed by model hooks
      role: 'admin',
      firstName: 'System',
      lastName: 'Admin',
      phone: '9999999999',
      isVerified: true,
      bio: 'Primary system administrator for verification and moderation audits.'
    });

    console.log('\n==================================================');
    console.log('🎉 MOSEVA CLEANUP AND ADMIN SEED COMPLETE!');
    console.log('==================================================');
    console.log('All mock client/worker accounts have been deleted.');
    console.log('You can now log in to the Moderator dashboard using:');
    console.log(`\n📧 Admin Email: ${adminUser.email}`);
    console.log('🔑 Password: password123');
    console.log('==================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Cleanup crashed with error:', error);
    process.exit(1);
  }
}

clearData();
