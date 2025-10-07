const database = require('../config/database');
const { formatPrice, formatDate, generatePagination } = require('../utils/helpers');
const { ValidationError, NotFoundError, AuthorizationError } = require('../middleware/errorHandler');
const { ERROR_MESSAGES, SUCCESS_MESSAGES } = require('../utils/constants');

// Get dashboard stats
const getDashboardStats = async (req, res, next) => {
    try {
        // Get user stats
        const userStats = await database.get(
            `SELECT 
                COUNT(*) as total_users,
                COUNT(CASE WHEN user_type = 'buyer' THEN 1 END) as buyers,
                COUNT(CASE WHEN user_type = 'seller' THEN 1 END) as sellers,
                COUNT(CASE WHEN user_type = 'broker' THEN 1 END) as brokers,
                COUNT(CASE WHEN user_type = 'builder' THEN 1 END) as builders,
                COUNT(CASE WHEN is_verified = 1 THEN 1 END) as verified_users,
                COUNT(CASE WHEN created_at >= DATE('now', '-30 days') THEN 1 END) as new_users_30_days
             FROM users`
        );

        // Get property stats
        const propertyStats = await database.get(
            `SELECT 
                COUNT(*) as total_properties,
                COUNT(CASE WHEN status = 'active' THEN 1 END) as active_properties,
                COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_properties,
                COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_properties,
                COUNT(CASE WHEN created_at >= DATE('now', '-30 days') THEN 1 END) as new_properties_30_days,
                AVG(expected_price) as avg_price
             FROM properties`
        );

        // Get inquiry stats
        const inquiryStats = await database.get(
            `SELECT 
                COUNT(*) as total_inquiries,
                COUNT(CASE WHEN status = 'new' THEN 1 END) as new_inquiries,
                COUNT(CASE WHEN status = 'contacted' THEN 1 END) as contacted_inquiries,
                COUNT(CASE WHEN status = 'converted' THEN 1 END) as converted_inquiries,
                COUNT(CASE WHEN created_at >= DATE('now', '-30 days') THEN 1 END) as new_inquiries_30_days
             FROM inquiries`
        );

        // Get review stats
        const reviewStats = await database.get(
            `SELECT 
                COUNT(*) as total_reviews,
                COUNT(CASE WHEN is_verified = 1 THEN 1 END) as verified_reviews,
                COUNT(CASE WHEN is_verified = 0 THEN 1 END) as pending_reviews,
                AVG(rating) as avg_rating
             FROM reviews`
        );

        res.status(200).json({
            success: true,
            data: {
                users: {
                    total: userStats.total_users,
                    buyers: userStats.buyers,
                    sellers: userStats.sellers,
                    brokers: userStats.brokers,
                    builders: userStats.builders,
                    verified: userStats.verified_users,
                    newLast30Days: userStats.new_users_30_days
                },
                properties: {
                    total: propertyStats.total_properties,
                    active: propertyStats.active_properties,
                    pending: propertyStats.pending_properties,
                    rejected: propertyStats.rejected_properties,
                    newLast30Days: propertyStats.new_properties_30_days,
                    avgPrice: propertyStats.avg_price,
                    avgPriceDisplay: formatPrice(propertyStats.avg_price)
                },
                inquiries: {
                    total: inquiryStats.total_inquiries,
                    new: inquiryStats.new_inquiries,
                    contacted: inquiryStats.contacted_inquiries,
                    converted: inquiryStats.converted_inquiries,
                    newLast30Days: inquiryStats.new_inquiries_30_days
                },
                reviews: {
                    total: reviewStats.total_reviews,
                    verified: reviewStats.verified_reviews,
                    pending: reviewStats.pending_reviews,
                    avgRating: reviewStats.avg_rating || 0
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get admin stats
const getAdminStats = async (req, res, next) => {
    try {
        // Get user stats
        const userStats = await database.get(
            `SELECT 
                COUNT(*) as total_users,
                COUNT(CASE WHEN user_type = 'buyer' THEN 1 END) as buyers,
                COUNT(CASE WHEN user_type = 'seller' THEN 1 END) as sellers,
                COUNT(CASE WHEN user_type = 'broker' THEN 1 END) as brokers,
                COUNT(CASE WHEN user_type = 'builder' THEN 1 END) as builders,
                COUNT(CASE WHEN is_verified = 1 THEN 1 END) as verified_users,
                COUNT(CASE WHEN created_at >= DATE('now', '-30 days') THEN 1 END) as new_users_30_days
             FROM users`
        );

        // Get property stats
        const propertyStats = await database.get(
            `SELECT 
                COUNT(*) as total_properties,
                COUNT(CASE WHEN status = 'active' THEN 1 END) as active_properties,
                COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_properties,
                COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_properties,
                COUNT(CASE WHEN created_at >= DATE('now', '-30 days') THEN 1 END) as new_properties_30_days,
                AVG(expected_price) as avg_price
             FROM properties`
        );

        // Get inquiry stats
        const inquiryStats = await database.get(
            `SELECT 
                COUNT(*) as total_inquiries,
                COUNT(CASE WHEN status = 'new' THEN 1 END) as new_inquiries,
                COUNT(CASE WHEN status = 'contacted' THEN 1 END) as contacted_inquiries,
                COUNT(CASE WHEN status = 'converted' THEN 1 END) as converted_inquiries,
                COUNT(CASE WHEN created_at >= DATE('now', '-30 days') THEN 1 END) as new_inquiries_30_days
             FROM inquiries`
        );

        // Get review stats
        const reviewStats = await database.get(
            `SELECT 
                COUNT(*) as total_reviews,
                COUNT(CASE WHEN is_verified = 1 THEN 1 END) as verified_reviews,
                COUNT(CASE WHEN is_verified = 0 THEN 1 END) as pending_reviews,
                AVG(rating) as avg_rating
             FROM reviews`
        );

        res.status(200).json({
            success: true,
            data: {
                users: {
                    total: userStats.total_users,
                    buyers: userStats.buyers,
                    sellers: userStats.sellers,
                    brokers: userStats.brokers,
                    builders: userStats.builders,
                    verified: userStats.verified_users,
                    newLast30Days: userStats.new_users_30_days
                },
                properties: {
                    total: propertyStats.total_properties,
                    active: propertyStats.active_properties,
                    pending: propertyStats.pending_properties,
                    rejected: propertyStats.rejected_properties,
                    newLast30Days: propertyStats.new_properties_30_days,
                    avgPrice: propertyStats.avg_price,
                    avgPriceDisplay: formatPrice(propertyStats.avg_price)
                },
                inquiries: {
                    total: inquiryStats.total_inquiries,
                    new: inquiryStats.new_inquiries,
                    contacted: inquiryStats.contacted_inquiries,
                    converted: inquiryStats.converted_inquiries,
                    newLast30Days: inquiryStats.new_inquiries_30_days
                },
                reviews: {
                    total: reviewStats.total_reviews,
                    verified: reviewStats.verified_reviews,
                    pending: reviewStats.pending_reviews,
                    avgRating: reviewStats.avg_rating || 0
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get all users
const getAllUsers = async (req, res, next) => {
    try {
        const { userType, status, page = 1, limit = 20 } = req.query;

        const offset = (page - 1) * limit;

        let whereClause = 'WHERE 1=1';
        const params = [];

        if (userType) {
            whereClause += ' AND user_type = ?';
            params.push(userType);
        }

        if (status) {
            whereClause += ' AND status = ?';
            params.push(status);
        }

        const users = await database.all(
            `SELECT 
                id, name, email, mobile, user_type, is_verified, status, created_at,
                (SELECT COUNT(*) FROM properties WHERE user_id = users.id) as properties_count,
                (SELECT COUNT(*) FROM inquiries WHERE user_id = users.id) as inquiries_count
             FROM users
             ${whereClause}
             ORDER BY created_at DESC
             LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            `SELECT COUNT(*) as total FROM users ${whereClause}`,
            params
        );

        const formattedUsers = users.map(user => ({
            id: user.id,
            name: user.name,
            email: user.email,
            mobile: user.mobile,
            userType: user.user_type,
            isVerified: user.is_verified,
            status: user.status,
            propertiesCount: user.properties_count,
            inquiriesCount: user.inquiries_count,
            joinedOn: formatDate(user.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                users: formattedUsers,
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

// Get user details
const getUserDetails = async (req, res, next) => {
    try {
        const { id } = req.params;

        const user = await database.get(
            'SELECT * FROM users WHERE id = ?',
            [id]
        );

        if (!user) {
            throw new NotFoundError('User not found');
        }

        // Get user's properties
        const properties = await database.all(
            'SELECT id, title, status, created_at FROM properties WHERE user_id = ? ORDER BY created_at DESC',
            [id]
        );

        // Get user's inquiries
        const inquiries = await database.all(
            'SELECT id, message, status, created_at FROM inquiries WHERE user_id = ? ORDER BY created_at DESC',
            [id]
        );

        res.status(200).json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    mobile: user.mobile,
                    userType: user.user_type,
                    isVerified: user.is_verified,
                    status: user.status,
                    joinedOn: formatDate(user.created_at)
                },
                properties: properties.map(property => ({
                    id: property.id,
                    title: property.title,
                    status: property.status,
                    postedOn: formatDate(property.created_at)
                })),
                inquiries: inquiries.map(inquiry => ({
                    id: inquiry.id,
                    message: inquiry.message,
                    status: inquiry.status,
                    sentOn: formatDate(inquiry.created_at)
                }))
            }
        });

    } catch (error) {
        next(error);
    }
};

// Update user status
const updateUserStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const result = await database.run(
            'UPDATE users SET status = ? WHERE id = ?',
            [status, id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('User not found');
        }

        res.status(200).json({
            success: true,
            message: 'User status updated successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Verify user
const verifyUser = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await database.run(
            'UPDATE users SET is_verified = 1 WHERE id = ?',
            [id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('User not found');
        }

        res.status(200).json({
            success: true,
            message: 'User verified successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Get all properties
const getAllProperties = async (req, res, next) => {
    try {
        const { status, userType, page = 1, limit = 20 } = req.query;

        const offset = (page - 1) * limit;

        let whereClause = 'WHERE 1=1';
        const params = [];

        if (status) {
            whereClause += ' AND p.status = ?';
            params.push(status);
        }

        if (userType) {
            whereClause += ' AND u.user_type = ?';
            params.push(userType);
        }

        const properties = await database.all(
            `SELECT 
                p.id, p.title, p.property_for, p.expected_price, p.status, p.created_at,
                pt.name as property_type,
                l.name as locality, c.name as city,
                u.name as owner_name, u.user_type as owner_type, u.is_verified as owner_verified
             FROM properties p
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN users u ON p.user_id = u.id
             ${whereClause}
             ORDER BY p.created_at DESC
             LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            `SELECT COUNT(*) as total 
             FROM properties p
             LEFT JOIN users u ON p.user_id = u.id
             ${whereClause}`,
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
            owner: {
                name: property.owner_name,
                type: property.owner_type,
                isVerified: property.owner_verified
            },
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

// Get property details
const getPropertyDetails = async (req, res, next) => {
    try {
        const { id } = req.params;

        const property = await database.get(
            `SELECT 
                p.*, pt.name as property_type,
                l.name as locality, c.name as city,
                u.name as owner_name, u.user_type as owner_type, u.is_verified as owner_verified
             FROM properties p
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN users u ON p.user_id = u.id
             WHERE p.id = ?`,
            [id]
        );

        if (!property) {
            throw new NotFoundError('Property not found');
        }

        // Get inquiries for this property
        const inquiries = await database.all(
            'SELECT id, message, status, created_at FROM inquiries WHERE property_id = ? ORDER BY created_at DESC',
            [id]
        );

        res.status(200).json({
            success: true,
            data: {
                property: {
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
                    owner: {
                        name: property.owner_name,
                        type: property.owner_type,
                        isVerified: property.owner_verified
                    },
                    postedOn: formatDate(property.created_at)
                },
                inquiries: inquiries.map(inquiry => ({
                    id: inquiry.id,
                    message: inquiry.message,
                    status: inquiry.status,
                    sentOn: formatDate(inquiry.created_at)
                }))
            }
        });

    } catch (error) {
        next(error);
    }
};

// Update property status
const updatePropertyStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const result = await database.run(
            'UPDATE properties SET status = ? WHERE id = ?',
            [status, id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('Property not found');
        }

        res.status(200).json({
            success: true,
            message: 'Property status updated successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Verify property
const verifyProperty = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await database.run(
            'UPDATE properties SET is_verified = 1 WHERE id = ?',
            [id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('Property not found');
        }

        res.status(200).json({
            success: true,
            message: 'Property verified successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Feature property
const featureProperty = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { featured } = req.body;

        const result = await database.run(
            'UPDATE properties SET is_featured = ? WHERE id = ?',
            [featured ? 1 : 0, id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('Property not found');
        }

        res.status(200).json({
            success: true,
            message: featured ? 'Property featured successfully' : 'Property unfeatured successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Get all cities
const getAllCities = async (req, res, next) => {
    try {
        const cities = await database.all(
            'SELECT * FROM cities ORDER BY name'
        );

        res.status(200).json({
            success: true,
            data: { cities }
        });

    } catch (error) {
        next(error);
    }
};

// Create city
const createCity = async (req, res, next) => {
    try {
        const { name, state } = req.body;

        const result = await database.run(
            'INSERT INTO cities (name, state) VALUES (?, ?)',
            [name, state]
        );

        res.status(201).json({
            success: true,
            message: 'City created successfully',
            data: { id: result.lastID, name, state }
        });

    } catch (error) {
        next(error);
    }
};

// Update city
const updateCity = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, state } = req.body;

        const result = await database.run(
            'UPDATE cities SET name = ?, state = ? WHERE id = ?',
            [name, state, id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('City not found');
        }

        res.status(200).json({
            success: true,
            message: 'City updated successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Delete city
const deleteCity = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await database.run(
            'DELETE FROM cities WHERE id = ?',
            [id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('City not found');
        }

        res.status(200).json({
            success: true,
            message: 'City deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Get all localities
const getAllLocalities = async (req, res, next) => {
    try {
        const localities = await database.all(
            `SELECT l.*, c.name as city_name 
             FROM localities l
             JOIN cities c ON l.city_id = c.id
             ORDER BY l.name`
        );

        res.status(200).json({
            success: true,
            data: { localities }
        });

    } catch (error) {
        next(error);
    }
};

// Create locality
const createLocality = async (req, res, next) => {
    try {
        const { name, cityId, pincode } = req.body;

        const result = await database.run(
            'INSERT INTO localities (name, city_id, pincode) VALUES (?, ?, ?)',
            [name, cityId, pincode]
        );

        res.status(201).json({
            success: true,
            message: 'Locality created successfully',
            data: { id: result.lastID, name, cityId, pincode }
        });

    } catch (error) {
        next(error);
    }
};

// Update locality
const updateLocality = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, cityId, pincode } = req.body;

        const result = await database.run(
            'UPDATE localities SET name = ?, city_id = ?, pincode = ? WHERE id = ?',
            [name, cityId, pincode, id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('Locality not found');
        }

        res.status(200).json({
            success: true,
            message: 'Locality updated successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Delete locality
const deleteLocality = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await database.run(
            'DELETE FROM localities WHERE id = ?',
            [id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('Locality not found');
        }

        res.status(200).json({
            success: true,
            message: 'Locality deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Get all property types
const getAllPropertyTypes = async (req, res, next) => {
    try {
        const propertyTypes = await database.all(
            'SELECT * FROM property_types ORDER BY name'
        );

        res.status(200).json({
            success: true,
            data: { propertyTypes }
        });

    } catch (error) {
        next(error);
    }
};

// Create property type
const createPropertyType = async (req, res, next) => {
    try {
        const { name, category, description } = req.body;

        const result = await database.run(
            'INSERT INTO property_types (name, category, description) VALUES (?, ?, ?)',
            [name, category, description]
        );

        res.status(201).json({
            success: true,
            message: 'Property type created successfully',
            data: { id: result.lastID, name, category, description }
        });

    } catch (error) {
        next(error);
    }
};

// Update property type
const updatePropertyType = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, category, description } = req.body;

        const result = await database.run(
            'UPDATE property_types SET name = ?, category = ?, description = ? WHERE id = ?',
            [name, category, description, id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('Property type not found');
        }

        res.status(200).json({
            success: true,
            message: 'Property type updated successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Delete property type
const deletePropertyType = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await database.run(
            'DELETE FROM property_types WHERE id = ?',
            [id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('Property type not found');
        }

        res.status(200).json({
            success: true,
            message: 'Property type deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Get all amenities
const getAllAmenities = async (req, res, next) => {
    try {
        const amenities = await database.all(
            'SELECT * FROM amenities ORDER BY category, name'
        );

        res.status(200).json({
            success: true,
            data: { amenities }
        });

    } catch (error) {
        next(error);
    }
};

// Create amenity
const createAmenity = async (req, res, next) => {
    try {
        const { name, category, icon, description } = req.body;

        const result = await database.run(
            'INSERT INTO amenities (name, category, icon, description) VALUES (?, ?, ?, ?)',
            [name, category, icon, description]
        );

        res.status(201).json({
            success: true,
            message: 'Amenity created successfully',
            data: { id: result.lastID, name, category, icon, description }
        });

    } catch (error) {
        next(error);
    }
};

// Update amenity
const updateAmenity = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, category, icon, description } = req.body;

        const result = await database.run(
            'UPDATE amenities SET name = ?, category = ?, icon = ?, description = ? WHERE id = ?',
            [name, category, icon, description, id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('Amenity not found');
        }

        res.status(200).json({
            success: true,
            message: 'Amenity updated successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Delete amenity
const deleteAmenity = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await database.run(
            'DELETE FROM amenities WHERE id = ?',
            [id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('Amenity not found');
        }

        res.status(200).json({
            success: true,
            message: 'Amenity deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Get all reviews
const getAllReviews = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;

        const offset = (page - 1) * limit;

        let whereClause = 'WHERE 1=1';
        const params = [];

        if (status) {
            whereClause += ' AND r.status = ?';
            params.push(status);
        }

        const reviews = await database.all(
            `SELECT 
                r.id, r.rating, r.comment, r.status, r.created_at,
                u.name as reviewer_name, u.user_type as reviewer_type,
                p.title as property_title, p.id as property_id
             FROM reviews r
             JOIN users u ON r.user_id = u.id
             JOIN properties p ON r.property_id = p.id
             ${whereClause}
             ORDER BY r.created_at DESC
             LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            `SELECT COUNT(*) as total FROM reviews r ${whereClause}`,
            params
        );

        const formattedReviews = reviews.map(review => ({
            id: review.id,
            rating: review.rating,
            comment: review.comment,
            status: review.status,
            reviewer: {
                name: review.reviewer_name,
                type: review.reviewer_type
            },
            property: {
                id: review.property_id,
                title: review.property_title
            },
            postedOn: formatDate(review.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                reviews: formattedReviews,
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

// Verify review
const verifyReview = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await database.run(
            'UPDATE reviews SET is_verified = 1 WHERE id = ?',
            [id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('Review not found');
        }

        res.status(200).json({
            success: true,
            message: 'Review verified successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Delete review
const deleteReview = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await database.run(
            'DELETE FROM reviews WHERE id = ?',
            [id]
        );

        if (result.changes === 0) {
            throw new NotFoundError('Review not found');
        }

        res.status(200).json({
            success: true,
            message: 'Review deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Get system settings
const getSystemSettings = async (req, res, next) => {
    try {
        const settings = await database.all(
            'SELECT * FROM system_settings'
        );

        const formattedSettings = {};
        settings.forEach(setting => {
            formattedSettings[setting.key] = setting.value;
        });

        res.status(200).json({
            success: true,
            data: { settings: formattedSettings }
        });

    } catch (error) {
        next(error);
    }
};

// Update system settings
const updateSystemSettings = async (req, res, next) => {
    try {
        const { settings } = req.body;

        for (const [key, value] of Object.entries(settings)) {
            await database.run(
                'INSERT OR REPLACE INTO system_settings (key, value) VALUES (?, ?)',
                [key, value]
            );
        }

        res.status(200).json({
            success: true,
            message: 'System settings updated successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Get user reports
const getUserReports = async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;

        const offset = (page - 1) * limit;

        const reports = await database.all(
            `SELECT 
                r.id, r.reason, r.description, r.created_at,
                u.name as reporter_name, u.user_type as reporter_type,
                ru.name as reported_user_name, ru.user_type as reported_user_type
             FROM user_reports r
             JOIN users u ON r.reported_by = u.id
             JOIN users ru ON r.reported_user_id = ru.id
             ORDER BY r.created_at DESC
             LIMIT ? OFFSET ?`,
            [limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM user_reports'
        );

        const formattedReports = reports.map(report => ({
            id: report.id,
            reason: report.reason,
            description: report.description,
            reporter: {
                name: report.reporter_name,
                type: report.reporter_type
            },
            reportedUser: {
                name: report.reported_user_name,
                type: report.reported_user_type
            },
            reportedOn: formatDate(report.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                reports: formattedReports,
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

// Get property reports
const getPropertyReports = async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;

        const offset = (page - 1) * limit;

        const reports = await database.all(
            `SELECT 
                r.id, r.reason, r.description, r.created_at,
                u.name as reporter_name, u.user_type as reporter_type,
                p.title as property_title, p.id as property_id
             FROM property_reports r
             JOIN users u ON r.reported_by = u.id
             JOIN properties p ON r.property_id = p.id
             ORDER BY r.created_at DESC
             LIMIT ? OFFSET ?`,
            [limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM property_reports'
        );

        const formattedReports = reports.map(report => ({
            id: report.id,
            reason: report.reason,
            description: report.description,
            reporter: {
                name: report.reporter_name,
                type: report.reporter_type
            },
            property: {
                id: report.property_id,
                title: report.property_title
            },
            reportedOn: formatDate(report.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                reports: formattedReports,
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

// Get review reports
const getReviewReports = async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;

        const offset = (page - 1) * limit;

        const reports = await database.all(
            `SELECT 
                r.id, r.reason, r.description, r.created_at,
                u.name as reporter_name, u.user_type as reporter_type,
                rev.comment as review_comment, rev.id as review_id
             FROM review_reports r
             JOIN users u ON r.reported_by = u.id
             JOIN reviews rev ON r.review_id = rev.id
             ORDER BY r.created_at DESC
             LIMIT ? OFFSET ?`,
            [limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM review_reports'
        );

        const formattedReports = reports.map(report => ({
            id: report.id,
            reason: report.reason,
            description: report.description,
            reporter: {
                name: report.reporter_name,
                type: report.reporter_type
            },
            review: {
                id: report.review_id,
                comment: report.review_comment
            },
            reportedOn: formatDate(report.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                reports: formattedReports,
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

// Update user role (promote/demote)
const updateUserRole = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { role } = req.body;
        const allowedRoles = ['admin', 'buyer', 'seller', 'broker', 'builder'];
        if (!allowedRoles.includes(role)) {
            throw new ValidationError('Invalid role specified');
        }
        // Check if user exists
        const user = await database.get('SELECT * FROM users WHERE id = ?', [id]);
        if (!user) {
            throw new NotFoundError('User not found');
        }
        // Update role
        await database.run('UPDATE users SET user_type = ? WHERE id = ?', [role, id]);
        res.status(200).json({
            success: true,
            message: `User role updated to ${role}`
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getDashboardStats,
    getAdminStats,
    getAllUsers,
    getUserDetails,
    updateUserStatus,
    verifyUser,
    getAllProperties,
    getPropertyDetails,
    updatePropertyStatus,
    verifyProperty,
    featureProperty,
    getAllCities,
    createCity,
    updateCity,
    deleteCity,
    getAllLocalities,
    createLocality,
    updateLocality,
    deleteLocality,
    getAllPropertyTypes,
    createPropertyType,
    updatePropertyType,
    deletePropertyType,
    getAllAmenities,
    createAmenity,
    updateAmenity,
    deleteAmenity,
    getAllReviews,
    verifyReview,
    deleteReview,
    getSystemSettings,
    updateSystemSettings,
    getUserReports,
    getPropertyReports,
    getReviewReports,
    updateUserRole
}; 