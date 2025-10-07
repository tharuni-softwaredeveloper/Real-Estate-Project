const database = require('../config/database');
const { formatDate } = require('../utils/helpers');
const { NotFoundError, AuthorizationError } = require('../middleware/errorHandler');

// Get all reviews
const getAllReviews = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, type, rating, verified } = req.query;

        const offset = (page - 1) * limit;

        let whereClause = 'WHERE 1=1';
        const params = [];

        if (type) {
            whereClause += ' AND r.type = ?';
            params.push(type);
        }

        if (rating) {
            whereClause += ' AND r.rating = ?';
            params.push(rating);
        }

        if (verified !== undefined) {
            whereClause += ' AND r.is_verified = ?';
            params.push(verified === 'true');
        }

        const reviews = await database.all(
            `SELECT 
                r.id, r.rating, r.review, r.created_at, r.is_verified,
                u.name as reviewer_name, u.is_verified as reviewer_verified,
                u.user_type as reviewer_type,
                p.title as property_title,
                b.name as broker_name
             FROM reviews r
             JOIN users u ON r.user_id = u.id
             LEFT JOIN properties p ON r.property_id = p.id
             LEFT JOIN brokers b ON r.broker_id = b.id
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
            review: review.review,
            isVerified: review.is_verified,
            reviewer: {
                name: review.reviewer_name,
                isVerified: review.reviewer_verified,
                type: review.reviewer_type
            },
            property: review.property_title ? {
                title: review.property_title
            } : null,
            broker: review.broker_name ? {
                name: review.broker_name
            } : null,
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

// Get property reviews
const getPropertyReviews = async (req, res, next) => {
    try {
        const { propertyId } = req.params;
        const { page = 1, limit = 10, sortBy = 'newest' } = req.query;

        const offset = (page - 1) * limit;

        // Verify property exists
        const property = await database.get(
            'SELECT id, title FROM properties WHERE id = ? AND status = "active"',
            [propertyId]
        );

        if (!property) {
            throw new NotFoundError('Property not found');
        }

        // Build sort clause
        let sortClause = 'ORDER BY r.created_at DESC';
        switch (sortBy) {
            case 'rating_high_low':
                sortClause = 'ORDER BY r.rating DESC, r.created_at DESC';
                break;
            case 'rating_low_high':
                sortClause = 'ORDER BY r.rating ASC, r.created_at DESC';
                break;
            case 'oldest':
                sortClause = 'ORDER BY r.created_at ASC';
                break;
        }

        // Get reviews
        const reviews = await database.all(
            `SELECT 
                r.id, r.rating, r.review, r.created_at, r.is_verified,
                u.name as reviewer_name, u.is_verified as reviewer_verified,
                u.user_type as reviewer_type
             FROM reviews r
             JOIN users u ON r.user_id = u.id
             WHERE r.property_id = ?
             ${sortClause}
             LIMIT ? OFFSET ?`,
            [propertyId, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM reviews WHERE property_id = ?',
            [propertyId]
        );

        // Get average rating
        const avgRatingResult = await database.get(
            'SELECT AVG(rating) as avg_rating, COUNT(*) as total_reviews FROM reviews WHERE property_id = ?',
            [propertyId]
        );

        const formattedReviews = reviews.map(review => ({
            id: review.id,
            rating: review.rating,
            review: review.review,
            isVerified: review.is_verified,
            reviewer: {
                name: review.reviewer_name,
                isVerified: review.reviewer_verified,
                type: review.reviewer_type
            },
            postedOn: formatDate(review.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                property: {
                    id: property.id,
                    title: property.title
                },
                reviews: formattedReviews,
                stats: {
                    averageRating: avgRatingResult.avg_rating || 0,
                    totalReviews: avgRatingResult.total_reviews || 0
                },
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

// Add property review
const addPropertyReview = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { propertyId } = req.params;
        const { rating, review: reviewText } = req.body;

        console.log('Debug: propertyId =', propertyId, 'type =', typeof propertyId);

        // Verify property exists
        const property = await database.get(
            'SELECT id, title, user_id FROM properties WHERE id = ? AND status = "active"',
            [propertyId]
        );

        console.log('Debug: property query result =', property);

        if (!property) {
            throw new NotFoundError('Property not found');
        }

        // Check if user has already reviewed this property
        const existingReview = await database.get(
            'SELECT id FROM reviews WHERE user_id = ? AND property_id = ?',
            [userId, propertyId]
        );

        if (existingReview) {
            throw new AuthorizationError('You have already reviewed this property');
        }

        // Add review
        console.log('Debug: About to insert review with params:', [userId, propertyId, rating, reviewText]);
        const result = await database.run(
            'INSERT INTO reviews (user_id, property_id, rating, review) VALUES (?, ?, ?, ?)',
            [userId, propertyId, rating, reviewText]
        );
        console.log('Debug: Insert result:', result);

        if (!result || !result.id) {
            throw new Error('Failed to insert review into database');
        }

        // Get the created review
        console.log('Debug: About to get review with id:', result.id);
        const reviewData = await database.get(
            `SELECT 
                r.id, r.rating, r.review, r.created_at,
                u.name as reviewer_name, u.is_verified as reviewer_verified
             FROM reviews r
             JOIN users u ON r.user_id = u.id
             WHERE r.id = ?`,
            [result.id]
        );
        console.log('Debug: Review data:', reviewData);

        if (!reviewData) {
            throw new Error('Failed to retrieve created review from database');
        }

        res.status(201).json({
            success: true,
            message: 'Review added successfully',
            data: {
                id: reviewData.id,
                rating: reviewData.rating,
                review: reviewData.review,
                reviewer: {
                    name: reviewData.reviewer_name,
                    isVerified: reviewData.reviewer_verified
                },
                postedOn: formatDate(reviewData.created_at)
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get broker reviews
const getBrokerReviews = async (req, res, next) => {
    try {
        const { brokerId } = req.params;
        const { page = 1, limit = 10, sortBy = 'newest' } = req.query;

        const offset = (page - 1) * limit;

        // Verify broker exists
        const broker = await database.get(
            'SELECT id, name FROM users WHERE id = ? AND user_type = "broker"',
            [brokerId]
        );

        if (!broker) {
            throw new NotFoundError('Broker not found');
        }

        // Build sort clause
        let sortClause = 'ORDER BY r.created_at DESC';
        switch (sortBy) {
            case 'rating_high_low':
                sortClause = 'ORDER BY r.rating DESC, r.created_at DESC';
                break;
            case 'rating_low_high':
                sortClause = 'ORDER BY r.rating ASC, r.created_at DESC';
                break;
            case 'oldest':
                sortClause = 'ORDER BY r.created_at ASC';
                break;
        }

        // Get reviews
        const reviews = await database.all(
            `SELECT 
                r.id, r.rating, r.review, r.created_at, r.is_verified,
                u.name as reviewer_name, u.is_verified as reviewer_verified,
                u.user_type as reviewer_type
             FROM reviews r
             JOIN users u ON r.user_id = u.id
             WHERE r.broker_id = ?
             ${sortClause}
             LIMIT ? OFFSET ?`,
            [brokerId, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM reviews WHERE broker_id = ?',
            [brokerId]
        );

        // Get average rating
        const avgRatingResult = await database.get(
            'SELECT AVG(rating) as avg_rating, COUNT(*) as total_reviews FROM reviews WHERE broker_id = ?',
            [brokerId]
        );

        const formattedReviews = reviews.map(review => ({
            id: review.id,
            rating: review.rating,
            review: review.review,
            isVerified: review.is_verified,
            reviewer: {
                name: review.reviewer_name,
                isVerified: review.reviewer_verified,
                type: review.reviewer_type
            },
            postedOn: formatDate(review.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                broker: {
                    id: broker.id,
                    name: broker.name
                },
                reviews: formattedReviews,
                stats: {
                    averageRating: avgRatingResult.avg_rating || 0,
                    totalReviews: avgRatingResult.total_reviews || 0
                },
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

// Add broker review
const addBrokerReview = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { brokerId } = req.params;
        const { rating, comment } = req.body;

        // Verify broker exists
        const broker = await database.get(
            'SELECT id, name FROM users WHERE id = ? AND user_type = "broker"',
            [brokerId]
        );

        if (!broker) {
            throw new NotFoundError('Broker not found');
        }

        // Check if user has already reviewed this broker
        const existingReview = await database.get(
            'SELECT id FROM reviews WHERE user_id = ? AND broker_id = ?',
            [userId, brokerId]
        );

        if (existingReview) {
            throw new AuthorizationError('You have already reviewed this broker');
        }

        // Add review
        const result = await database.run(
            'INSERT INTO reviews (user_id, broker_id, rating, review) VALUES (?, ?, ?, ?)',
            [userId, brokerId, rating, comment]
        );

        // Get the created review
        const review = await database.get(
            `SELECT 
                r.id, r.rating, r.review, r.created_at,
                u.name as reviewer_name, u.is_verified as reviewer_verified
             FROM reviews r
             JOIN users u ON r.user_id = u.id
             WHERE r.id = ?`,
            [result.id]
        );

        res.status(201).json({
            success: true,
            message: 'Review added successfully',
            data: {
                id: review.id,
                rating: review.rating,
                review: review.review,
                reviewer: {
                    name: review.reviewer_name,
                    isVerified: review.reviewer_verified
                },
                postedOn: formatDate(review.created_at)
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get my reviews
const getMyReviews = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { page = 1, limit = 10 } = req.query;

        const offset = (page - 1) * limit;

        // Get property reviews
        const propertyReviews = await database.all(
            `SELECT 
                r.id, r.rating, r.review, r.created_at,
                p.title as property_title, p.id as property_id
             FROM reviews r
             JOIN properties p ON r.property_id = p.id
             WHERE r.user_id = ?
             ORDER BY r.created_at DESC
             LIMIT ? OFFSET ?`,
            [userId, limit, offset]
        );

        // Get broker reviews
        const brokerReviews = await database.all(
            `SELECT 
                r.id, r.rating, r.review, r.created_at,
                u.name as broker_name, u.id as broker_id
             FROM reviews r
             JOIN users u ON r.broker_id = u.id
             WHERE r.user_id = ?
             ORDER BY r.created_at DESC
             LIMIT ? OFFSET ?`,
            [userId, limit, offset]
        );

        const formattedPropertyReviews = propertyReviews.map(review => ({
            id: review.id,
            type: 'property',
            rating: review.rating,
            review: review.review,
            target: {
                id: review.property_id,
                title: review.property_title
            },
            postedOn: formatDate(review.created_at)
        }));

        const formattedBrokerReviews = brokerReviews.map(review => ({
            id: review.id,
            type: 'broker',
            rating: review.rating,
            review: review.review,
            target: {
                id: review.broker_id,
                name: review.broker_name
            },
            postedOn: formatDate(review.created_at)
        }));

        // Combine and sort by date
        const allReviews = [...formattedPropertyReviews, ...formattedBrokerReviews]
            .sort((a, b) => new Date(b.postedOn) - new Date(a.postedOn));

        res.status(200).json({
            success: true,
            data: {
                reviews: allReviews
            }
        });

    } catch (error) {
        next(error);
    }
};

// Update review
const updateReview = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const { rating, comment } = req.body;

        // Check if review exists and belongs to user
        const review = await database.get(
            'SELECT id, user_id, property_id, broker_id FROM reviews WHERE id = ?',
            [id]
        );

        if (!review) {
            throw new NotFoundError('Review not found');
        }

        if (review.user_id !== userId) {
            throw new AuthorizationError('You can only update your own reviews');
        }

        // Update review
        await database.run(
            'UPDATE reviews SET rating = ?, review = ? WHERE id = ?',
            [rating, comment, id]
        );

        res.status(200).json({
            success: true,
            message: 'Review updated successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Delete review
const deleteReview = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;

        // Check if review exists and belongs to user
        const review = await database.get(
            'SELECT id, user_id FROM reviews WHERE id = ?',
            [id]
        );

        if (!review) {
            throw new NotFoundError('Review not found');
        }

        if (review.user_id !== userId) {
            throw new AuthorizationError('You can only delete your own reviews');
        }

        // Delete review
        await database.run(
            'DELETE FROM reviews WHERE id = ?',
            [id]
        );

        res.status(200).json({
            success: true,
            message: 'Review deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Report review
const reportReview = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const { reason, description } = req.body;

        // Check if review exists
        const review = await database.get(
            'SELECT id FROM reviews WHERE id = ?',
            [id]
        );

        if (!review) {
            throw new NotFoundError('Review not found');
        }

        // Add report
        await database.run(
            'INSERT INTO review_reports (review_id, reported_by, reason, description) VALUES (?, ?, ?, ?)',
            [id, userId, reason, description]
        );

        res.status(200).json({
            success: true,
            message: 'Review reported successfully'
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllReviews,
    getPropertyReviews,
    addPropertyReview,
    getBrokerReviews,
    addBrokerReview,
    getMyReviews,
    updateReview,
    deleteReview,
    reportReview
}; 