// src/controllers/user.controller.js
const { User } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const notificationService = require('../services/notification.service');

// Get current logged-in user profile
exports.getMe = catchAsync(async (req, res) => {
  res.json({ success: true, data: req.user });
});

// Update current logged-in user profile
exports.updateMe = catchAsync(async (req, res) => {
  const { username, email } = req.body;

  // Check unique constraints if updated
  if (username && username !== req.user.username) {
    const existing = await User.findOne({ where: { username } });
    if (existing) {
      throw new ApiError(409, 'USERNAME_EXISTS', 'Username already taken');
    }
  }

  if (email && email !== req.user.email) {
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      throw new ApiError(409, 'EMAIL_EXISTS', 'Email already registered');
    }
  }

  await req.user.update(req.body);
  res.json({ success: true, data: req.user });
});

// Upload and set user avatar
exports.uploadAvatar = catchAsync(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'NO_FILE', 'Please upload a valid image file');
  }

  // Build the local static URL dynamically
  const avatarUrl = `${req.protocol}://${req.get('host')}/uploads/avatars/${req.file.filename}`;

  await req.user.update({ avatarUrl });

  res.json({
    success: true,
    data: {
      avatarUrl
    }
  });
});

// Upload and set user ID proof
exports.uploadIdProof = catchAsync(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'NO_FILE', 'Please upload a valid document file');
  }

  // Build the local static URL dynamically
  const idProofUrl = `${req.protocol}://${req.get('host')}/uploads/id-proofs/${req.file.filename}`;

  await req.user.update({ idProofUrl });

  res.json({
    success: true,
    data: {
      idProofUrl
    }
  });
});

// Get list of users (filtered by role, etc.)
exports.getUsers = catchAsync(async (req, res) => {
  const { role } = req.query;
  const where = {};
  if (role) {
    where.role = role;
  }
  const users = await User.findAll({
    where,
    attributes: { exclude: ['passwordHash'] }
  });
  res.json({ success: true, data: users });
});

// Submit worker profile for verification
exports.submitVerification = catchAsync(async (req, res) => {
  const user = req.user;

  if (user.role !== 'service_partner') {
    throw new ApiError(400, 'INVALID_ROLE', 'Only service partners can submit verification');
  }

  // Check required profile fields
  const requiredFields = [
    'avatarUrl',
    'aboutMe',
    'profession',
    'experience',
    'skills',
    'languagesKnown',
    'serviceCharges',
    'serviceArea',
    'idProofUrl'
  ];

  const missingFields = requiredFields.filter(f => !user[f] || (typeof user[f] === 'string' && user[f].trim() === ''));
  if (missingFields.length > 0) {
    throw new ApiError(400, 'INCOMPLETE_PROFILE', `Please complete all profile fields and upload ID proof before submitting. Missing: ${missingFields.join(', ')}`);
  }

  await user.update({ verificationStatus: 'pending' });

  // Send notification to worker
  await notificationService.sendNotification(user.userId, {
    type: 'verification_pending',
    title: 'Verification under review',
    message: 'Your worker verification is under review. A platform steward will audit your credentials shortly.',
    actionUrl: '/worker/dashboard'
  });

  res.json({ success: true, message: 'Profile submitted for verification successfully', data: user });
});

// Verify a worker (Steward/Admin only)
exports.verifyWorker = catchAsync(async (req, res) => {
  if (req.user.role !== 'steward' && req.user.role !== 'admin' && req.user.role !== 'superadmin') {
    throw new ApiError(403, 'FORBIDDEN', 'Only authorized stewards can verify workers');
  }

  const { userId } = req.params;
  const { status, rejectionReason } = req.body; // expected: 'approved' or 'rejected'

  const targetUser = await User.findByPk(userId);
  if (!targetUser) {
    throw new ApiError(404, 'NOT_FOUND', 'User not found');
  }

  if (targetUser.role !== 'service_partner') {
    throw new ApiError(400, 'INVALID_ROLE', 'Can only verify service partners');
  }

  if (status === 'approved') {
    await targetUser.update({
      verificationStatus: 'approved',
      isVerified: true,
      verifiedBy: req.user.userId,
      verifiedAt: new Date(),
      rejectionReason: null
    });

    // Send notification to worker
    await notificationService.sendNotification(targetUser.userId, {
      type: 'verification_approved',
      title: 'Account Approved',
      message: 'Your worker account has been approved.',
      actionUrl: '/worker/dashboard'
    });
  } else if (status === 'rejected') {
    if (!rejectionReason || rejectionReason.trim() === '') {
      throw new ApiError(400, 'REJECTION_REASON_REQUIRED', 'Please provide a reason for rejection');
    }

    await targetUser.update({
      verificationStatus: 'rejected',
      isVerified: false,
      verifiedBy: req.user.userId,
      verifiedAt: new Date(),
      rejectionReason: rejectionReason
    });

    // Send notification to worker
    await notificationService.sendNotification(targetUser.userId, {
      type: 'verification_rejected',
      title: 'Account Rejected',
      message: 'Your worker account was rejected.',
      actionUrl: '/worker/profile'
    });
  } else {
    throw new ApiError(400, 'INVALID_STATUS', 'Status must be approved or rejected');
  }

  res.json({ success: true, data: targetUser });
});
