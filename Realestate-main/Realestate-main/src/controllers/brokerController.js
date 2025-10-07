const database = require('../config/database');
const { formatPrice, formatDate, generatePagination, maskPhone } = require('../utils/helpers');
const { ValidationError, NotFoundError, AuthorizationError } = require('../middleware/errorHandler');
const { ERROR_MESSAGES, SUCCESS_MESSAGES } = require('../utils/constants');

// Get all brokers
const getAllBrokers = async (req, res, next) => {
    try {
        const {
            city,
            locality,
            verified,
            sortBy = 'rating',
            page = 1,
            limit = 20
        } = req.query;

        const offset = (page - 1) * limit;

        // Build query
        let whereClause = 'WHERE u.user_type = "broker" AND u.is_active = TRUE';
        const params = [];

        if (city) {
            whereClause += ' AND c.name = ?';
            params.push(city);
        }

        if (locality) {
            whereClause += ' AND l.name = ?';
            params.push(locality);
        }

        if (verified !== undefined) {
            whereClause += ' AND u.is_verified = ?';
            params.push(verified === 'true');
        }

        // Build sort clause
        let sortClause = 'ORDER BY b.rating DESC';
        switch (sortBy) {
            case 'experience':
                sortClause = 'ORDER BY b.experience_years DESC';
                break;
            case 'properties':
                sortClause = 'ORDER BY b.properties_count DESC';
                break;
            case 'reviews':
                sortClause = 'ORDER BY b.reviews_count DESC';
                break;
        }

        // Get brokers
        const brokers = await database.all(
            `SELECT 
                u.id, u.name, u.email, u.mobile, u.is_verified, u.created_at,
                b.experience_years, b.specialization, b.rating, b.total_reviews,
                b.firm_name, b.rera_number,
                l.name as locality, c.name as city
             FROM users u
             LEFT JOIN brokers b ON u.id = b.user_id
             LEFT JOIN localities l ON b.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             ${whereClause}
             ${sortClause}
             LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            `SELECT COUNT(*) as total
             FROM users u
             LEFT JOIN brokers b ON u.id = b.user_id
             LEFT JOIN localities l ON b.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             ${whereClause}`,
            params
        );

        const total = countResult.total;

        // Format brokers
        const formattedBrokers = brokers.map(broker => ({
            id: broker.id,
            name: broker.name,
            email: broker.email,
            phone: maskPhone(broker.mobile),
            isVerified: broker.is_verified,
            experience: broker.experience_years,
            specializations: broker.specialization ? JSON.parse(broker.specialization) : [],
            rating: broker.rating,
            reviewsCount: broker.total_reviews,
            propertiesCount: broker.properties_count,
            completedDeals: broker.completed_deals,
            location: {
                locality: broker.locality,
                city: broker.city
            },
            profileImage: broker.profile_image ? `/uploads/${broker.profile_image}` : null,
            memberSince: formatDate(broker.created_at, 'YYYY')
        }));

        // Generate pagination
        const pagination = generatePagination(page, limit, total);

        res.status(200).json({
            success: true,
            data: {
                brokers: formattedBrokers,
                pagination
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get broker details
const getBrokerById = async (req, res, next) => {
    try {
        const brokerId = req.params.id;

        // Get broker details
        const broker = await database.get(
            `SELECT 
                b.id, b.user_id, u.name, u.email, u.mobile, u.is_verified, u.created_at,
                b.experience_years, b.specialization, b.rating, b.total_reviews,
                b.firm_name, b.rera_number,
                b.bio, b.services, b.working_hours, b.languages,
                l.name as locality, c.name as city,
                l.latitude, l.longitude
             FROM brokers b
             LEFT JOIN users u ON b.user_id = u.id
             LEFT JOIN localities l ON b.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             WHERE b.id = ? AND u.user_type = "broker" AND u.is_active = TRUE`,
            [brokerId]
        );

        if (!broker) {
            throw new NotFoundError('Broker not found');
        }

        // Get recent properties
        const properties = await database.all(
            `SELECT 
                p.id, p.title, p.property_for, p.bedrooms, p.bathrooms, p.expected_price,
                p.built_up_area, p.is_verified, p.created_at,
                pt.name as property_type,
                l.name as locality, c.name as city,
                pm.file_path as primary_image
             FROM properties p
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN property_media pm ON p.id = pm.property_id AND pm.is_primary = TRUE
             WHERE p.user_id = ? AND p.status = 'active'
             ORDER BY p.created_at DESC
             LIMIT 6`,
            [broker.user_id]
        );

        // Get recent reviews
        const reviews = await database.all(
            `SELECT r.*, u.name as reviewer_name
             FROM reviews r
             JOIN users u ON r.user_id = u.id
             WHERE r.broker_id = ? AND r.is_verified = TRUE
             ORDER BY r.created_at DESC
             LIMIT 5`,
            [brokerId]
        );

        // Format response
        const formattedBroker = {
            id: broker.id,
            name: broker.name,
            email: broker.email,
            phone: maskPhone(broker.mobile),
            isVerified: broker.is_verified,
            experience: broker.experience_years,
            specializations: broker.specialization ? JSON.parse(broker.specialization) : [],
            rating: broker.rating,
            reviewsCount: broker.total_reviews,
            propertiesCount: broker.properties_count,
            completedDeals: broker.completed_deals,
            bio: broker.bio,
            services: broker.services ? JSON.parse(broker.services) : [],
            workingHours: broker.working_hours,
            languages: broker.languages ? JSON.parse(broker.languages) : [],
            location: {
                locality: broker.locality,
                city: broker.city,
                coordinates: {
                    latitude: broker.latitude,
                    longitude: broker.longitude
                }
            },
            profileImage: broker.profile_image ? `/uploads/${broker.profile_image}` : null,
            memberSince: formatDate(broker.created_at, 'YYYY'),
            properties: properties.map(property => ({
                id: property.id,
                title: property.title,
                propertyFor: property.property_for,
                bedrooms: property.bedrooms,
                bathrooms: property.bathrooms,
                price: property.expected_price,
                priceDisplay: formatPrice(property.expected_price),
                area: property.built_up_area,
                propertyType: property.property_type,
                locality: property.locality,
                city: property.city,
                image: property.primary_image ? `/uploads/${property.primary_image}` : null,
                isVerified: property.is_verified,
                postedOn: formatDate(property.created_at)
            })),
            reviews: reviews.map(review => ({
                id: review.id,
                rating: review.rating,
                review: review.review,
                reviewer: review.reviewer_name,
                date: formatDate(review.created_at)
            }))
        };

        res.status(200).json({
            success: true,
            data: {
                broker: formattedBroker
            }
        });

    } catch (error) {
        next(error);
    }
};

// Register as broker
const registerBroker = async (req, res, next) => {
    try {
        const userId = req.user.id;

        // Check if user is already a broker
        const existingBroker = await database.get(
            'SELECT id FROM brokers WHERE user_id = ?',
            [userId]
        );

        if (existingBroker) {
            throw new ValidationError('You are already registered as a broker');
        }

        const {
            experienceYears,
            specializations,
            bio,
            services,
            workingHours,
            languages,
            locality,
            city
        } = req.body;

        // Get locality ID
        let localityId = null;
        if (locality && city) {
            const localityRecord = await database.get(
                'SELECT id FROM localities WHERE name = ? AND city_id = (SELECT id FROM cities WHERE name = ?)',
                [locality, city]
            );

            if (localityRecord) {
                localityId = localityRecord.id;
            }
        }

        // Update user type to broker
        await database.run(
            'UPDATE users SET user_type = "broker" WHERE id = ?',
            [userId]
        );

        // Create broker profile
        await database.run(
            `INSERT INTO brokers (
                user_id, experience_years, specialization, bio, services,
                working_hours, languages, locality_id, profile_image
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                experienceYears,
                JSON.stringify(specializations),
                bio,
                JSON.stringify(services),
                workingHours,
                JSON.stringify(languages),
                localityId,
                req.file ? req.file.path : null
            ]
        );

        res.status(201).json({
            success: true,
            message: SUCCESS_MESSAGES.BROKER_REGISTERED
        });

    } catch (error) {
        next(error);
    }
};

// Update broker profile
const updateBrokerProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;

        // Check if user is a broker
        const broker = await database.get(
            'SELECT id FROM brokers WHERE user_id = ?',
            [userId]
        );

        if (!broker) {
            throw new ValidationError('You are not registered as a broker');
        }

        const {
            experienceYears,
            specializations,
            bio,
            services,
            workingHours,
            languages,
            locality,
            city
        } = req.body;

        // Get locality ID
        let localityId = null;
        if (locality && city) {
            const localityRecord = await database.get(
                'SELECT id FROM localities WHERE name = ? AND city_id = (SELECT id FROM cities WHERE name = ?)',
                [locality, city]
            );

            if (localityRecord) {
                localityId = localityRecord.id;
            }
        }

        // Update broker profile
        const updateFields = [];
        const updateValues = [];

        if (experienceYears !== undefined) {
            updateFields.push('experience_years = ?');
            updateValues.push(experienceYears);
        }

        if (specializations) {
            updateFields.push('specialization = ?');
            updateValues.push(JSON.stringify(specializations));
        }

        if (bio) {
            updateFields.push('bio = ?');
            updateValues.push(bio);
        }

        if (services) {
            updateFields.push('services = ?');
            updateValues.push(JSON.stringify(services));
        }

        if (workingHours) {
            updateFields.push('working_hours = ?');
            updateValues.push(workingHours);
        }

        if (languages) {
            updateFields.push('languages = ?');
            updateValues.push(JSON.stringify(languages));
        }

        if (localityId) {
            updateFields.push('locality_id = ?');
            updateValues.push(localityId);
        }

        if (req.file) {
            updateFields.push('profile_image = ?');
            updateValues.push(req.file.path);
        }

        if (updateFields.length > 0) {
            updateValues.push(userId);

            await database.run(
                `UPDATE brokers SET ${updateFields.join(', ')} WHERE user_id = ?`,
                updateValues
            );
        }

        res.status(200).json({
            success: true,
            message: SUCCESS_MESSAGES.BROKER_UPDATED
        });

    } catch (error) {
        next(error);
    }
};

// Get broker's properties
const getBrokerProperties = async (req, res, next) => {
    try {
        const brokerId = req.params.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        // Check if broker exists and get their user_id
        const broker = await database.get(
            'SELECT id, user_id FROM brokers WHERE id = ?',
            [brokerId]
        );

        if (!broker) {
            throw new NotFoundError('Broker not found');
        }

        // Get properties
        const properties = await database.all(
            `SELECT 
                p.id, p.title, p.property_for, p.bedrooms, p.bathrooms, p.expected_price,
                p.built_up_area, p.is_verified, p.is_featured, p.created_at,
                p.views_count, p.inquiries_count,
                pt.name as property_type,
                l.name as locality, c.name as city,
                pm.file_path as primary_image
             FROM properties p
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN property_media pm ON p.id = pm.property_id AND pm.is_primary = TRUE
             WHERE p.user_id = ? AND p.status = 'active'
             ORDER BY p.created_at DESC
             LIMIT ? OFFSET ?`,
            [broker.user_id, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM properties WHERE user_id = ? AND status = "active"',
            [broker.user_id]
        );

        const total = countResult.total;

        // Format properties
        const formattedProperties = properties.map(property => ({
            id: property.id,
            title: property.title,
            propertyFor: property.property_for,
            bedrooms: property.bedrooms,
            bathrooms: property.bathrooms,
            price: property.expected_price,
            priceDisplay: formatPrice(property.expected_price),
            area: property.built_up_area,
            propertyType: property.property_type,
            locality: property.locality,
            city: property.city,
            image: property.primary_image ? `/uploads/${property.primary_image}` : null,
            isVerified: property.is_verified,
            isFeatured: property.is_featured,
            stats: {
                views: property.views_count,
                inquiries: property.inquiries_count
            },
            postedOn: formatDate(property.created_at)
        }));

        // Generate pagination
        const pagination = generatePagination(page, limit, total);

        res.status(200).json({
            success: true,
            data: {
                properties: formattedProperties,
                pagination
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get broker's reviews
const getBrokerReviews = async (req, res, next) => {
    try {
        const brokerId = req.params.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        // Check if broker exists
        const broker = await database.get(
            'SELECT id, user_id FROM brokers WHERE id = ?',
            [brokerId]
        );

        if (!broker) {
            throw new NotFoundError('Broker not found');
        }

        // Get reviews
        const reviews = await database.all(
            `SELECT r.*, u.name as reviewer_name
             FROM reviews r
             JOIN users u ON r.user_id = u.id
             WHERE r.broker_id = ? AND r.is_verified = TRUE
             ORDER BY r.created_at DESC
             LIMIT ? OFFSET ?`,
            [broker.user_id, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM reviews WHERE broker_id = ? AND is_verified = TRUE',
            [broker.user_id]
        );

        const total = countResult.total;

        // Format reviews
        const formattedReviews = reviews.map(review => ({
            id: review.id,
            rating: review.rating,
            review: review.review,
            reviewer: review.reviewer_name,
            date: formatDate(review.created_at)
        }));

        // Generate pagination
        const pagination = generatePagination(page, limit, total);

        res.status(200).json({
            success: true,
            data: {
                reviews: formattedReviews,
                pagination
            }
        });

    } catch (error) {
        next(error);
    }
};

// Add broker review
const addBrokerReview = async (req, res, next) => {
    try {
        const brokerId = req.params.id;
        const userId = req.user.id;
        const { rating, review } = req.body;

        // Check if broker exists
        const broker = await database.get(
            'SELECT id, user_id FROM brokers WHERE id = ?',
            [brokerId]
        );

        if (!broker) {
            throw new NotFoundError('Broker not found');
        }

        // Check if user already reviewed this broker
        const existingReview = await database.get(
            'SELECT id FROM reviews WHERE broker_id = ? AND user_id = ?',
            [brokerId, userId]
        );

        if (existingReview) {
            throw new ValidationError('You have already reviewed this broker');
        }

        // Create review
        await database.run(
            'INSERT INTO reviews (broker_id, user_id, rating, review) VALUES (?, ?, ?, ?)',
            [brokerId, userId, rating, review]
        );

        // Update broker rating
        await database.run(
            `UPDATE brokers 
             SET rating = (
                 SELECT AVG(rating) FROM reviews WHERE broker_id = ? AND is_verified = TRUE
             ),
             total_reviews = (
                 SELECT COUNT(*) FROM reviews WHERE broker_id = ? AND is_verified = TRUE
             )
             WHERE user_id = ?`,
            [brokerId, brokerId, brokerId]
        );

        res.status(201).json({
            success: true,
            message: 'Review added successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Get broker services
const getBrokerServices = async (req, res, next) => {
    try {
        const brokerId = req.params.id;

        // Check if broker exists
        const broker = await database.get(
            'SELECT services FROM brokers WHERE user_id = ?',
            [brokerId]
        );

        if (!broker) {
            throw new NotFoundError('Broker not found');
        }

        const services = broker.services ? JSON.parse(broker.services) : [];

        res.status(200).json({
            success: true,
            data: {
                services
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllBrokers,
    getBrokerById,
    registerBroker,
    updateBrokerProfile,
    getBrokerProperties,
    getBrokerReviews,
    addBrokerReview,
    getBrokerServices
}; 