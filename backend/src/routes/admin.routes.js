const express = require('express');
const adminController = require('../controllers/admin.controller');
const authenticate = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication + admin, superadmin, or steward role
router.use(authenticate, authenticate.authorize('admin', 'superadmin', 'steward'));

// Dashboard stats
router.get('/dashboard', adminController.getDashboardStats);

// Reports & financial analytics
router.get('/reports', adminController.getReportsStats);

// User management
router.get('/users', adminController.getAllUsers);
router.put('/users/:userId/role', adminController.updateUserRole);
router.put('/users/:userId/toggle-active', adminController.toggleUserActive);
router.put('/users/:userId/toggle-verify', adminController.toggleUserVerify);

// Job management
router.get('/jobs', adminController.getAllJobs);
router.put('/jobs/:jobId/status', adminController.adminUpdateJobStatus);

// Customer complaints / feedback
router.get('/feedback', adminController.getComplaints);
router.put('/feedback/:feedbackId', adminController.updateComplaintStatus);

// DPDP data removal requests (grievances)
router.get('/dpdp', adminController.getRemovalRequests);
router.put('/dpdp/:requestId', adminController.updateRemovalRequest);

module.exports = router;
