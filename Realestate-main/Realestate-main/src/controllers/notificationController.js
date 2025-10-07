const database = require('../config/database');
const { formatDate, formatRelativeTime } = require('../utils/helpers');
const { ValidationError, NotFoundError, AuthorizationError } = require('../middleware/errorHandler');
const { ERROR_MESSAGES, SUCCESS_MESSAGES } = require('../utils/constants');

// Get user notifications
const getNotifications = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        // Get notifications
        const notifications = await database.all(
            `SELECT 
                n.id, n.type, n.title, n.message, n.data, n.is_read, n.created_at
             FROM notifications n
             WHERE n.user_id = ?
             ORDER BY n.created_at DESC
             LIMIT ? OFFSET ?`,
            [userId, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM notifications WHERE user_id = ?',
            [userId]
        );

        const total = countResult.total;

        // Get unread count
        const unreadResult = await database.get(
            'SELECT COUNT(*) as unread FROM notifications WHERE user_id = ? AND is_read = FALSE',
            [userId]
        );

        const unreadCount = unreadResult.unread;

        // Format notifications
        const formattedNotifications = notifications.map(notification => ({
            id: notification.id,
            type: notification.type,
            title: notification.title,
            message: notification.message,
            data: notification.data ? JSON.parse(notification.data) : {},
            isRead: notification.is_read,
            createdAt: formatDate(notification.created_at),
            relativeTime: formatRelativeTime(notification.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                notifications: formattedNotifications,
                unreadCount,
                total,
                page,
                limit
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get unread notifications count
const getUnreadCount = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const result = await database.get(
            'SELECT COUNT(*) as unreadCount FROM notifications WHERE user_id = ? AND is_read = FALSE',
            [userId]
        );
        res.status(200).json({ success: true, data: { unreadCount: result.unreadCount } });
    } catch (error) {
        next(error);
    }
};

// Mark notification as read
const markAsRead = async (req, res, next) => {
    try {
        const notificationId = req.params.id;
        const userId = req.user.id;

        // Check if notification exists and belongs to user
        const notification = await database.get(
            'SELECT id FROM notifications WHERE id = ? AND user_id = ?',
            [notificationId, userId]
        );

        if (!notification) {
            throw new NotFoundError('Notification not found');
        }

        // Mark as read
        await database.run(
            'UPDATE notifications SET is_read = TRUE WHERE id = ?',
            [notificationId]
        );

        res.status(200).json({
            success: true,
            message: 'Notification marked as read'
        });

    } catch (error) {
        next(error);
    }
};

// Mark all notifications as read
const markAllAsRead = async (req, res, next) => {
    try {
        const userId = req.user.id;

        // Mark all as read
        await database.run(
            'UPDATE notifications SET is_read = TRUE WHERE user_id = ?',
            [userId]
        );

        res.status(200).json({
            success: true,
            message: 'All notifications marked as read'
        });

    } catch (error) {
        next(error);
    }
};

// Delete notification
const deleteNotification = async (req, res, next) => {
    try {
        const notificationId = req.params.id;
        const userId = req.user.id;

        // Check if notification exists and belongs to user
        const notification = await database.get(
            'SELECT id FROM notifications WHERE id = ? AND user_id = ?',
            [notificationId, userId]
        );

        if (!notification) {
            throw new NotFoundError('Notification not found');
        }

        // Delete notification
        await database.run(
            'DELETE FROM notifications WHERE id = ?',
            [notificationId]
        );

        res.status(200).json({
            success: true,
            message: 'Notification deleted'
        });

    } catch (error) {
        next(error);
    }
};

// Get notification settings
const getNotificationSettings = async (req, res, next) => {
    try {
        const userId = req.user.id;

        // Get user's notification settings
        const settings = await database.get(
            'SELECT * FROM notification_settings WHERE user_id = ?',
            [userId]
        );

        if (!settings) {
            // Create default settings
            await database.run(
                `INSERT INTO notification_settings (
                    user_id, email_notifications, sms_notifications, push_notifications,
                    property_alerts, price_drops, new_properties, inquiry_updates
                ) VALUES (?, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE)`,
                [userId]
            );

            const defaultSettings = {
                emailNotifications: true,
                smsNotifications: true,
                pushNotifications: true,
                propertyAlerts: true,
                priceDrops: true,
                newProperties: true,
                inquiryUpdates: true
            };

            return res.status(200).json({
                success: true,
                data: { settings: defaultSettings }
            });
        }

        const formattedSettings = {
            emailNotifications: settings.email_notifications,
            smsNotifications: settings.sms_notifications,
            pushNotifications: settings.push_notifications,
            propertyAlerts: settings.property_alerts,
            priceDrops: settings.price_drops,
            newProperties: settings.new_properties,
            inquiryUpdates: settings.inquiry_updates
        };

        res.status(200).json({
            success: true,
            data: { settings: formattedSettings }
        });

    } catch (error) {
        next(error);
    }
};

// Update notification settings
const updateNotificationSettings = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const {
            emailNotifications,
            smsNotifications,
            pushNotifications,
            propertyAlerts,
            priceDrops,
            newProperties,
            inquiryUpdates
        } = req.body;

        // Update settings
        await database.run(
            `UPDATE notification_settings SET
                email_notifications = ?,
                sms_notifications = ?,
                push_notifications = ?,
                property_alerts = ?,
                price_drops = ?,
                new_properties = ?,
                inquiry_updates = ?
             WHERE user_id = ?`,
            [
                emailNotifications, smsNotifications, pushNotifications,
                propertyAlerts, priceDrops, newProperties, inquiryUpdates,
                userId
            ]
        );

        res.status(200).json({
            success: true,
            message: SUCCESS_MESSAGES.SETTINGS_UPDATED
        });

    } catch (error) {
        next(error);
    }
};

// Get property alerts
const getPropertyAlerts = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        // Get property alerts
        const alerts = await database.all(
            `SELECT 
                pa.id, pa.name, pa.property_for, pa.property_type, pa.city, pa.locality,
                pa.min_price, pa.max_price, pa.min_area, pa.max_area, pa.bedrooms,
                pa.is_active, pa.created_at,
                COUNT(p.id) as matching_properties
             FROM property_alerts pa
             LEFT JOIN properties p ON (
                 p.property_for = pa.property_for AND
                 p.expected_price BETWEEN pa.min_price AND pa.max_price AND
                 p.built_up_area BETWEEN pa.min_area AND pa.max_area AND
                 p.bedrooms = pa.bedrooms AND
                 p.status = 'active'
             )
             WHERE pa.user_id = ?
             GROUP BY pa.id
             ORDER BY pa.created_at DESC
             LIMIT ? OFFSET ?`,
            [userId, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM property_alerts WHERE user_id = ?',
            [userId]
        );

        const total = countResult.total;

        // Format alerts
        const formattedAlerts = alerts.map(alert => ({
            id: alert.id,
            name: alert.name,
            propertyFor: alert.property_for,
            propertyType: alert.property_type,
            location: {
                city: alert.city,
                locality: alert.locality
            },
            priceRange: {
                min: alert.min_price,
                max: alert.max_price
            },
            areaRange: {
                min: alert.min_area,
                max: alert.max_area
            },
            bedrooms: alert.bedrooms,
            isActive: alert.is_active,
            matchingProperties: alert.matching_properties,
            createdAt: formatDate(alert.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                alerts: formattedAlerts,
                total,
                page,
                limit
            }
        });

    } catch (error) {
        next(error);
    }
};

// Create property alert
const createPropertyAlert = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const {
            name,
            propertyFor,
            propertyType,
            city,
            locality,
            minPrice,
            maxPrice,
            minArea,
            maxArea,
            bedrooms
        } = req.body;

        // Validate price range
        if (minPrice >= maxPrice) {
            throw new ValidationError('Maximum price must be greater than minimum price');
        }

        // Validate area range
        if (minArea >= maxArea) {
            throw new ValidationError('Maximum area must be greater than minimum area');
        }

        // Create alert
        const alertResult = await database.run(
            `INSERT INTO property_alerts (
                user_id, name, property_for, property_type, city, locality,
                min_price, max_price, min_area, max_area, bedrooms
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId, name, propertyFor, propertyType, city, locality,
                minPrice, maxPrice, minArea, maxArea, bedrooms
            ]
        );

        res.status(201).json({
            success: true,
            message: SUCCESS_MESSAGES.ALERT_CREATED,
            data: {
                alertId: alertResult.id
            }
        });

    } catch (error) {
        next(error);
    }
};

// Update property alert
const updatePropertyAlert = async (req, res, next) => {
    try {
        const alertId = req.params.id;
        const userId = req.user.id;
        const {
            name,
            propertyFor,
            propertyType,
            city,
            locality,
            minPrice,
            maxPrice,
            minArea,
            maxArea,
            bedrooms,
            isActive
        } = req.body;

        // Check if alert exists and belongs to user
        const alert = await database.get(
            'SELECT id FROM property_alerts WHERE id = ? AND user_id = ?',
            [alertId, userId]
        );

        if (!alert) {
            throw new NotFoundError('Property alert not found');
        }

        // Update alert
        const updateFields = [];
        const updateValues = [];

        if (name) {
            updateFields.push('name = ?');
            updateValues.push(name);
        }

        if (propertyFor) {
            updateFields.push('property_for = ?');
            updateValues.push(propertyFor);
        }

        if (propertyType) {
            updateFields.push('property_type = ?');
            updateValues.push(propertyType);
        }

        if (city) {
            updateFields.push('city = ?');
            updateValues.push(city);
        }

        if (locality) {
            updateFields.push('locality = ?');
            updateValues.push(locality);
        }

        if (minPrice !== undefined) {
            updateFields.push('min_price = ?');
            updateValues.push(minPrice);
        }

        if (maxPrice !== undefined) {
            updateFields.push('max_price = ?');
            updateValues.push(maxPrice);
        }

        if (minArea !== undefined) {
            updateFields.push('min_area = ?');
            updateValues.push(minArea);
        }

        if (maxArea !== undefined) {
            updateFields.push('max_area = ?');
            updateValues.push(maxArea);
        }

        if (bedrooms !== undefined) {
            updateFields.push('bedrooms = ?');
            updateValues.push(bedrooms);
        }

        if (isActive !== undefined) {
            updateFields.push('is_active = ?');
            updateValues.push(isActive);
        }

        if (updateFields.length > 0) {
            updateValues.push(alertId);

            await database.run(
                `UPDATE property_alerts SET ${updateFields.join(', ')} WHERE id = ?`,
                updateValues
            );
        }

        res.status(200).json({
            success: true,
            message: SUCCESS_MESSAGES.ALERT_UPDATED
        });

    } catch (error) {
        next(error);
    }
};

// Delete property alert
const deletePropertyAlert = async (req, res, next) => {
    try {
        const alertId = req.params.id;
        const userId = req.user.id;

        // Check if alert exists and belongs to user
        const alert = await database.get(
            'SELECT id FROM property_alerts WHERE id = ? AND user_id = ?',
            [alertId, userId]
        );

        if (!alert) {
            throw new NotFoundError('Property alert not found');
        }

        // Delete alert
        await database.run(
            'DELETE FROM property_alerts WHERE id = ?',
            [alertId]
        );

        res.status(200).json({
            success: true,
            message: SUCCESS_MESSAGES.ALERT_DELETED
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    getNotificationSettings,
    updateNotificationSettings,
    getPropertyAlerts,
    createPropertyAlert,
    updatePropertyAlert,
    deletePropertyAlert
}; 