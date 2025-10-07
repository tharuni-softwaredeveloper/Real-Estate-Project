const database = require('../config/database');
const { formatPrice, formatDate } = require('../utils/helpers');
const { NotFoundError } = require('../middleware/errorHandler');

// Get user dashboard stats
const getDashboardStats = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const userType = req.user.user_type;

        let stats = {};

        if (userType === 'buyer') {
            // Buyer stats
            const buyerStats = await database.get(
                `SELECT 
                    (SELECT COUNT(*) FROM favorites WHERE user_id = ?) as favorites_count,
                    (SELECT COUNT(*) FROM inquiries WHERE buyer_id = ?) as inquiries_count,
                    (SELECT COUNT(*) FROM saved_searches WHERE user_id = ?) as saved_searches_count,
                    (SELECT COUNT(*) FROM site_visits WHERE buyer_id = ?) as site_visits_count`,
                [userId, userId, userId, userId]
            );

            stats = {
                favoritesCount: buyerStats.favorites_count,
                inquiriesCount: buyerStats.inquiries_count,
                savedSearchesCount: buyerStats.saved_searches_count,
                siteVisitsCount: buyerStats.site_visits_count
            };
        } else {
            // Seller/Broker/Builder stats
            const sellerStats = await database.get(
                `SELECT 
                    (SELECT COUNT(*) FROM properties WHERE user_id = ?) as properties_count,
                    (SELECT COUNT(*) FROM properties WHERE user_id = ? AND status = 'active') as active_properties_count,
                    (SELECT COUNT(*) FROM properties WHERE user_id = ? AND status = 'pending') as pending_properties_count,
                    (SELECT COUNT(*) FROM inquiries WHERE property_id IN (SELECT id FROM properties WHERE user_id = ?)) as total_inquiries_count,
                    (SELECT COUNT(*) FROM inquiries WHERE property_id IN (SELECT id FROM properties WHERE user_id = ?) AND status = 'new') as new_inquiries_count`,
                [userId, userId, userId, userId, userId]
            );

            stats = {
                propertiesCount: sellerStats.properties_count,
                activePropertiesCount: sellerStats.active_properties_count,
                pendingPropertiesCount: sellerStats.pending_properties_count,
                totalInquiriesCount: sellerStats.total_inquiries_count,
                newInquiriesCount: sellerStats.new_inquiries_count
            };
        }

        res.status(200).json({
            success: true,
            data: stats
        });

    } catch (error) {
        next(error);
    }
};

// Get user's properties
const getMyProperties = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { status, page = 1, limit = 10 } = req.query;

        const offset = (page - 1) * limit;

        let whereClause = 'WHERE p.user_id = ?';
        const params = [userId];

        if (status) {
            whereClause += ' AND p.status = ?';
            params.push(status);
        }

        const properties = await database.all(
            `SELECT 
                p.id, p.title, p.property_for, p.expected_price, p.status, p.created_at,
                pt.name as property_type,
                l.name as locality, c.name as city,
                pm.file_path as primary_image,
                (SELECT COUNT(*) FROM inquiries WHERE property_id = p.id) as inquiries_count
             FROM properties p
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN property_media pm ON p.id = pm.property_id AND pm.is_primary = TRUE
             ${whereClause}
             ORDER BY p.created_at DESC
             LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            `SELECT COUNT(*) as total FROM properties p ${whereClause}`,
            params
        );

        const formattedProperties = properties.map(property => ({
            id: property.id,
            title: property.title,
            propertyFor: property.property_for,
            expectedPrice: property.expected_price,
            priceDisplay: formatPrice(property.expected_price),
            status: property.status,
            propertyType: property.property_type,
            location: {
                locality: property.locality,
                city: property.city
            },
            image: property.primary_image ? `/uploads/${property.primary_image}` : null,
            inquiriesCount: property.inquiries_count,
            postedOn: formatDate(property.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                properties: formattedProperties,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: countResult.total,
                    pages: Math.ceil(countResult.total / limit)
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get user's inquiries
const getMyInquiries = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { status, page = 1, limit = 10 } = req.query;

        const offset = (page - 1) * limit;

        let whereClause = 'WHERE i.buyer_id = ?';
        const params = [userId];

        if (status) {
            whereClause += ' AND i.status = ?';
            params.push(status);
        }

        const inquiries = await database.all(
            `SELECT 
                i.id, i.message, i.status, i.created_at,
                p.title as property_title, p.expected_price,
                pt.name as property_type,
                l.name as locality, c.name as city,
                u.name as owner_name, u.mobile as owner_mobile
             FROM inquiries i
             JOIN properties p ON i.property_id = p.id
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN users u ON p.user_id = u.id
             ${whereClause}
             ORDER BY i.created_at DESC
             LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            `SELECT COUNT(*) as total FROM inquiries i ${whereClause}`,
            params
        );

        const formattedInquiries = inquiries.map(inquiry => ({
            id: inquiry.id,
            message: inquiry.message,
            status: inquiry.status,
            property: {
                title: inquiry.property_title,
                expectedPrice: inquiry.expected_price,
                priceDisplay: formatPrice(inquiry.expected_price),
                propertyType: inquiry.property_type,
                location: {
                    locality: inquiry.locality,
                    city: inquiry.city
                }
            },
            owner: {
                name: inquiry.owner_name,
                mobile: inquiry.owner_mobile
            },
            sentOn: formatDate(inquiry.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                inquiries: formattedInquiries,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: countResult.total,
                    pages: Math.ceil(countResult.total / limit)
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get user's received inquiries
const getReceivedInquiries = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { status, page = 1, limit = 10 } = req.query;

        const offset = (page - 1) * limit;

        let whereClause = 'WHERE p.user_id = ?';
        const params = [userId];

        if (status) {
            whereClause += ' AND i.status = ?';
            params.push(status);
        }

        const inquiries = await database.all(
            `SELECT 
                i.id, i.message, i.status, i.created_at,
                p.title as property_title, p.expected_price,
                pt.name as property_type,
                l.name as locality, c.name as city,
                u.name as buyer_name, u.mobile as buyer_mobile, u.email as buyer_email
             FROM inquiries i
             JOIN properties p ON i.property_id = p.id
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN users u ON i.buyer_id = u.id
             ${whereClause}
             ORDER BY i.created_at DESC
             LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            `SELECT COUNT(*) as total 
             FROM inquiries i 
             JOIN properties p ON i.property_id = p.id 
             ${whereClause}`,
            params
        );

        const formattedInquiries = inquiries.map(inquiry => ({
            id: inquiry.id,
            message: inquiry.message,
            status: inquiry.status,
            property: {
                title: inquiry.property_title,
                expectedPrice: inquiry.expected_price,
                priceDisplay: formatPrice(inquiry.expected_price),
                propertyType: inquiry.property_type,
                location: {
                    locality: inquiry.locality,
                    city: inquiry.city
                }
            },
            buyer: {
                name: inquiry.buyer_name,
                mobile: inquiry.buyer_mobile,
                email: inquiry.buyer_email
            },
            receivedOn: formatDate(inquiry.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                inquiries: formattedInquiries,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: countResult.total,
                    pages: Math.ceil(countResult.total / limit)
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get user's favorites
const getFavorites = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { page = 1, limit = 10 } = req.query;

        const offset = (page - 1) * limit;

        const favorites = await database.all(
            `SELECT 
                f.id, f.created_at,
                p.id as property_id, p.title, p.property_for, p.expected_price, p.status,
                pt.name as property_type,
                l.name as locality, c.name as city,
                pm.file_path as primary_image,
                u.name as owner_name, u.is_verified as owner_verified
             FROM favorites f
             JOIN properties p ON f.property_id = p.id
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN property_media pm ON p.id = pm.property_id AND pm.is_primary = TRUE
             LEFT JOIN users u ON p.user_id = u.id
             WHERE f.user_id = ?
             ORDER BY f.created_at DESC
             LIMIT ? OFFSET ?`,
            [userId, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM favorites WHERE user_id = ?',
            [userId]
        );

        const formattedFavorites = favorites.map(favorite => ({
            id: favorite.id,
            property: {
                id: favorite.property_id,
                title: favorite.title,
                propertyFor: favorite.property_for,
                expectedPrice: favorite.expected_price,
                priceDisplay: formatPrice(favorite.expected_price),
                status: favorite.status,
                propertyType: favorite.property_type,
                location: {
                    locality: favorite.locality,
                    city: favorite.city
                },
                image: favorite.primary_image ? `/uploads/${favorite.primary_image}` : null,
                owner: {
                    name: favorite.owner_name,
                    isVerified: favorite.owner_verified
                }
            },
            addedOn: formatDate(favorite.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                favorites: formattedFavorites,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: countResult.total,
                    pages: Math.ceil(countResult.total / limit)
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get user's recent activities
const getRecentActivities = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { limit = 20 } = req.query;

        const activities = await database.all(
            `SELECT 
                'inquiry' as type,
                i.created_at as date,
                i.message as description,
                p.title as property_title
             FROM inquiries i
             JOIN properties p ON i.property_id = p.id
             WHERE i.buyer_id = ?
             
             UNION ALL
             
             SELECT 
                 'favorite' as type,
                 f.created_at as date,
                 'Added to favorites' as description,
                 p.title as property_title
             FROM favorites f
             JOIN properties p ON f.property_id = p.id
             WHERE f.user_id = ?
             
             ORDER BY date DESC
             LIMIT ?`,
            [userId, userId, limit]
        );

        const formattedActivities = activities.map(activity => ({
            type: activity.type,
            description: activity.description,
            propertyTitle: activity.property_title,
            date: formatDate(activity.date)
        }));

        res.status(200).json({
            success: true,
            data: {
                activities: formattedActivities
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get user's saved searches
const getSavedSearches = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const searches = await database.all(
            'SELECT * FROM saved_searches WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );

        const formattedSearches = searches.map(search => ({
            id: search.id,
            name: search.name,
            searchParams: JSON.parse(search.search_params),
            createdAt: formatDate(search.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                searches: formattedSearches
            }
        });

    } catch (error) {
        next(error);
    }
};

// Save search
const saveSearch = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { name, searchParams } = req.body;

        const result = await database.run(
            'INSERT INTO saved_searches (user_id, name, search_params) VALUES (?, ?, ?)',
            [userId, name, JSON.stringify(searchParams)]
        );

        res.status(201).json({
            success: true,
            message: 'Search saved successfully',
            data: {
                id: result.lastID,
                name,
                searchParams
            }
        });

    } catch (error) {
        next(error);
    }
};

// Delete saved search
const deleteSavedSearch = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;

        const result = await database.run(
            'DELETE FROM saved_searches WHERE id = ? AND user_id = ?',
            [id, userId]
        );

        if (result.changes === 0) {
            throw new NotFoundError('Saved search not found');
        }

        res.status(200).json({
            success: true,
            message: 'Saved search deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getDashboardStats,
    getMyProperties,
    getMyInquiries,
    getReceivedInquiries,
    getFavorites,
    getRecentActivities,
    getSavedSearches,
    saveSearch,
    deleteSavedSearch
}; 