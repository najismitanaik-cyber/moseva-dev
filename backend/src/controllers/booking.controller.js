// src/controllers/booking.controller.js
const { Booking, Job, User, Category, Notification } = require('../models');
const { Op } = require('sequelize');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

// Get list of bookings for current user
exports.getBookings = catchAsync(async (req, res) => {
  const userId = req.user.userId;
  const role = req.user.role;

  let whereClause = {};
  if (role === 'patron') {
    whereClause.patronId = userId;
  } else if (role === 'service_partner') {
    whereClause.servicePartnerId = userId;
  }
  // Stewards can view all bookings

  const bookings = await Booking.findAll({
    where: whereClause,
    include: [
      {
        model: Job,
        as: 'job',
        attributes: ['jobId', 'title', 'status', 'budgetMin', 'budgetMax', 'location', 'deadline'],
        include: [
          { model: Category, as: 'category', attributes: ['categoryId', 'name'] }
        ]
      },
      { model: User, as: 'patron', attributes: ['userId', 'username', 'avatarUrl', 'firstName', 'lastName'] },
      { model: User, as: 'servicePartner', attributes: ['userId', 'username', 'avatarUrl', 'firstName', 'lastName'] }
    ],
    order: [['created_at', 'DESC']]
  });

  res.json({ success: true, data: bookings });
});

// Get specific booking details
exports.getBookingById = catchAsync(async (req, res) => {
  const { bookingId } = req.params;
  const userId = req.user.userId;
  const role = req.user.role;

  const booking = await Booking.findByPk(bookingId, {
    include: [
      {
        model: Job,
        as: 'job',
        include: [
          { model: Category, as: 'category', attributes: ['categoryId', 'name'] }
        ]
      },
      { model: User, as: 'patron', attributes: ['userId', 'username', 'avatarUrl', 'firstName', 'lastName'] },
      { model: User, as: 'servicePartner', attributes: ['userId', 'username', 'avatarUrl', 'firstName', 'lastName'] }
    ]
  });

  if (!booking) {
    throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  }

  // Auth check: Patron, partner, or steward
  if (role !== 'steward' && booking.patronId !== userId && booking.servicePartnerId !== userId) {
    throw new ApiError(403, 'FORBIDDEN', 'Access denied to this booking');
  }

  res.json({ success: true, data: booking });
});

// Service Partner only: Apply for an approved job OR Patron: Assign direct booking
exports.createBooking = catchAsync(async (req, res) => {
  const { jobId, proposalText, proposedPrice, proposedTimeline, servicePartnerId } = req.body;
  const isPatron = req.user.role === 'patron';

  if (!isPatron && req.user.role !== 'service_partner') {
    throw new ApiError(403, 'FORBIDDEN_ROLE', 'Only Patrons or Service Partners can create bookings');
  }

  // Validate job post
  const job = await Job.findByPk(jobId);
  if (!job) {
    throw new ApiError(404, 'JOB_NOT_FOUND', 'Job post not found');
  }

  // Allow direct bookings to bypass approved requirement since the patron makes it themselves
  if (job.status !== 'approved' && job.status !== 'pending') {
    throw new ApiError(400, 'JOB_NOT_APPROVED', 'This job post is not open for applications');
  }

  // If job is pending and patron is directly hiring, auto-approve it
  if (job.status === 'pending' && isPatron) {
    await job.update({ status: 'approved' });
  }

  const partnerId = isPatron ? servicePartnerId : req.user.userId;
  if (!partnerId) {
    throw new ApiError(400, 'PARTNER_REQUIRED', 'Service partner ID is required');
  }

  const partnerUser = await User.findByPk(partnerId);
  if (!partnerUser) {
    throw new ApiError(404, 'PARTNER_NOT_FOUND', 'Service partner not found');
  }
  if (partnerUser.verificationStatus !== 'approved') {
    throw new ApiError(403, 'PARTNER_NOT_APPROVED', 'Worker account must be approved by an admin before accepting or applying for jobs.');
  }

  // Check if partner already applied/assigned
  const existingApplication = await Booking.findOne({
    where: {
      jobId,
      servicePartnerId: partnerId,
      status: { [Op.ne]: 'rejected' }
    }
  });

  if (existingApplication) {
    throw new ApiError(400, 'APPLICATION_EXISTS', 'An active booking application already exists for this job');
  }

  // Create the booking application
  const booking = await Booking.create({
    jobId,
    servicePartnerId: partnerId,
    patronId: job.patronId,
    proposalText,
    proposedPrice,
    proposedTimeline,
    status: 'pending',
    startDate: null
  });

  // Create real-time notification records in database
  if (isPatron) {
    const patronUser = await User.findByPk(job.patronId);
    await Notification.create({
      userId: partnerId,
      type: 'booking_received',
      title: 'New Booking Request',
      message: `You have received a new direct booking request from ${patronUser ? patronUser.firstName : 'a customer'} for "${job.title}".`,
      entityType: 'booking',
      entityId: booking.bookingId,
      actionUrl: `/worker/dashboard`
    });
  } else {
    const partnerUser = await User.findByPk(partnerId);
    await Notification.create({
      userId: job.patronId,
      type: 'booking_received',
      title: 'New Proposal Received',
      message: `${partnerUser ? partnerUser.firstName : 'A service partner'} has applied for your job post: "${job.title}".`,
      entityType: 'booking',
      entityId: booking.bookingId,
      actionUrl: `/customer/bookings`
    });
  }

  const fullBooking = await Booking.findByPk(booking.bookingId, {
    include: [
      {
        model: Job,
        as: 'job',
        include: [
          { model: Category, as: 'category', attributes: ['categoryId', 'name'] }
        ]
      },
      { model: User, as: 'patron', attributes: ['userId', 'username', 'avatarUrl', 'firstName', 'lastName'] },
      { model: User, as: 'servicePartner', attributes: ['userId', 'username', 'avatarUrl', 'firstName', 'lastName'] }
    ]
  });

  res.status(201).json({ success: true, data: fullBooking });
});

// Accept booking application or request
exports.acceptBooking = catchAsync(async (req, res) => {
  const { bookingId } = req.params;
  const booking = await Booking.findByPk(bookingId);

  if (!booking) {
    throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  }

  const isPatron = req.user.role === 'patron';
  const isPartner = req.user.role === 'service_partner';

  if (isPatron && booking.patronId !== req.user.userId) {
    throw new ApiError(403, 'FORBIDDEN', 'You do not own the job associated with this booking');
  }
  if (isPartner && booking.servicePartnerId !== req.user.userId) {
    throw new ApiError(403, 'FORBIDDEN', 'You are not assigned to this booking');
  }
  if (!isPatron && !isPartner && req.user.role !== 'steward') {
    throw new ApiError(403, 'FORBIDDEN', 'Access denied to accept this booking');
  }

  if (booking.status !== 'pending') {
    throw new ApiError(400, 'INVALID_STATUS', `Booking is already ${booking.status}`);
  }

  const partnerUser = await User.findByPk(booking.servicePartnerId);
  if (!partnerUser || partnerUser.verificationStatus !== 'approved') {
    throw new ApiError(403, 'PARTNER_NOT_APPROVED', 'Worker account must be approved by an admin before accepting or applying for jobs.');
  }

  // Accept this booking
  await booking.update({
    status: 'accepted',
    startDate: new Date()
  });

  // Set the job status to 'in_progress'
  await Job.update({ status: 'in_progress' }, { where: { jobId: booking.jobId } });

  // Automatically reject all other pending applications for this job
  await Booking.update(
    { status: 'rejected' },
    {
      where: {
        jobId: booking.jobId,
        status: 'pending',
        bookingId: { [Op.ne]: bookingId }
      }
    }
  );

  // Create notifications
  const senderUser = await User.findByPk(req.user.userId);
  const job = await Job.findByPk(booking.jobId);

  if (isPatron) {
    // Notify the service partner
    await Notification.create({
      userId: booking.servicePartnerId,
      type: 'booking_accepted',
      title: 'Proposal Accepted',
      message: `Your proposal for the job "${job.title}" has been accepted by ${senderUser ? senderUser.firstName : 'the customer'}.`,
      entityType: 'booking',
      entityId: bookingId,
      actionUrl: `/worker/dashboard`
    });
  } else if (isPartner) {
    // Notify the patron
    await Notification.create({
      userId: booking.patronId,
      type: 'booking_accepted',
      title: 'Booking Request Accepted',
      message: `${senderUser ? senderUser.firstName : 'The service partner'} has accepted your direct booking request for "${job.title}".`,
      entityType: 'booking',
      entityId: bookingId,
      actionUrl: `/customer/bookings`
    });
  }

  res.json({ success: true, message: 'Booking accepted successfully', data: booking });
});

// Patron Owner: Reject application
exports.rejectBooking = catchAsync(async (req, res) => {
  const { bookingId } = req.params;
  const booking = await Booking.findByPk(bookingId);

  if (!booking) {
    throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  }

  if (booking.patronId !== req.user.userId) {
    throw new ApiError(403, 'FORBIDDEN', 'You do not own the job associated with this booking');
  }

  if (booking.status !== 'pending') {
    throw new ApiError(400, 'INVALID_STATUS', `Booking is already ${booking.status}`);
  }

  await booking.update({ status: 'rejected' });

  // Create notification for service partner
  const job = await Job.findByPk(booking.jobId);
  const patronUser = await User.findByPk(booking.patronId);
  await Notification.create({
    userId: booking.servicePartnerId,
    type: 'system',
    title: 'Proposal Declined',
    message: `Your proposal for the job "${job.title}" was declined by ${patronUser ? patronUser.firstName : 'the customer'}.`,
    entityType: 'booking',
    entityId: bookingId,
    actionUrl: `/worker/dashboard`
  });

  res.json({ success: true, message: 'Application rejected successfully', data: booking });
});

// Complete booking
exports.completeBooking = catchAsync(async (req, res) => {
  const { bookingId } = req.params;
  const booking = await Booking.findByPk(bookingId);

  if (!booking) {
    throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  }

  // Only patron or service partner can complete
  if (booking.patronId !== req.user.userId && booking.servicePartnerId !== req.user.userId) {
    throw new ApiError(403, 'FORBIDDEN', 'Access denied to complete this booking');
  }

  if (booking.status !== 'accepted') {
    throw new ApiError(400, 'INVALID_STATUS', 'Only accepted bookings in progress can be completed');
  }

  await booking.update({
    status: 'completed',
    endDate: new Date()
  });

  // Set job to completed
  await Job.update({ status: 'completed' }, { where: { jobId: booking.jobId } });

  // Create notification for the other party
  const senderUser = await User.findByPk(req.user.userId);
  const job = await Job.findByPk(booking.jobId);
  const recipientId = req.user.userId === booking.patronId ? booking.servicePartnerId : booking.patronId;
  const isPatron = req.user.userId === booking.patronId;

  await Notification.create({
    userId: recipientId,
    type: 'system',
    title: 'Booking Completed',
    message: `The booking for "${job.title}" has been marked completed by ${senderUser ? senderUser.firstName : 'the other party'}.`,
    entityType: 'booking',
    entityId: bookingId,
    actionUrl: isPatron ? `/worker/dashboard` : `/customer/bookings`
  });

  res.json({ success: true, message: 'Booking completed successfully', data: booking });
});

// Cancel booking
exports.cancelBooking = catchAsync(async (req, res) => {
  const { bookingId } = req.params;
  const { cancellationReason } = req.body;

  const booking = await Booking.findByPk(bookingId);

  if (!booking) {
    throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  }

  // Only patron, service partner, or administration can cancel
  const isAdmin = ['admin', 'superadmin', 'steward'].includes(req.user.role);
  if (!isAdmin && booking.patronId !== req.user.userId && booking.servicePartnerId !== req.user.userId) {
    throw new ApiError(403, 'FORBIDDEN', 'Access denied to cancel this booking');
  }

  if (['completed', 'cancelled', 'rejected'].includes(booking.status)) {
    throw new ApiError(400, 'INVALID_STATUS', `Cannot cancel a booking that is ${booking.status}`);
  }

  await booking.update({
    status: 'cancelled',
    cancellationReason
  });

  // If the booking was accepted and in progress, revert the job status back to approved
  if (booking.status === 'accepted') {
    await Job.update({ status: 'approved' }, { where: { jobId: booking.jobId } });
  }

  // Create notification for the other party (if cancelled by patron or partner)
  if (booking.patronId === req.user.userId || booking.servicePartnerId === req.user.userId) {
    const senderUser = await User.findByPk(req.user.userId);
    const job = await Job.findByPk(booking.jobId);
    const recipientId = req.user.userId === booking.patronId ? booking.servicePartnerId : booking.patronId;
    const isPatron = req.user.userId === booking.patronId;

    await Notification.create({
      userId: recipientId,
      type: 'system',
      title: 'Booking Cancelled',
      message: `The booking for "${job.title}" has been cancelled by ${senderUser ? senderUser.firstName : 'the other party'}. Reason: ${cancellationReason || 'No reason specified'}`,
      entityType: 'booking',
      entityId: bookingId,
      actionUrl: isPatron ? `/worker/dashboard` : `/customer/bookings`
    });
  }

  res.json({ success: true, message: 'Booking cancelled successfully', data: booking });
});
