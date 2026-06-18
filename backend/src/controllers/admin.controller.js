const { Feedback, DataRemovalRequest, User, Job, Booking, Category } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

// ─── DASHBOARD STATS ─────────────────────────────────────────
exports.getDashboardStats = catchAsync(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const [
    totalCustomers,
    totalWorkers,
    pendingWorkerApprovals,
    activeUsers,
    totalBookings,
    pendingBookings,
    completedBookings,
    cancelledBookings,
    totalRevenueRaw,
    todayRevenueRaw,
    monthlyRevenueRaw,
    usersForChart,
    bookingsForChart,
    recentUsers,
    recentJobs
  ] = await Promise.all([
    User.count({ where: { role: 'patron' } }),
    User.count({ where: { role: 'service_partner' } }),
    User.count({ where: { role: 'service_partner', isVerified: false } }),
    User.count({ where: { isActive: true } }),
    Booking.count(),
    Booking.count({ where: { status: 'pending' } }),
    Booking.count({ where: { status: 'completed' } }),
    Booking.count({ where: { status: 'cancelled' } }),
    Booking.sum('proposedPrice', { where: { status: 'completed' } }),
    Booking.sum('proposedPrice', { 
      where: { 
        status: 'completed',
        updated_at: { [Op.gte]: today }
      } 
    }),
    Booking.sum('proposedPrice', { 
      where: { 
        status: 'completed',
        updated_at: { [Op.gte]: startOfMonth }
      } 
    }),
    User.findAll({
      attributes: ['role', 'created_at'],
      where: {
        created_at: {
          [Op.gte]: new Date(new Date().getFullYear(), 0, 1)
        }
      },
      raw: true
    }),
    Booking.findAll({
      include: [{
        model: Job,
        as: 'job',
        include: [{
          model: Category,
          as: 'category',
          attributes: ['name']
        }]
      }]
    }),
    User.findAll({
      attributes: ['userId', 'username', 'email', 'role', 'isActive', 'created_at'],
      order: [['created_at', 'DESC']],
      limit: 5
    }),
    Job.findAll({
      attributes: ['jobId', 'title', 'status', 'created_at'],
      include: [{ model: User, as: 'patron', attributes: ['username'] }],
      order: [['created_at', 'DESC']],
      limit: 5
    })
  ]);

  const totalRevenue = parseFloat(totalRevenueRaw) || 0;
  const todayRevenue = parseFloat(todayRevenueRaw) || 0;
  const monthlyRevenue = parseFloat(monthlyRevenueRaw) || 0;

  // Process registrations by month chart data
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const registrationsByMonth = months.map(m => ({ month: m, customers: 0, workers: 0 }));

  usersForChart.forEach(u => {
    const d = new Date(u.created_at || u.createdAt);
    const mIndex = d.getMonth();
    if (mIndex >= 0 && mIndex < 12) {
      if (u.role === 'patron') {
        registrationsByMonth[mIndex].customers++;
      } else if (u.role === 'service_partner') {
        registrationsByMonth[mIndex].workers++;
      }
    }
  });

  // Process bookings by category chart data
  const categoryCounts = {};
  bookingsForChart.forEach(b => {
    const name = b.job?.category?.name || 'Other';
    categoryCounts[name] = (categoryCounts[name] || 0) + 1;
  });

  const bookingsByCategory = Object.keys(categoryCounts).map(name => ({
    category: name,
    count: categoryCounts[name]
  }));

  // Process booking status distribution chart data
  const bookingStatusDistribution = {
    pending: pendingBookings,
    completed: completedBookings,
    cancelled: cancelledBookings,
    accepted: 0,
    in_progress: 0,
    rejected: 0
  };

  bookingsForChart.forEach(b => {
    if (b.status === 'accepted') bookingStatusDistribution.accepted++;
    if (b.status === 'in_progress') bookingStatusDistribution.in_progress++;
    if (b.status === 'rejected') bookingStatusDistribution.rejected++;
  });

  res.json({
    success: true,
    data: {
      userStats: {
        totalCustomers,
        totalWorkers,
        pendingWorkerApprovals,
        activeUsers
      },
      bookingStats: {
        totalBookings,
        pendingBookings,
        completedBookings,
        cancelledBookings
      },
      revenueStats: {
        totalRevenue,
        todayRevenue,
        monthlyRevenue
      },
      charts: {
        registrationsByMonth,
        bookingsByCategory,
        bookingStatusDistribution
      },
      recentUsers,
      recentJobs
    }
  });
});

// ─── USER MANAGEMENT ─────────────────────────────────────────
exports.getAllUsers = catchAsync(async (req, res) => {
  const { role, isActive, search, page = 1, limit = 20 } = req.query;
  const where = {};

  if (role) where.role = role;
  if (isActive !== undefined) where.isActive = isActive === 'true';
  if (search) {
    where[Op.or] = [
      { username: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
      { firstName: { [Op.iLike]: `%${search}%` } },
      { lastName: { [Op.iLike]: `%${search}%` } }
    ];
  }

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const { count, rows } = await User.findAndCountAll({
    where,
    attributes: { exclude: ['passwordHash'] },
    order: [['created_at', 'DESC']],
    limit: parseInt(limit),
    offset
  });

  res.json({
    success: true,
    data: {
      users: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / parseInt(limit))
      }
    }
  });
});

exports.updateUserRole = catchAsync(async (req, res) => {
  const { userId } = req.params;
  const { role } = req.body;

  if (!['patron', 'service_partner', 'steward', 'admin'].includes(role)) {
    throw new ApiError(400, 'INVALID_ROLE', 'Invalid role specified');
  }

  const user = await User.findByPk(userId);
  if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');

  // Prevent modifying superadmin role
  if (user.role === 'superadmin') {
    throw new ApiError(403, 'FORBIDDEN', 'Cannot modify superadmin role');
  }

  await user.update({ role });
  res.json({ success: true, data: user });
});

exports.toggleUserActive = catchAsync(async (req, res) => {
  const { userId } = req.params;
  
  const user = await User.findByPk(userId);
  if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');

  // Prevent deactivating superadmin
  if (user.role === 'superadmin') {
    throw new ApiError(403, 'FORBIDDEN', 'Cannot deactivate superadmin');
  }

  await user.update({ isActive: !user.isActive });
  res.json({ success: true, data: user, message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully` });
});

exports.toggleUserVerify = catchAsync(async (req, res) => {
  const { userId } = req.params;
  
  const user = await User.findByPk(userId);
  if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');

  // Prevent modifying superadmin
  if (user.role === 'superadmin') {
    throw new ApiError(403, 'FORBIDDEN', 'Cannot modify superadmin verification');
  }

  const newVerified = !user.isVerified;
  await user.update({ 
    isVerified: newVerified,
    verificationStatus: newVerified ? 'approved' : 'rejected',
    verifiedBy: req.user.userId,
    verifiedAt: new Date(),
    rejectionReason: newVerified ? null : 'Approval revoked by admin'
  });
  res.json({ success: true, data: user, message: `User verification status toggled to ${user.isVerified} successfully` });
});

// ─── JOB MANAGEMENT ─────────────────────────────────────────
exports.getAllJobs = catchAsync(async (req, res) => {
  const { status, search, page = 1, limit = 20 } = req.query;
  const where = {};

  if (status) where.status = status;
  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } }
    ];
  }

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const { count, rows } = await Job.findAndCountAll({
    where,
    include: [
      { model: Category, as: 'category', attributes: ['categoryId', 'name'] },
      { model: User, as: 'patron', attributes: ['userId', 'username', 'email'] }
    ],
    order: [['created_at', 'DESC']],
    limit: parseInt(limit),
    offset
  });

  res.json({
    success: true,
    data: {
      jobs: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / parseInt(limit))
      }
    }
  });
});

exports.adminUpdateJobStatus = catchAsync(async (req, res) => {
  const { jobId } = req.params;
  const { status, rejectionReason } = req.body;

  const job = await Job.findByPk(jobId);
  if (!job) throw new ApiError(404, 'NOT_FOUND', 'Job not found');

  const updates = { status };
  if (status === 'rejected' && rejectionReason) {
    updates.rejectionReason = rejectionReason;
  }
  if (status === 'approved') {
    updates.rejectionReason = null;
  }

  await job.update(updates);
  res.json({ success: true, data: job });
});

// ─── COMPLAINTS / FEEDBACK ──────────────────────────────────
exports.getComplaints = catchAsync(async (req, res) => {
  const { status, type } = req.query;
  const where = {};
  if (status) where.status = status;
  if (type) where.type = type;

  const feedbacks = await Feedback.findAll({
    where,
    include: [{ model: User, as: 'user', attributes: ['userId', 'username', 'email'] }],
    order: [['created_at', 'DESC']]
  });
  res.json({ success: true, data: feedbacks });
});

exports.updateComplaintStatus = catchAsync(async (req, res) => {
  const { feedbackId } = req.params;
  const { status, adminNotes } = req.body;
  
  const feedback = await Feedback.findByPk(feedbackId);
  if (!feedback) throw new ApiError(404, 'NOT_FOUND', 'Feedback not found');
  
  if (status) feedback.status = status;
  if (adminNotes) feedback.adminNotes = adminNotes;
  
  await feedback.save();
  res.json({ success: true, data: feedback });
});

// ─── DPDP GRIEVANCES ────────────────────────────────────────
exports.getRemovalRequests = catchAsync(async (req, res) => {
  const { status } = req.query;
  const where = {};
  if (status) where.status = status;

  const requests = await DataRemovalRequest.findAll({
    where,
    include: [{ model: User, as: 'user', attributes: ['userId', 'username', 'email', 'isActive'] }],
    order: [['created_at', 'DESC']]
  });
  res.json({ success: true, data: requests });
});

exports.updateRemovalRequest = catchAsync(async (req, res) => {
  const { requestId } = req.params;
  const { status, adminNotes } = req.body;
  
  const request = await DataRemovalRequest.findByPk(requestId, { include: ['user'] });
  if (!request) throw new ApiError(404, 'NOT_FOUND', 'Request not found');
  
  if (status) request.status = status;
  if (adminNotes) request.adminNotes = adminNotes;
  
  if (status === 'completed' && request.user) {
    // DPDP logic: Deactivate user and anonymize data
    const u = request.user;
    u.isActive = false;
    u.firstName = null;
    u.lastName = null;
    u.phone = null;
    u.avatarUrl = null;
    u.googleId = null;
    u.username = `erased_user_${u.userId.replace(/-/g, '')}`;
    u.email = `erased_${u.userId.replace(/-/g, '')}@moseva-erased.gov.in`;
    u.passwordHash = 'erased_' + require('crypto').randomBytes(16).toString('hex');
    u.bio = "This account's data has been erased in compliance with India's DPDP Act.";
    await u.save();
    
    request.completedAt = new Date();
  }
  
  await request.save();
  res.json({ success: true, data: request });
});

// ─── PLATFORM REPORTS / FINANCIALS ──────────────────────────
exports.getReportsStats = catchAsync(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  // 1. Fetch completed bookings to compute revenues and transaction ledger
  const completedBookings = await Booking.findAll({
    where: { status: 'completed' },
    include: [
      {
        model: User,
        as: 'patron',
        attributes: ['userId', 'firstName', 'lastName', 'username']
      },
      {
        model: User,
        as: 'servicePartner',
        attributes: ['userId', 'firstName', 'lastName', 'username', 'avatarUrl']
      },
      {
        model: Job,
        as: 'job',
        include: [{
          model: Category,
          as: 'category',
          attributes: ['name']
        }]
      }
    ],
    order: [['updated_at', 'DESC']]
  });

  // Calculate revenue totals
  let totalRevenue = 0;
  let todayRevenue = 0;
  let monthlyRevenue = 0;

  completedBookings.forEach(b => {
    const val = parseFloat(b.proposedPrice) || 0;
    totalRevenue += val;

    const bDate = new Date(b.updated_at || b.updatedAt);
    if (bDate >= today) {
      todayRevenue += val;
    }
    if (bDate >= startOfMonth) {
      monthlyRevenue += val;
    }
  });

  const totalCommission = totalRevenue * 0.20;

  // 2. Build Transaction Ledger list
  const ledger = completedBookings.map(b => {
    const amount = parseFloat(b.proposedPrice) || 0;
    return {
      bookingId: b.bookingId,
      customerName: b.patron ? `${b.patron.firstName || ''} ${b.patron.lastName || ''}`.trim() || `@${b.patron.username}` : 'Deleted Customer',
      workerName: b.servicePartner ? `${b.servicePartner.firstName || ''} ${b.servicePartner.lastName || ''}`.trim() || `@${b.servicePartner.username}` : 'Unassigned',
      category: b.job?.category?.name || 'Other',
      bookingAmount: amount,
      commission: amount * 0.20,
      paymentStatus: 'Cleared',
      transactionDate: b.updated_at || b.createdAt
    };
  });

  // 3. Revenue by Month chart (12 months of current year)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const revenueByMonth = months.map(m => ({ month: m, revenue: 0 }));
  completedBookings.forEach(b => {
    const val = parseFloat(b.proposedPrice) || 0;
    const bDate = new Date(b.updated_at || b.updatedAt);
    const mIndex = bDate.getMonth();
    if (mIndex >= 0 && mIndex < 12) {
      revenueByMonth[mIndex].revenue += val;
    }
  });

  // 4. Bookings by Category chart
  const categoryCounts = {};
  completedBookings.forEach(b => {
    const name = b.job?.category?.name || 'Other';
    categoryCounts[name] = (categoryCounts[name] || 0) + 1;
  });
  const bookingsByCategory = Object.keys(categoryCounts).map(name => ({
    category: name,
    count: categoryCounts[name]
  }));

  // 5. Top Workers by Completed Jobs & Earnings
  const workerStats = {};
  completedBookings.forEach(b => {
    if (!b.servicePartner) return;
    const w = b.servicePartner;
    const wId = w.userId;
    if (!workerStats[wId]) {
      workerStats[wId] = {
        userId: wId,
        firstName: w.firstName,
        lastName: w.lastName,
        username: w.username,
        avatarUrl: w.avatarUrl,
        completedJobsCount: 0,
        totalEarnings: 0
      };
    }
    workerStats[wId].completedJobsCount++;
    workerStats[wId].totalEarnings += parseFloat(b.proposedPrice) || 0;
  });
  const topWorkers = Object.values(workerStats)
    .sort((a, b) => b.completedJobsCount - a.completedJobsCount)
    .slice(0, 5);

  // 6. Customer Registration Trends by Month (patrons registered in current year)
  const usersForChart = await User.findAll({
    attributes: ['role', 'created_at'],
    where: {
      role: 'patron',
      created_at: {
        [Op.gte]: new Date(new Date().getFullYear(), 0, 1)
      }
    },
    raw: true
  });
  const customerRegistrationTrends = months.map(m => ({ month: m, count: 0 }));
  usersForChart.forEach(u => {
    const d = new Date(u.created_at || u.createdAt);
    const mIndex = d.getMonth();
    if (mIndex >= 0 && mIndex < 12) {
      customerRegistrationTrends[mIndex].count++;
    }
  });

  res.json({
    success: true,
    data: {
      metrics: {
        totalRevenue,
        todayRevenue,
        monthlyRevenue,
        totalCommission
      },
      ledger,
      charts: {
        revenueByMonth,
        bookingsByCategory,
        customerRegistrationTrends
      },
      topWorkers
    }
  });
});
