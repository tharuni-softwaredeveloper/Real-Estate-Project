const express = require('express');
const router = express.Router();

const notificationController = require('../controllers/notificationController');
const auth = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// Get user notifications
router.get('/', auth, notificationController.getNotifications);

// Get unread notifications count
router.get('/unread-count', auth, notificationController.getUnreadCount);

// Mark notification as read
router.put('/:id/read', auth, notificationController.markAsRead);

// Mark all notifications as read
router.put('/read-all', auth, notificationController.markAllAsRead);

// Delete notification
router.delete('/:id', auth, notificationController.deleteNotification);

// Get notification settings
router.get('/settings', auth, notificationController.getNotificationSettings);

// Update notification settings
router.put('/settings', auth, validate('updateNotificationSettings'), notificationController.updateNotificationSettings);

// Get property alerts
router.get('/alerts', auth, notificationController.getPropertyAlerts);

// Create property alert
router.post('/alerts', auth, validate('createPropertyAlert'), notificationController.createPropertyAlert);

// Update property alert
router.put('/alerts/:id', auth, validate('updatePropertyAlert'), notificationController.updatePropertyAlert);

// Delete property alert
router.delete('/alerts/:id', auth, notificationController.deletePropertyAlert);

module.exports = router;