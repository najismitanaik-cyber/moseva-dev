const request = require('supertest');
const app = require('../src/app');
const { connectDatabase, sequelize } = require('../src/config/database');
const { User } = require('../src/models');
const AuthService = require('../src/services/auth.service');

describe('Admin Dashboard API Endpoint', () => {
  let superadminToken;
  let customerToken;
  let stewardToken;

  beforeAll(async () => {
    // 1. Establish database connection
    await connectDatabase();

    // 2. Find or create users for test scope so it works on any database
    const [superadminUser] = await User.findOrCreate({
      where: { email: 'superadmin_test@moseva.com' },
      defaults: {
        username: 'superadmin_test',
        passwordHash: 'testpassword123',
        role: 'superadmin',
        isVerified: true
      }
    });

    const [customerUser] = await User.findOrCreate({
      where: { email: 'customer_test@moseva.com' },
      defaults: {
        username: 'customer_test',
        passwordHash: 'testpassword123',
        role: 'patron',
        isVerified: true
      }
    });

    const [stewardUser] = await User.findOrCreate({
      where: { email: 'steward_test@moseva.com' },
      defaults: {
        username: 'steward_test',
        passwordHash: 'testpassword123',
        role: 'steward',
        isVerified: true
      }
    });

    // Generate tokens
    superadminToken = AuthService.generateAccessToken(superadminUser);
    customerToken = AuthService.generateAccessToken(customerUser);
    stewardToken = AuthService.generateAccessToken(stewardUser);
  });

  afterAll(async () => {
    // Clean up created test users
    await User.destroy({
      where: {
        email: [
          'superadmin_test@moseva.com',
          'customer_test@moseva.com',
          'steward_test@moseva.com'
        ]
      }
    });
    await sequelize.close();
  });

  it('should block anonymous request to admin dashboard', async () => {
    const res = await request(app).get('/api/v1/admin/dashboard');
    expect(res.statusCode).toEqual(401);
    expect(res.body.success).toEqual(false);
  });

  it('should block regular customer request to admin dashboard', async () => {
    const res = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(res.statusCode).toEqual(403);
    expect(res.body.success).toEqual(false);
    expect(res.body.error.code).toEqual('FORBIDDEN');
  });

  it('should allow steward request to admin dashboard', async () => {
    const res = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${stewardToken}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('userStats');
    expect(res.body.data).toHaveProperty('bookingStats');
    expect(res.body.data).toHaveProperty('revenueStats');
  });

  it('should allow superadmin request to admin dashboard and return live stats', async () => {
    const res = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${superadminToken}`);
    
    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    
    const { userStats, bookingStats, revenueStats, charts } = res.body.data;
    
    // Validate User Stats structure and correctness
    expect(userStats).toHaveProperty('totalCustomers');
    expect(userStats).toHaveProperty('totalWorkers');
    expect(userStats).toHaveProperty('pendingWorkerApprovals');
    expect(userStats).toHaveProperty('activeUsers');

    // Validate Booking Stats structure
    expect(bookingStats).toHaveProperty('totalBookings');
    expect(bookingStats).toHaveProperty('pendingBookings');
    expect(bookingStats).toHaveProperty('completedBookings');
    expect(bookingStats).toHaveProperty('cancelledBookings');

    // Validate Revenue Stats structure
    expect(revenueStats).toHaveProperty('totalRevenue');
    expect(revenueStats).toHaveProperty('todayRevenue');
    expect(revenueStats).toHaveProperty('monthlyRevenue');

    // Validate Charts data structure
    expect(charts).toHaveProperty('registrationsByMonth');
    expect(charts.registrationsByMonth).toHaveLength(12);
    expect(charts).toHaveProperty('bookingsByCategory');
    expect(charts).toHaveProperty('bookingStatusDistribution');
  });
});
