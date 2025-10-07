const database = require('../config/database');
const { 
    formatPrice, 
    formatPricePerSqft, 
    calculatePricePerSqft, 
    generatePropertyTitle,
    generatePagination,
    buildSearchQuery,
    buildSortQuery,
    maskPhone,
    formatDate,
    formatRelativeTime
} = require('../utils/helpers');
const { 
    ValidationError, 
    NotFoundError, 
    AuthorizationError,
    DuplicateEntryError 
} = require('../middleware/errorHandler');
const { ERROR_MESSAGES, SUCCESS_MESSAGES } = require('../utils/constants');

// Property Controller
const propertyController = {
    // List a property
    async createProperty(req, res, next) {
        let transactionStarted = false;
        try {
            const userId = req.user.id;
            const {
                propertyFor,
                propertyType,
                propertyDetails,
                location,
                pricing,
                amenities,
                description,
                availability
            } = req.body;

            // Get property type ID
            const propertyTypeRecord = await database.get(
                'SELECT id FROM property_types WHERE name = ? AND is_active = TRUE',
                [propertyType]
            );

            if (!propertyTypeRecord) {
                throw new ValidationError('Invalid property type');
            }

            // Get or create locality
            let localityId;
            const existingLocality = await database.get(
                'SELECT id FROM localities WHERE name = ? AND city_id = (SELECT id FROM cities WHERE name = ?)',
                [location.locality, location.city]
            );

            if (existingLocality) {
                localityId = existingLocality.id;
            } else {
                // Create new locality (in production, this might be admin-only)
                const cityRecord = await database.get(
                    'SELECT id FROM cities WHERE name = ?',
                    [location.city]
                );

                if (!cityRecord) {
                    throw new ValidationError('Invalid city');
                }

                const localityResult = await database.run(
                    'INSERT INTO localities (name, city_id, latitude, longitude) VALUES (?, ?, ?, ?)',
                    [location.locality, cityRecord.id, location.latitude, location.longitude]
                );
                localityId = localityResult.id;
            }

            // Generate property title
            const title = generatePropertyTitle({
                bedrooms: propertyDetails.bedrooms,
                propertyType: propertyType,
                locality: location.locality,
                city: location.city
            });

            // Calculate price per sqft if not provided
            let pricePerSqft = pricing.pricePerSqft;
            if (!pricePerSqft && propertyDetails.builtUpArea) {
                pricePerSqft = calculatePricePerSqft(pricing.expectedPrice, propertyDetails.builtUpArea);
            }

            // Begin transaction
            await database.beginTransaction();
            transactionStarted = true;

            try {
                // Create property
                const propertyResult = await database.run(
                    `INSERT INTO properties (
                        title, property_for, property_type_id, user_id, locality_id,
                        bedrooms, bathrooms, balconies, floor_number, total_floors,
                        property_age, facing, built_up_area, carpet_area, super_built_up_area,
                        area_unit, possession_status, furnishing_status, address, landmark,
                        latitude, longitude, expected_price, price_per_sqft, negotiable,
                        maintenance_charge, booking_amount, description, highlights,
                        availability, available_from
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        title, propertyFor, propertyTypeRecord.id, userId, localityId,
                        propertyDetails.bedrooms, propertyDetails.bathrooms, propertyDetails.balconies,
                        propertyDetails.floorNumber, propertyDetails.totalFloors, propertyDetails.propertyAge,
                        propertyDetails.facing, propertyDetails.builtUpArea, propertyDetails.carpetArea,
                        propertyDetails.superBuiltUpArea, propertyDetails.areaUnit, propertyDetails.possessionStatus,
                        propertyDetails.furnishingStatus, location.address, location.landmark,
                        location.latitude, location.longitude, pricing.expectedPrice, pricePerSqft,
                        pricing.negotiable, pricing.maintenanceCharge, pricing.bookingAmount,
                        description, req.body.highlights, availability, req.body.availableFrom
                    ]
                );

                const propertyId = propertyResult.id;

                // Add amenities
                if (amenities) {
                    const amenityPromises = [];

                    // Society amenities
                    if (amenities.society && amenities.society.length > 0) {
                        for (const amenityName of amenities.society) {
                            const amenity = await database.get(
                                'SELECT id FROM amenities WHERE name = ? AND category = "society"',
                                [amenityName]
                            );
                            if (amenity) {
                                amenityPromises.push(
                                    database.run(
                                        'INSERT INTO property_amenities (property_id, amenity_id) VALUES (?, ?)',
                                        [propertyId, amenity.id]
                                    )
                                );
                            }
                        }
                    }

                    // Property amenities
                    if (amenities.property && amenities.property.length > 0) {
                        for (const amenityName of amenities.property) {
                            const amenity = await database.get(
                                'SELECT id FROM amenities WHERE name = ? AND category = "property"',
                                [amenityName]
                            );
                            if (amenity) {
                                amenityPromises.push(
                                    database.run(
                                        'INSERT INTO property_amenities (property_id, amenity_id) VALUES (?, ?)',
                                        [propertyId, amenity.id]
                                    )
                                );
                            }
                        }
                    }

                    await Promise.all(amenityPromises);
                }

                // Add price breakup if provided
                if (pricing.includePriceBreakup && req.body.priceBreakup) {
                    for (const component of req.body.priceBreakup) {
                        await database.run(
                            'INSERT INTO property_price_breakup (property_id, component_name, amount, description) VALUES (?, ?, ?, ?)',
                            [propertyId, component.name, component.amount, component.description]
                        );
                    }
                }

                // Handle uploaded files
                if (req.files && req.files.length > 0) {
                    for (let i = 0; i < req.files.length; i++) {
                        const file = req.files[i];
                        const isPrimary = i === 0; // First image is primary

                        await database.run(
                            `INSERT INTO property_media (
                                property_id, media_type, file_path, file_name, file_size, 
                                mime_type, is_primary, sort_order
                            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                            [
                                propertyId,
                                file.mimetype.startsWith('image/') ? 'image' : 'document',
                                file.path,
                                file.originalname,
                                file.size,
                                file.mimetype,
                                isPrimary,
                                i + 1
                            ]
                        );
                    }
                }

                await database.commit();
                transactionStarted = false;

                res.status(201).json({
                    success: true,
                    message: SUCCESS_MESSAGES.PROPERTY_CREATED,
                    data: {
                        propertyId,
                        title
                    }
                });

            } catch (error) {
                if (transactionStarted) await database.rollback();
                throw error;
            }

        } catch (error) {
            next(error);
        }
    },

    // Search properties
    async searchProperties(req, res, next) {
        try {
            const {
                propertyFor,
                propertyType,
                city,
                locality,
                bedrooms,
                budgetMin,
                budgetMax,
                areaMin,
                areaMax,
                amenities,
                postedBy,
                furnished,
                verified,
                sortBy = 'newest',
                page = 1,
                limit = 20
            } = req.query;

            // Build search filters
            const filters = {
                propertyFor,
                propertyType,
                city,
                locality,
                bedrooms,
                budgetMin,
                budgetMax,
                areaMin,
                areaMax,
                postedBy,
                verified
            };

            const { whereClause, params } = buildSearchQuery(filters);
            const sortClause = buildSortQuery(sortBy);

            // Calculate offset
            const offset = (page - 1) * limit;

            // Build the main query
            const query = `
                SELECT 
                    p.id, p.title, p.property_for, p.bedrooms, p.bathrooms, p.built_up_area,
                    p.carpet_area, p.area_unit, p.expected_price, p.price_per_sqft,
                    p.negotiable, p.is_verified, p.is_featured, p.is_premium,
                    p.views_count, p.inquiries_count, p.shortlisted_count,
                    p.created_at, p.updated_at,
                    pt.name as property_type,
                    l.name as locality, c.name as city,
                    u.name as seller_name, u.user_type as posted_by,
                    pm.file_path as primary_image
                FROM properties p
                LEFT JOIN property_types pt ON p.property_type_id = pt.id
                LEFT JOIN localities l ON p.locality_id = l.id
                LEFT JOIN cities c ON l.city_id = c.id
                LEFT JOIN users u ON p.user_id = u.id
                LEFT JOIN property_media pm ON p.id = pm.property_id AND pm.is_primary = TRUE
                ${whereClause}
                ${sortClause}
                LIMIT ? OFFSET ?
            `;

            // Get total count
            const countQuery = `
                SELECT COUNT(*) as total
                FROM properties p
                LEFT JOIN property_types pt ON p.property_type_id = pt.id
                LEFT JOIN localities l ON p.locality_id = l.id
                LEFT JOIN cities c ON l.city_id = c.id
                LEFT JOIN users u ON p.user_id = u.id
                ${whereClause}
            `;

            const [properties, countResult] = await Promise.all([
                database.all(query, [...params, limit, offset]),
                database.get(countQuery, params)
            ]);

            const total = countResult.total;

            // Format properties
            const formattedProperties = properties.map(property => ({
                id: property.id,
                title: property.title,
                propertyType: property.property_type,
                bedrooms: property.bedrooms,
                bathrooms: property.bathrooms,
                area: property.built_up_area,
                areaUnit: property.area_unit,
                price: property.expected_price,
                priceDisplay: formatPrice(property.expected_price),
                pricePerSqft: property.price_per_sqft,
                location: {
                    locality: property.locality,
                    city: property.city
                },
                images: property.primary_image ? [{
                    url: `/uploads/${property.primary_image}`,
                    type: 'exterior',
                    isPrimary: true
                }] : [],
                postedBy: property.posted_by === 'seller' ? 'Owner' : property.posted_by,
                postedOn: formatDate(property.created_at),
                isVerified: property.is_verified,
                isFeatured: property.is_featured,
                stats: {
                    views: property.views_count,
                    inquiries: property.inquiries_count,
                    shortlisted: property.shortlisted_count
                }
            }));

            // Generate pagination info
            const pagination = generatePagination(page, limit, total);

            res.status(200).json({
                success: true,
                data: {
                    totalProperties: total,
                    filters: {
                        applied: filters
                    },
                    properties: formattedProperties,
                    pagination
                }
            });

        } catch (error) {
            next(error);
        }
    },

    // Get property details
    async getPropertyById(req, res, next) {
        try {
            const propertyId = req.params.id;

            // Get property details
            const property = await database.get(
                `SELECT 
                    p.*, pt.name as property_type, pt.category as property_category,
                    l.name as locality, l.pincode, c.name as city, c.state,
                    u.name as seller_name, u.user_type as seller_type, u.is_verified as seller_verified,
                    u.created_at as seller_joined
                FROM properties p
                LEFT JOIN property_types pt ON p.property_type_id = pt.id
                LEFT JOIN localities l ON p.locality_id = l.id
                LEFT JOIN cities c ON l.city_id = c.id
                LEFT JOIN users u ON p.user_id = u.id
                WHERE p.id = ? AND p.status = 'active'`,
                [propertyId]
            );

            if (!property) {
                throw new NotFoundError(ERROR_MESSAGES.PROPERTY_NOT_FOUND);
            }

            // Increment view count
            await database.run(
                'UPDATE properties SET views_count = views_count + 1 WHERE id = ?',
                [propertyId]
            );

            // Get amenities
            const amenities = await database.all(
                `SELECT a.name, a.category, a.icon
                 FROM property_amenities pa
                 JOIN amenities a ON pa.amenity_id = a.id
                 WHERE pa.property_id = ?`,
                [propertyId]
            );

            // Get media
            const media = await database.all(
                'SELECT * FROM property_media WHERE property_id = ? ORDER BY sort_order',
                [propertyId]
            );

            // Get price breakup
            const priceBreakup = await database.all(
                'SELECT * FROM property_price_breakup WHERE property_id = ?',
                [propertyId]
            );

            // Get reviews
            const reviews = await database.all(
                `SELECT r.*, u.name as reviewer_name
                 FROM reviews r
                 JOIN users u ON r.user_id = u.id
                 WHERE r.property_id = ? AND r.is_verified = TRUE
                 ORDER BY r.created_at DESC
                 LIMIT 5`,
                [propertyId]
            );

            // Get similar properties
            const similarProperties = await database.all(
                `SELECT p.id, p.title, p.bedrooms, p.expected_price, p.built_up_area,
                        l.name as locality, c.name as city,
                        pm.file_path as primary_image
                 FROM properties p
                 LEFT JOIN localities l ON p.locality_id = l.id
                 LEFT JOIN cities c ON l.city_id = c.id
                 LEFT JOIN property_media pm ON p.id = pm.property_id AND pm.is_primary = TRUE
                 WHERE p.property_type_id = ? AND p.id != ? AND p.status = 'active'
                 AND p.locality_id = ?
                 ORDER BY p.created_at DESC
                 LIMIT 4`,
                [property.property_type_id, propertyId, property.locality_id]
            );

            // Format response
            const formattedProperty = {
                id: property.id,
                title: property.title,
                propertyFor: property.property_for,
                propertyType: property.property_type,
                propertyDetails: {
                    bedrooms: property.bedrooms,
                    bathrooms: property.bathrooms,
                    balconies: property.balconies,
                    floorNumber: property.floor_number,
                    totalFloors: property.total_floors,
                    propertyAge: property.property_age,
                    facing: property.facing,
                    builtUpArea: property.built_up_area,
                    carpetArea: property.carpet_area,
                    superBuiltUpArea: property.super_built_up_area,
                    areaUnit: property.area_unit,
                    possessionStatus: property.possession_status,
                    furnishingStatus: property.furnishing_status
                },
                location: {
                    address: property.address,
                    locality: property.locality,
                    city: property.city,
                    state: property.state,
                    pincode: property.pincode,
                    landmark: property.landmark,
                    coordinates: {
                        latitude: property.latitude,
                        longitude: property.longitude
                    }
                },
                pricing: {
                    expectedPrice: property.expected_price,
                    priceDisplay: formatPrice(property.expected_price),
                    pricePerSqft: property.price_per_sqft,
                    negotiable: property.negotiable,
                    maintenanceCharge: property.maintenance_charge,
                    bookingAmount: property.booking_amount,
                    priceBreakup: priceBreakup.map(item => ({
                        component: item.component_name,
                        amount: item.amount,
                        description: item.description
                    }))
                },
                amenities: {
                    society: amenities.filter(a => a.category === 'society').map(a => a.name),
                    property: amenities.filter(a => a.category === 'property').map(a => a.name),
                    nearby: amenities.filter(a => a.category === 'nearby').map(a => a.name)
                },
                media: {
                    images: media.filter(m => m.media_type === 'image').map(m => ({
                        url: `/uploads/${m.file_path}`,
                        type: m.file_name,
                        isPrimary: m.is_primary
                    })),
                    documents: media.filter(m => m.media_type !== 'image').map(m => ({
                        url: `/uploads/${m.file_path}`,
                        name: m.file_name,
                        type: m.media_type
                    }))
                },
                seller: {
                    name: property.seller_name,
                    userType: property.seller_type === 'seller' ? 'Owner' : property.seller_type,
                    isVerified: property.seller_verified,
                    memberSince: formatDate(property.seller_joined, 'YYYY')
                },
                stats: {
                    views: property.views_count,
                    inquiries: property.inquiries_count,
                    shortlisted: property.shortlisted_count
                },
                reviews: reviews.map(review => ({
                    id: review.id,
                    rating: review.rating,
                    review: review.review,
                    reviewer: review.reviewer_name,
                    date: formatDate(review.created_at)
                })),
                similar: similarProperties.map(prop => ({
                    id: prop.id,
                    title: prop.title,
                    price: formatPrice(prop.expected_price),
                    area: prop.built_up_area,
                    locality: prop.locality,
                    image: prop.primary_image ? `/uploads/${prop.primary_image}` : null
                })),
                postedOn: formatDate(property.created_at),
                isVerified: property.is_verified,
                isFeatured: property.is_featured
            };

            res.status(200).json({
                success: true,
                data: {
                    property: formattedProperty
                }
            });

        } catch (error) {
            next(error);
        }
    },

    // Update property
    async updateProperty(req, res, next) {
        try {
            const propertyId = req.params.id;
            const userId = req.user.id;

            // Check if property exists and user owns it
            const property = await database.get(
                'SELECT id, user_id FROM properties WHERE id = ?',
                [propertyId]
            );

            if (!property) {
                throw new NotFoundError(ERROR_MESSAGES.PROPERTY_NOT_FOUND);
            }

            if (property.user_id !== userId) {
                throw new AuthorizationError('You can only update your own properties');
            }

            // Update property fields
            const updateFields = [];
            const updateValues = [];

            if (req.body.title) {
                updateFields.push('title = ?');
                updateValues.push(req.body.title);
            }

            if (req.body.propertyFor) {
                updateFields.push('property_for = ?');
                updateValues.push(req.body.propertyFor);
            }

            if (req.body.description) {
                updateFields.push('description = ?');
                updateValues.push(req.body.description);
            }

            if (req.body.expectedPrice) {
                updateFields.push('expected_price = ?');
                updateValues.push(req.body.expectedPrice);
            }

            if (req.body.negotiable !== undefined) {
                updateFields.push('negotiable = ?');
                updateValues.push(req.body.negotiable);
            }

            if (updateFields.length > 0) {
                updateFields.push('updated_at = CURRENT_TIMESTAMP');
                updateValues.push(propertyId);

                await database.run(
                    `UPDATE properties SET ${updateFields.join(', ')} WHERE id = ?`,
                    updateValues
                );
            }

            res.status(200).json({
                success: true,
                message: SUCCESS_MESSAGES.PROPERTY_UPDATED
            });

        } catch (error) {
            next(error);
        }
    },

    // Delete property
    async deleteProperty(req, res, next) {
        try {
            const propertyId = req.params.id;
            const userId = req.user.id;

            // Check if property exists and user owns it
            const property = await database.get(
                'SELECT id, user_id FROM properties WHERE id = ?',
                [propertyId]
            );

            if (!property) {
                throw new NotFoundError(ERROR_MESSAGES.PROPERTY_NOT_FOUND);
            }

            if (property.user_id !== userId) {
                throw new AuthorizationError('You can only delete your own properties');
            }

            // Soft delete - mark as inactive
            await database.run(
                'UPDATE properties SET status = "inactive", updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                [propertyId]
            );

            res.status(200).json({
                success: true,
                message: SUCCESS_MESSAGES.PROPERTY_DELETED
            });

        } catch (error) {
            next(error);
        }
    },

    // Add property media
    async addPropertyMedia(req, res, next) {
        try {
            const propertyId = req.params.id;
            const userId = req.user.id;

            // Check if property exists and user owns it
            const property = await database.get(
                'SELECT id, user_id FROM properties WHERE id = ?',
                [propertyId]
            );

            if (!property) {
                throw new NotFoundError(ERROR_MESSAGES.PROPERTY_NOT_FOUND);
            }

            if (property.user_id !== userId) {
                throw new AuthorizationError('You can only add media to your own properties');
            }

            if (!req.files || req.files.length === 0) {
                throw new ValidationError('No files uploaded');
            }

            // Add media files
            for (let i = 0; i < req.files.length; i++) {
                const file = req.files[i];
                
                await database.run(
                    `INSERT INTO property_media (
                        property_id, media_type, file_path, file_name, file_size, 
                        mime_type, is_primary, sort_order
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        propertyId,
                        file.mimetype.startsWith('image/') ? 'image' : 'document',
                        file.path,
                        file.originalname,
                        file.size,
                        file.mimetype,
                        false, // Not primary by default
                        i + 1
                    ]
                );
            }

            res.status(200).json({
                success: true,
                message: 'Property media added successfully'
            });

        } catch (error) {
            next(error);
        }
    },

    // Add to favorites
    async addToFavorites(req, res, next) {
        try {
            const propertyId = req.params.id;
            const userId = req.user.id;

            // Check if property exists
            const property = await database.get(
                'SELECT id FROM properties WHERE id = ? AND status = "active"',
                [propertyId]
            );

            if (!property) {
                throw new NotFoundError(ERROR_MESSAGES.PROPERTY_NOT_FOUND);
            }

            // Check if already in favorites
            const existing = await database.get(
                'SELECT id FROM favorites WHERE user_id = ? AND property_id = ?',
                [userId, propertyId]
            );

            if (existing) {
                throw new DuplicateEntryError('Property already in favorites');
            }

            // Add to favorites
            await database.run(
                'INSERT INTO favorites (user_id, property_id) VALUES (?, ?)',
                [userId, propertyId]
            );

            res.status(200).json({
                success: true,
                message: 'Added to favorites'
            });

        } catch (error) {
            next(error);
        }
    },

    // Remove from favorites
    async removeFromFavorites(req, res, next) {
        try {
            const propertyId = req.params.id;
            const userId = req.user.id;

            // Remove from favorites
            const result = await database.run(
                'DELETE FROM favorites WHERE user_id = ? AND property_id = ?',
                [userId, propertyId]
            );

            if (result.changes === 0) {
                throw new NotFoundError('Property not found in favorites');
            }

            res.status(200).json({
                success: true,
                message: 'Removed from favorites'
            });

        } catch (error) {
            next(error);
        }
    },

    // Get user's favorite properties
    async getFavorites(req, res, next) {
        try {
            const userId = req.user.id;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            const offset = (page - 1) * limit;

            // Get favorite properties
            const favorites = await database.all(
                `SELECT 
                    p.id, p.title, p.property_for, p.bedrooms, p.bathrooms, p.built_up_area,
                    p.expected_price, p.price_per_sqft, p.is_verified, p.is_featured,
                    p.created_at, p.views_count, p.inquiries_count,
                    pt.name as property_type,
                    l.name as locality, c.name as city,
                    pm.file_path as primary_image,
                    f.created_at as favorited_at
                 FROM favorites f
                 JOIN properties p ON f.property_id = p.id
                 LEFT JOIN property_types pt ON p.property_type_id = pt.id
                 LEFT JOIN localities l ON p.locality_id = l.id
                 LEFT JOIN cities c ON l.city_id = c.id
                 LEFT JOIN property_media pm ON p.id = pm.property_id AND pm.is_primary = TRUE
                 WHERE f.user_id = ? AND p.status = 'active'
                 ORDER BY f.created_at DESC
                 LIMIT ? OFFSET ?`,
                [userId, limit, offset]
            );

            // Get total count
            const countResult = await database.get(
                `SELECT COUNT(*) as total
                 FROM favorites f
                 JOIN properties p ON f.property_id = p.id
                 WHERE f.user_id = ? AND p.status = 'active'`,
                [userId]
            );

            const total = countResult.total;

            // Format favorites
            const formattedFavorites = favorites.map(fav => ({
                id: fav.id,
                title: fav.title,
                propertyType: fav.property_type,
                bedrooms: fav.bedrooms,
                bathrooms: fav.bathrooms,
                area: fav.built_up_area,
                price: fav.expected_price,
                priceDisplay: formatPrice(fav.expected_price),
                pricePerSqft: fav.price_per_sqft,
                location: {
                    locality: fav.locality,
                    city: fav.city
                },
                image: fav.primary_image ? `/uploads/${fav.primary_image}` : null,
                isVerified: fav.is_verified,
                isFeatured: fav.is_featured,
                stats: {
                    views: fav.views_count,
                    inquiries: fav.inquiries_count
                },
                postedOn: formatDate(fav.created_at),
                favoritedAt: formatDate(fav.favorited_at)
            }));

            // Generate pagination
            const pagination = generatePagination(page, limit, total);

            res.status(200).json({
                success: true,
                data: {
                    favorites: formattedFavorites,
                    pagination
                }
            });

        } catch (error) {
            next(error);
        }
    },

    // Compare properties
    async compareProperties(req, res, next) {
        try {
            const { propertyIds } = req.body;
            const userId = req.user.id;

            if (!propertyIds || propertyIds.length < 2 || propertyIds.length > 4) {
                throw new ValidationError('Please select 2-4 properties to compare');
            }

            // Get properties for comparison
            const properties = await database.all(
                `SELECT 
                    p.id, p.title, p.property_for, p.bedrooms, p.bathrooms, p.balconies,
                    p.built_up_area, p.carpet_area, p.area_unit, p.expected_price, p.price_per_sqft,
                    p.negotiable, p.maintenance_charge, p.booking_amount, p.furnishing_status,
                    p.possession_status, p.property_age, p.facing, p.is_verified,
                    pt.name as property_type,
                    l.name as locality, c.name as city,
                    pm.file_path as primary_image
                 FROM properties p
                 LEFT JOIN property_types pt ON p.property_type_id = pt.id
                 LEFT JOIN localities l ON p.locality_id = l.id
                 LEFT JOIN cities c ON l.city_id = c.id
                 LEFT JOIN property_media pm ON p.id = pm.property_id AND pm.is_primary = TRUE
                 WHERE p.id IN (${propertyIds.map(() => '?').join(',')}) AND p.status = 'active'`,
                propertyIds
            );

            if (properties.length !== propertyIds.length) {
                throw new NotFoundError('One or more properties not found');
            }

            // Format comparison data
            const comparison = properties.map(property => ({
                id: property.id,
                title: property.title,
                price: property.expected_price,
                priceDisplay: formatPrice(property.expected_price),
                pricePerSqft: property.price_per_sqft,
                area: property.built_up_area,
                areaUnit: property.area_unit,
                bedrooms: property.bedrooms,
                bathrooms: property.bathrooms,
                balconies: property.balconies,
                propertyType: property.property_type,
                locality: property.locality,
                city: property.city,
                furnishingStatus: property.furnishing_status,
                possessionStatus: property.possession_status,
                propertyAge: property.property_age,
                facing: property.facing,
                negotiable: property.negotiable,
                maintenanceCharge: property.maintenance_charge,
                bookingAmount: property.booking_amount,
                isVerified: property.is_verified,
                image: property.primary_image ? `/uploads/${property.primary_image}` : null
            }));

            res.status(200).json({
                success: true,
                data: {
                    comparison
                }
            });

        } catch (error) {
            next(error);
        }
    },

    // Schedule site visit
    async scheduleVisit(req, res, next) {
        try {
            const propertyId = req.params.id;
            const buyerId = req.user.id;
            const { preferredDate, preferredTime, message } = req.body;

            // Check if property exists
            const property = await database.get(
                'SELECT id, user_id FROM properties WHERE id = ? AND status = "active"',
                [propertyId]
            );

            if (!property) {
                throw new NotFoundError(ERROR_MESSAGES.PROPERTY_NOT_FOUND);
            }

            // Create site visit request
            await database.run(
                `INSERT INTO site_visits (
                    property_id, buyer_id, seller_id, preferred_date, preferred_time, message
                ) VALUES (?, ?, ?, ?, ?, ?)`,
                [propertyId, buyerId, property.user_id, preferredDate, preferredTime, message]
            );

            res.status(200).json({
                success: true,
                message: 'Site visit scheduled successfully'
            });

        } catch (error) {
            next(error);
        }
    }
};

module.exports = propertyController; 