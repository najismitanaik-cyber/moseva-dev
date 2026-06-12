// src/services/notification.service.js
const { admin, isInitialized } = require('../config/firebase');
const Notification = require('../models/Notification');
const User = require('../models/User');
const logger = require('../utils/logger');

class NotificationService {
  /**
   * General notification sender that persists to PostgreSQL and prepares FCM.
   * @param {string} userId - Recipient User ID
   * @param {Object} notificationData - Notification parameters
   * @param {string} notificationData.type - Notification type (e.g. booking_received, worker_assigned, completed)
   * @param {string} notificationData.title - Notification title
   * @param {string} notificationData.message - Notification description text
   * @param {string} [notificationData.entityType] - Associated model type (e.g. 'booking', 'chat')
   * @param {string} [notificationData.entityId] - Associated model ID
   * @param {string} [notificationData.actionUrl] - Client redirect path
   */
  async sendNotification(userId, { type, title, message, entityType, entityId, actionUrl }) {
    // 1. Persist to PostgreSQL database (local notifications tray)
    let localNotification = null;
    try {
      localNotification = await Notification.create({
        userId,
        type,
        title,
        message,
        entityType,
        entityId,
        actionUrl,
        isRead: false
      });
      logger.info(`Persisted local notification for user ${userId}: "${title}"`);
    } catch (dbErr) {
      logger.error('Failed to persist local notification in database:', dbErr);
    }

    // 2. Send via Firebase Cloud Messaging (FCM) if initialized
    try {
      const user = await User.findByPk(userId);
      // In a full production implementation, users would register their device FCM tokens,
      // which we could store on the User record (e.g., user.fcmToken).
      // We will look for an fcmToken attribute or fall back to mock delivery.
      const fcmToken = user && user.fcmToken;

      if (isInitialized() && fcmToken) {
        const payload = {
          token: fcmToken,
          notification: {
            title,
            body: message,
          },
          data: {
            type,
            entityType: entityType || '',
            entityId: entityId || '',
            actionUrl: actionUrl || '',
          },
        };

        const response = await admin.messaging().send(payload);
        logger.info(`Successfully sent FCM notification to user ${userId}. Message ID: ${response}`);
      } else {
        // FCM Simulator / Dev Log
        logger.info('\n==================================================');
        logger.info('🔔 FUTURE INTEGRATION: FIREBASE CLOUD MESSAGING (FCM)');
        logger.info(`Recipient User ID: ${userId}`);
        logger.info(`FCM Target Token: ${fcmToken || '(No FCM token registered for user)'}`);
        logger.info(`Payload:`);
        logger.info(`  - Title: ${title}`);
        logger.info(`  - Body: ${message}`);
        logger.info(`  - Data: type=${type}, entityType=${entityType || 'none'}, entityId=${entityId || 'none'}`);
        logger.info('==================================================\n');
      }
    } catch (fcmErr) {
      logger.error('Error in FCM notification pipeline:', fcmErr);
    }

    return localNotification;
  }

  /**
   * Send Booking notifications (Booking received, status changes, updates)
   */
  async sendBookingNotification(userId, bookingId, status, details = {}) {
    const title = `Booking Update - ${status.replace('_', ' ').toUpperCase()}`;
    const message = details.message || `Your booking status has been updated to "${status}".`;
    
    return this.sendNotification(userId, {
      type: `booking_${status}`,
      title,
      message,
      entityType: 'booking',
      entityId: bookingId,
      actionUrl: details.actionUrl || '/dashboard'
    });
  }

  /**
   * Send Worker assignment notifications
   */
  async sendWorkerAssignmentNotification(workerId, bookingId, details = {}) {
    const title = 'New Job Assigned';
    const message = details.message || 'You have been assigned to a new booking job.';
    
    return this.sendNotification(workerId, {
      type: 'worker_assigned',
      title,
      message,
      entityType: 'booking',
      entityId: bookingId,
      actionUrl: '/worker/dashboard'
    });
  }

  /**
   * Send Service completion notifications
   */
  async sendServiceCompletionNotification(userId, bookingId, details = {}) {
    const title = 'Service Completed';
    const message = details.message || 'Your service booking has been marked as completed. Please review and rate your partner.';
    
    return this.sendNotification(userId, {
      type: 'service_completed',
      title,
      message,
      entityType: 'booking',
      entityId: bookingId,
      actionUrl: '/dashboard'
    });
  }
}

module.exports = new NotificationService();
