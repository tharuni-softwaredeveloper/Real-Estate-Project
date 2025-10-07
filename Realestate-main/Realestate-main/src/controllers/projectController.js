const database = require('../config/database');
const { formatPrice, formatDate, generatePagination } = require('../utils/helpers');
const { ValidationError, NotFoundError, AuthorizationError } = require('../middleware/errorHandler');
const { ERROR_MESSAGES, SUCCESS_MESSAGES } = require('../utils/constants');

// Get all projects
const getAllProjects = async (req, res, next) => {
    try {
        const {
            city,
            propertyType,
            status,
            sortBy = 'newest',
            page = 1,
            limit = 20
        } = req.query;

        const offset = (page - 1) * limit;

        // Build query
        let whereClause = 'WHERE p.status = "active"';
        const params = [];

        if (city) {
            whereClause += ' AND c.name = ?';
            params.push(city);
        }

        if (propertyType) {
            whereClause += ' AND pt.name = ?';
            params.push(propertyType);
        }

        if (status) {
            whereClause += ' AND p.status = ?';
            params.push(status);
        }

        // Build sort clause
        let sortClause = 'ORDER BY p.created_at DESC';
        switch (sortBy) {
            case 'price_low_high':
                sortClause = 'ORDER BY p.starting_price ASC';
                break;
            case 'price_high_low':
                sortClause = 'ORDER BY p.starting_price DESC';
                break;
            case 'popular':
                sortClause = 'ORDER BY p.inquiries_count DESC';
                break;
        }

        // Get projects
        const projects = await database.all(
            `SELECT 
                p.id, p.name, p.description, p.status, p.possession_date,
                p.total_units, p.total_area, p.area_unit, p.created_at,
                pt.name as property_type,
                l.name as locality, c.name as city,
                u.name as builder_name, u.is_verified as builder_verified
             FROM projects p
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN users u ON p.builder_id = u.id
             ${whereClause}
             ${sortClause}
             LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            `SELECT COUNT(*) as total
             FROM projects p
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             ${whereClause}`,
            params
        );

        const total = countResult.total;

        // Format projects
        const formattedProjects = projects.map(project => ({
            id: project.id,
            name: project.name,
            description: project.description,
            status: project.status,
            possessionDate: project.possession_date,
            startingPrice: null,
            priceDisplay: 'Contact for pricing',
            pricePerSqft: null,
            totalUnits: project.total_units,
            availableUnits: null,
            propertyType: project.property_type,
            location: {
                locality: project.locality,
                city: project.city
            },
            builder: {
                name: project.builder_name,
                isVerified: project.builder_verified
            },
            image: null,
            inquiries: 0,
            postedOn: formatDate(project.created_at)
        }));

        // Generate pagination
        const pagination = generatePagination(page, limit, total);

        res.status(200).json({
            success: true,
            data: {
                projects: formattedProjects,
                pagination
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get project details
const getProjectById = async (req, res, next) => {
    try {
        const projectId = req.params.id;

        // Get project details
        const project = await database.get(
            `SELECT 
                p.*, pt.name as property_type, pt.category as property_category,
                l.name as locality, l.pincode, c.name as city, c.state,
                u.name as builder_name, u.user_type as builder_type, u.is_verified as builder_verified,
                u.mobile as builder_mobile, u.email as builder_email
             FROM projects p
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN users u ON p.builder_id = u.id
             WHERE p.id = ?`,
            [projectId]
        );

        if (!project) {
            throw new NotFoundError('Project not found');
        }

        // Get amenities
        const amenities = await database.all(
            `SELECT a.name, a.category, a.icon
             FROM project_amenities pa
             JOIN amenities a ON pa.amenity_id = a.id
             WHERE pa.project_id = ?`,
            [projectId]
        );

        // Get project units
        const units = await database.all(
            'SELECT * FROM project_units WHERE project_id = ? ORDER BY base_price',
            [projectId]
        );

        // Get price trends
        const priceTrends = await database.all(
            'SELECT * FROM price_trends WHERE locality_id = ? AND property_type_id = ? ORDER BY date DESC LIMIT 12',
            [project.locality_id, project.property_type_id]
        );

        // Format response
        const formattedProject = {
            id: project.id,
            name: project.name,
            description: project.description,
            status: project.status,
            possessionDate: project.possession_date,
            startingPrice: null,
            priceDisplay: 'Contact for pricing',
            pricePerSqft: null,
            totalUnits: project.total_units,
            availableUnits: null,
            propertyType: project.property_type,
            location: {
                address: project.address,
                locality: project.locality,
                city: project.city,
                state: project.state,
                pincode: project.pincode,
                coordinates: {
                    latitude: project.latitude,
                    longitude: project.longitude
                }
            },
            amenities: {
                society: amenities.filter(a => a.category === 'society').map(a => a.name),
                property: amenities.filter(a => a.category === 'property').map(a => a.name),
                nearby: amenities.filter(a => a.category === 'nearby').map(a => a.name)
            },
            media: {
                images: [],
                documents: []
            },
            units: units.map(unit => ({
                id: unit.id,
                type: unit.unit_type,
                bedrooms: null,
                bathrooms: null,
                area: unit.size_range,
                price: unit.base_price,
                priceDisplay: unit.base_price ? formatPrice(unit.base_price) : 'Contact for pricing'
            })),
            priceTrends: priceTrends.map(trend => ({
                date: trend.date,
                price: trend.avg_price_per_sqft,
                change: null
            })),
            builder: {
                name: project.builder_name,
                userType: project.builder_type,
                isVerified: project.builder_verified,
                contact: {
                    phone: project.builder_mobile,
                    email: project.builder_email
                }
            },
            inquiries: 0,
            postedOn: formatDate(project.created_at)
        };

        res.status(200).json({
            success: true,
            data: {
                project: formattedProject
            }
        });

    } catch (error) {
        next(error);
    }
};

// Create project
const createProject = async (req, res, next) => {
    let transactionStarted = false;
    try {
        const builderId = req.user.id;
        const {
            name,
            description,
            propertyType,
            location,
            pricing,
            amenities,
            units,
            possessionDate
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

        // Begin transaction
        await database.beginTransaction();
        transactionStarted = true;

        try {
            // Create project
            const projectResult = await database.run(
                `INSERT INTO projects (
                    name, description, property_type_id, builder_id, locality_id,
                    status, possession_date, address, latitude, longitude
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    name, description, propertyTypeRecord.id, builderId, localityId,
                    req.body.status || 'under_construction', possessionDate,
                    location.address, location.latitude, location.longitude
                ]
            );

            const projectId = projectResult.id;

            // Add amenities
            if (amenities) {
                const amenityPromises = [];

                for (const category in amenities) {
                    if (amenities[category] && amenities[category].length > 0) {
                        for (const amenityName of amenities[category]) {
                            const amenity = await database.get(
                                'SELECT id FROM amenities WHERE name = ? AND category = ?',
                                [amenityName, category]
                            );
                            if (amenity) {
                                amenityPromises.push(
                                    database.run(
                                        'INSERT INTO project_amenities (project_id, amenity_id) VALUES (?, ?)',
                                        [projectId, amenity.id]
                                    )
                                );
                            }
                        }
                    }
                }

                await Promise.all(amenityPromises);
            }

            // Add units
            for (const unit of units) {
                await database.run(
                    `INSERT INTO project_units (
                        project_id, unit_type, size_range, price_range, total_units, available_units
                    ) VALUES (?, ?, ?, ?, ?, ?)`,
                    [projectId, unit.type, unit.area, unit.price, unit.available || 1, unit.available || 1]
                );
            }

            // Handle uploaded files
            if (req.files && req.files.length > 0) {
                for (let i = 0; i < req.files.length; i++) {
                    const file = req.files[i];
                    const isPrimary = i === 0;

                    await database.run(
                        `INSERT INTO project_media (
                            project_id, media_type, file_path, file_name, file_size, 
                            mime_type, is_primary, sort_order
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                        [
                            projectId,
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
                message: SUCCESS_MESSAGES.PROJECT_CREATED,
                data: {
                    projectId,
                    name
                }
            });

        } catch (error) {
            if (transactionStarted) await database.rollback();
            throw error;
        }

    } catch (error) {
        next(error);
    }
};

// Update project
const updateProject = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const builderId = req.user.id;

        // Check if project exists and builder owns it
        const project = await database.get(
            'SELECT id, builder_id FROM projects WHERE id = ?',
            [projectId]
        );

        if (!project) {
            throw new NotFoundError('Project not found');
        }

        if (project.builder_id !== builderId) {
            throw new AuthorizationError('You can only update your own projects');
        }

        // Update project fields
        const updateFields = [];
        const updateValues = [];

        if (req.body.name) {
            updateFields.push('name = ?');
            updateValues.push(req.body.name);
        }

        if (req.body.description) {
            updateFields.push('description = ?');
            updateValues.push(req.body.description);
        }

        if (req.body.status) {
            updateFields.push('status = ?');
            updateValues.push(req.body.status);
        }

        if (req.body.possessionDate) {
            updateFields.push('possession_date = ?');
            updateValues.push(req.body.possessionDate);
        }

        if (req.body.startingPrice) {
            updateFields.push('starting_price = ?');
            updateValues.push(req.body.startingPrice);
        }

        if (updateFields.length > 0) {
            updateFields.push('updated_at = CURRENT_TIMESTAMP');
            updateValues.push(projectId);

            await database.run(
                `UPDATE projects SET ${updateFields.join(', ')} WHERE id = ?`,
                updateValues
            );
        }

        res.status(200).json({
            success: true,
            message: SUCCESS_MESSAGES.PROJECT_UPDATED
        });

    } catch (error) {
        next(error);
    }
};

// Delete project
const deleteProject = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const builderId = req.user.id;

        // Check if project exists and builder owns it
        const project = await database.get(
            'SELECT id, builder_id FROM projects WHERE id = ?',
            [projectId]
        );

        if (!project) {
            throw new NotFoundError('Project not found');
        }

        if (project.builder_id !== builderId) {
            throw new AuthorizationError('You can only delete your own projects');
        }

        // Soft delete
        await database.run(
            'UPDATE projects SET status = "inactive", updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [projectId]
        );

        res.status(200).json({
            success: true,
            message: SUCCESS_MESSAGES.PROJECT_DELETED
        });

    } catch (error) {
        next(error);
    }
};

// Get my projects (builder)
const getMyProjects = async (req, res, next) => {
    try {
        const builderId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        // Get projects
        const projects = await database.all(
            `SELECT 
                p.id, p.name, p.description, p.status, p.possession_date,
                p.total_units, p.total_area, p.area_unit, p.created_at,
                pt.name as property_type,
                l.name as locality, c.name as city
             FROM projects p
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             WHERE p.builder_id = ? AND p.status = 'active'
             ORDER BY p.created_at DESC
             LIMIT ? OFFSET ?`,
            [builderId, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM projects WHERE builder_id = ? AND status = "active"',
            [builderId]
        );

        const total = countResult.total;

        // Format projects
        const formattedProjects = projects.map(project => ({
            id: project.id,
            name: project.name,
            description: project.description,
            status: project.status,
            possessionDate: project.possession_date,
            startingPrice: null,
            priceDisplay: 'Contact for pricing',
            pricePerSqft: null,
            totalUnits: project.total_units,
            availableUnits: null,
            propertyType: project.property_type,
            location: {
                locality: project.locality,
                city: project.city
            },
            image: null,
            inquiries: 0,
            postedOn: formatDate(project.created_at)
        }));

        // Generate pagination
        const pagination = generatePagination(page, limit, total);

        res.status(200).json({
            success: true,
            data: {
                projects: formattedProjects,
                pagination
            }
        });

    } catch (error) {
        next(error);
    }
};

// Add project media
const addProjectMedia = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const builderId = req.user.id;

        // Check if project exists and builder owns it
        const project = await database.get(
            'SELECT id, builder_id FROM projects WHERE id = ?',
            [projectId]
        );

        if (!project) {
            throw new NotFoundError('Project not found');
        }

        if (project.builder_id !== builderId) {
            throw new AuthorizationError('You can only add media to your own projects');
        }

        // Project media functionality not implemented - table doesn't exist in schema
        throw new ValidationError('Project media functionality is not available in the current schema');

    } catch (error) {
        next(error);
    }
};

// Get project price trends
const getProjectPriceTrends = async (req, res, next) => {
    try {
        const projectId = req.params.id;

        // Check if project exists and get its details
        const project = await database.get(
            'SELECT id, locality_id, property_type_id FROM projects WHERE id = ? AND status = "active"',
            [projectId]
        );

        if (!project) {
            throw new NotFoundError('Project not found');
        }

        // Get price trends
        const trends = await database.all(
            'SELECT * FROM price_trends WHERE locality_id = ? AND property_type_id = ? ORDER BY date DESC LIMIT 24',
            [project.locality_id, project.property_type_id]
        );

        const formattedTrends = trends.map(trend => ({
            date: trend.date,
            price: trend.avg_price_per_sqft,
            change: null, // Not available in schema
            changePercentage: null // Not available in schema
        }));

        res.status(200).json({
            success: true,
            data: {
                trends: formattedTrends
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get project properties
const getProjectProperties = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const { page = 1, limit = 20 } = req.query;

        const offset = (page - 1) * limit;

        // Check if project exists
        const project = await database.get(
            'SELECT id, name FROM projects WHERE id = ? AND status IN ("active", "launched", "under_construction")',
            [projectId]
        );

        if (!project) {
            throw new NotFoundError('Project not found');
        }

        // Get properties in this project
        const properties = await database.all(
            `SELECT 
                p.id, p.title, p.property_for, p.expected_price, p.status, p.created_at,
                p.bedrooms, p.bathrooms, p.built_up_area,
                pt.name as property_type,
                l.name as locality, c.name as city,
                pm.file_path as primary_image
             FROM properties p
             LEFT JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             LEFT JOIN property_media pm ON p.id = pm.property_id AND pm.is_primary = TRUE
             WHERE p.project_id = ? AND p.status = 'active'
             ORDER BY p.created_at DESC
             LIMIT ? OFFSET ?`,
            [projectId, limit, offset]
        );

        // Get total count
        const countResult = await database.get(
            'SELECT COUNT(*) as total FROM properties WHERE project_id = ? AND status = "active"',
            [projectId]
        );

        const formattedProperties = properties.map(property => ({
            id: property.id,
            title: property.title,
            propertyFor: property.property_for,
            expectedPrice: property.expected_price,
            priceDisplay: formatPrice(property.expected_price),
            status: property.status,
            bedrooms: property.bedrooms,
            bathrooms: property.bathrooms,
            builtUpArea: property.built_up_area,
            propertyType: property.property_type,
            location: {
                locality: property.locality,
                city: property.city
            },
            image: property.primary_image ? `/uploads/${property.primary_image}` : null,
            postedOn: formatDate(property.created_at)
        }));

        res.status(200).json({
            success: true,
            data: {
                project: {
                    id: project.id,
                    name: project.name
                },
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

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    getMyProjects,
    addProjectMedia,
    getProjectPriceTrends,
    getProjectProperties
}; 