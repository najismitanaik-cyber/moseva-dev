const request = require('supertest');
const app = require('../src/app');
const { connectDatabase, sequelize } = require('../src/config/database');
const { User } = require('../src/models');
const AuthService = require('../src/services/auth.service');

describe('Admin Reports API Endpoint', () => {
  let superadminToken;
  let customerToken;
  let stewardToken;

  beforeAll(async () => {
    // 1. Establish database connection
    await connectDatabase();

    // 2. Find or create users for test scope so it works on any database
    const [superadminUser] = await User.findOrCreate({
      where: { email: 'superadmin_reports_test@moseva.com' },
      defaults: {
        username: 'superadmin_reports_test',
        passwordHash: 'testpassword123',
        role: 'superadmin',
        isVerified: true
      }
    });

    const [customerUser] = await User.findOrCreate({
      where: { email: 'customer_reports_test@moseva.com' },
      defaults: {
        username: 'customer_reports_test',
        passwordHash: 'testpassword123',
        role: 'patron',
        isVerified: true
      }
    });

    const [stewardUser] = await User.findOrCreate({
      where: { email: 'steward_reports_test@moseva.com' },
      defaults: {
        username: 'steward_reports_test',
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
          'superadmin_reports_test@moseva.com',
          'customer_reports_test@moseva.com',
          'steward_reports_test@moseva.com'
        ]
      }
    });
    await sequelize.close();
  });

  it('should block anonymous request to admin reports page', async () => {
    const res = await request(app).get('/api/v1/admin/reports');
    expect(res.statusCode).toEqual(401);
    expect(res.body.success).toEqual(false);
  });

  it('should block regular customer request to admin reports page', async () => {
    const res = await request(app)
      .get('/api/v1/admin/reports')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(res.statusCode).toEqual(403);
    expect(res.body.success).toEqual(false);
    expect(res.body.error.code).toEqual('FORBIDDEN');
  });

  it('should allow steward request to admin reports page', async () => {
    const res = await request(app)
      .get('/api/v1/admin/reports')
      .set('Authorization', `Bearer ${stewardToken}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('metrics');
    expect(res.body.data).toHaveProperty('ledger');
    expect(res.body.data).toHaveProperty('charts');
    expect(res.body.data).toHaveProperty('topWorkers');
  });

  it('should allow superadmin request to admin reports and return complete reports details', async () => {
    const res = await request(app)
      .get('/api/v1/admin/reports')
      .set('Authorization', `Bearer ${superadminToken}`);
    
    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    
    const { metrics, ledger, charts, topWorkers } = res.body.data;
    
    // Validate Metrics structure
    expect(metrics).toHaveProperty('totalRevenue');
    expect(metrics).toHaveProperty('todayRevenue');
    expect(metrics).toHaveProperty('monthlyRevenue');
    expect(metrics).toHaveProperty('totalCommission');

    // Validate Ledger structure
    expect(Array.isArray(ledger)).toBe(true);

    // Validate Charts structure
    expect(charts).toHaveProperty('revenueByMonth');
    expect(charts.revenueByMonth).toHaveLength(12);
    expect(charts).toHaveProperty('bookingsByCategory');
    expect(charts).toHaveProperty('customerRegistrationTrends');
    expect(charts.customerRegistrationTrends).toHaveLength(12);

    // Validate Top Workers structure
    expect(Array.isArray(topWorkers)).toBe(true);
  });
});
