const Joi = require('joi');

// Validation schemas
const schemas = {
    // Auth validation
    register: Joi.object({
        name: Joi.string().min(2).max(100).required(),
        email: Joi.string().email().required(),
        password: Joi.string().min(6).max(50).required(),
        mobile: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required(),
        userType: Joi.string().valid('buyer', 'seller', 'broker', 'builder').required(),
        city: Joi.string().max(50).required()
    }),

    login: Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required()
    }),

    requestOtp: Joi.object({
        mobile: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required()
    }),

    verifyOtp: Joi.object({
        mobile: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required(),
        otp: Joi.string().length(6).pattern(/^\d+$/).required()
    }),

    // Property validation
    createProperty: Joi.object({
        propertyFor: Joi.string().valid('sale', 'rent', 'pg').required(),
        propertyType: Joi.string().required(),
        propertyDetails: Joi.object({
            bedrooms: Joi.number().integer().min(0).max(10),
            bathrooms: Joi.number().integer().min(0).max(10),
            balconies: Joi.number().integer().min(0).max(10),
            floorNumber: Joi.number().integer().min(0),
            totalFloors: Joi.number().integer().min(1),
            propertyAge: Joi.string().max(50),
            facing: Joi.string().max(20),
            builtUpArea: Joi.number().positive(),
            carpetArea: Joi.number().positive(),
            areaUnit: Joi.string().valid('sqft', 'sqmt', 'acres', 'sqyd').default('sqft'),
            possessionStatus: Joi.string().valid('ready_to_move', 'under_construction', 'resale').default('ready_to_move'),
            furnishingStatus: Joi.string().valid('unfurnished', 'semi_furnished', 'fully_furnished').default('unfurnished')
        }),
        location: Joi.object({
            city: Joi.string().required(),
            locality: Joi.string().required(),
            project: Joi.string().allow('', null),
            address: Joi.string().required(),
            landmark: Joi.string().allow('', null),
            latitude: Joi.number().min(-90).max(90),
            longitude: Joi.number().min(-180).max(180)
        }),
        pricing: Joi.object({
            expectedPrice: Joi.number().positive().required(),
            pricePerSqft: Joi.number().positive(),
            negotiable: Joi.boolean().default(true),
            includePriceBreakup: Joi.boolean().default(false),
            maintenanceCharge: Joi.number().min(0),
            bookingAmount: Joi.number().min(0)
        }),
        amenities: Joi.object({
            society: Joi.array().items(Joi.string()),
            property: Joi.array().items(Joi.string()),
            nearbyFacilities: Joi.object({
                schools: Joi.array().items(Joi.string()),
                hospitals: Joi.array().items(Joi.string()),
                markets: Joi.array().items(Joi.string())
            })
        }),
        description: Joi.string().max(2000),
        availability: Joi.string().valid('immediate', 'within_15_days', 'within_30_days', 'specific_date').default('immediate')
    }),

    updateProperty: Joi.object({
        title: Joi.string().min(10).max(200),
        propertyFor: Joi.string().valid('sale', 'rent', 'pg'),
        propertyType: Joi.string(),
        propertyDetails: Joi.object({
            bedrooms: Joi.number().integer().min(0).max(10),
            bathrooms: Joi.number().integer().min(0).max(10),
            balconies: Joi.number().integer().min(0).max(10),
            floorNumber: Joi.number().integer().min(0),
            totalFloors: Joi.number().integer().min(1),
            propertyAge: Joi.string().max(50),
            facing: Joi.string().max(20),
            builtUpArea: Joi.number().positive(),
            carpetArea: Joi.number().positive(),
            areaUnit: Joi.string().valid('sqft', 'sqmt', 'acres', 'sqyd'),
            possessionStatus: Joi.string().valid('ready_to_move', 'under_construction', 'resale'),
            furnishingStatus: Joi.string().valid('unfurnished', 'semi_furnished', 'fully_furnished')
        }),
        location: Joi.object({
            city: Joi.string(),
            locality: Joi.string(),
            project: Joi.string().allow('', null),
            address: Joi.string(),
            landmark: Joi.string().allow('', null),
            latitude: Joi.number().min(-90).max(90),
            longitude: Joi.number().min(-180).max(180)
        }),
        pricing: Joi.object({
            expectedPrice: Joi.number().positive(),
            pricePerSqft: Joi.number().positive(),
            negotiable: Joi.boolean(),
            includePriceBreakup: Joi.boolean(),
            maintenanceCharge: Joi.number().min(0),
            bookingAmount: Joi.number().min(0)
        }),
        amenities: Joi.object({
            society: Joi.array().items(Joi.string()),
            property: Joi.array().items(Joi.string()),
            nearbyFacilities: Joi.object({
                schools: Joi.array().items(Joi.string()),
                hospitals: Joi.array().items(Joi.string()),
                markets: Joi.array().items(Joi.string())
            })
        }),
        description: Joi.string().max(2000),
        availability: Joi.string().valid('immediate', 'within_15_days', 'within_30_days', 'specific_date')
    }),

    // Search validation
    searchProperties: Joi.object({
        propertyFor: Joi.string().valid('sale', 'rent', 'pg'),
        propertyType: Joi.string(),
        city: Joi.string(),
        locality: Joi.string(),
        bedrooms: Joi.string().valid('1', '2', '3', '4', '5+'),
        budgetMin: Joi.number().positive(),
        budgetMax: Joi.number().positive(),
        areaMin: Joi.number().positive(),
        areaMax: Joi.number().positive(),
        amenities: Joi.string(),
        postedBy: Joi.string().valid('owner', 'broker', 'builder'),
        furnished: Joi.string().valid('full', 'semi', 'none'),
        verified: Joi.boolean(),
        sortBy: Joi.string().valid('price_low_high', 'price_high_low', 'newest', 'popular'),
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20)
    }),

    // Inquiry validation
    createInquiry: Joi.object({
        propertyId: Joi.number().integer().positive().required(),
        message: Joi.string().max(1000),
        contactTime: Joi.string().valid('morning', 'afternoon', 'evening', 'anytime').default('anytime'),
        isLoanRequired: Joi.boolean().default(false)
    }),

    scheduleVisit: Joi.object({
        preferredDate: Joi.date().iso().min('now').required(),
        preferredTime: Joi.string().valid('morning', 'afternoon', 'evening').required(),
        message: Joi.string().max(1000)
    }),

    // Project validation
    createProject: Joi.object({
        name: Joi.string().min(5).max(200).required(),
        description: Joi.string().max(2000),
        propertyType: Joi.string().required(),
        location: Joi.object({
            address: Joi.string().required(),
            locality: Joi.string().required(),
            city: Joi.string().required(),
            latitude: Joi.number().min(-90).max(90),
            longitude: Joi.number().min(-180).max(180)
        }).required(),
        amenities: Joi.object({
            society: Joi.array().items(Joi.string()),
            property: Joi.array().items(Joi.string()),
            nearby: Joi.array().items(Joi.string())
        }),
        units: Joi.array().items(Joi.object({
            type: Joi.string().required(),
            area: Joi.string().required(),
            price: Joi.string().required(),
            available: Joi.number().integer().min(0).default(1)
        })).required(),
        possessionDate: Joi.date().iso(),
        status: Joi.string().valid('planning', 'launched', 'under_construction', 'ready_to_move', 'completed')
    }),

    // Broker validation
    registerBroker: Joi.object({
        firmName: Joi.string().min(2).max(100).required(),
        reraNumber: Joi.string().pattern(/^[A-Z]\d{11}$/).required(),
        experience: Joi.number().integer().min(0).max(50).required(),
        specialization: Joi.array().items(Joi.string().valid('residential', 'commercial', 'industrial', 'agricultural')).min(1).required(),
        operatingAreas: Joi.array().items(Joi.string()).min(1).required(),
        description: Joi.string().max(1000)
    }),

    // Review validation
    createReview: Joi.object({
        propertyId: Joi.number().integer().positive(),
        projectId: Joi.number().integer().positive(),
        brokerId: Joi.number().integer().positive(),
        rating: Joi.number().integer().min(1).max(5).required(),
        review: Joi.string().max(1000).required(),
        livingStatus: Joi.string().valid('currently_living', 'previously_lived', 'visited').default('visited'),
        aspects: Joi.object({
            location: Joi.number().integer().min(1).max(5),
            amenities: Joi.number().integer().min(1).max(5),
            connectivity: Joi.number().integer().min(1).max(5),
            maintenance: Joi.number().integer().min(1).max(5)
        })
    }).or('propertyId', 'projectId', 'brokerId'),

    // Alert validation
    createAlert: Joi.object({
        name: Joi.string().min(3).max(100).required(),
        filters: Joi.object({
            propertyFor: Joi.string().valid('sale', 'rent', 'pg'),
            propertyType: Joi.string(),
            city: Joi.string(),
            localities: Joi.array().items(Joi.string()),
            bedrooms: Joi.array().items(Joi.string()),
            budgetMin: Joi.number().positive(),
            budgetMax: Joi.number().positive()
        }).required(),
        frequency: Joi.string().valid('instant', 'daily', 'weekly').default('daily')
    }),

    // Price trend validation
    getPriceTrends: Joi.object({
        city: Joi.string().required(),
        locality: Joi.string(),
        propertyType: Joi.string(),
        period: Joi.string().valid('6months', '1year', '2years', '5years').default('1year')
    }),

    // Home loan calculator validation
    calculateLoan: Joi.object({
        loanAmount: Joi.number().positive().required(),
        interestRate: Joi.number().positive().max(20).required(),
        tenure: Joi.number().integer().min(1).max(30).required()
    }),

    // Admin validation schemas
    createCity: Joi.object({
        name: Joi.string().min(2).max(50).required(),
        state: Joi.string().min(2).max(50).required(),
        isActive: Joi.boolean().default(true)
    }),

    updateCity: Joi.object({
        name: Joi.string().min(2).max(50),
        state: Joi.string().min(2).max(50),
        isActive: Joi.boolean()
    }),

    createLocality: Joi.object({
        name: Joi.string().min(2).max(100).required(),
        cityId: Joi.number().integer().positive().required(),
        isActive: Joi.boolean().default(true)
    }),

    updateLocality: Joi.object({
        name: Joi.string().min(2).max(100),
        cityId: Joi.number().integer().positive(),
        isActive: Joi.boolean()
    }),

    createPropertyType: Joi.object({
        name: Joi.string().min(2).max(50).required(),
        category: Joi.string().valid('residential', 'commercial', 'industrial', 'agricultural').required(),
        isActive: Joi.boolean().default(true)
    }),

    updatePropertyType: Joi.object({
        name: Joi.string().min(2).max(50),
        category: Joi.string().valid('residential', 'commercial', 'industrial', 'agricultural'),
        isActive: Joi.boolean()
    }),

    createAmenity: Joi.object({
        name: Joi.string().min(2).max(100).required(),
        category: Joi.string().valid('society', 'property', 'nearby').required(),
        isActive: Joi.boolean().default(true)
    }),

    updateAmenity: Joi.object({
        name: Joi.string().min(2).max(100),
        category: Joi.string().valid('society', 'property', 'nearby'),
        isActive: Joi.boolean()
    }),

    updateSystemSettings: Joi.object({
        siteName: Joi.string().min(2).max(100),
        siteDescription: Joi.string().max(500),
        contactEmail: Joi.string().email(),
        contactPhone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/),
        maxFileSize: Joi.number().positive(),
        allowedImageTypes: Joi.string(),
        allowedDocumentTypes: Joi.string(),
        maintenanceMode: Joi.boolean()
    }),

    comparePrices: Joi.object({
        localities: Joi.array().items(Joi.string()).min(2).max(5).required(),
        propertyType: Joi.string(),
        bedrooms: Joi.string().valid('1', '2', '3', '4', '5+')
    }),

    // Review validation schemas
    addPropertyReview: Joi.object({
        rating: Joi.number().integer().min(1).max(5).required(),
        review: Joi.string().max(1000).required(),
        livingStatus: Joi.string().valid('currently_living', 'previously_lived', 'visited').default('visited'),
        aspects: Joi.object({
            location: Joi.number().integer().min(1).max(5),
            amenities: Joi.number().integer().min(1).max(5),
            connectivity: Joi.number().integer().min(1).max(5),
            maintenance: Joi.number().integer().min(1).max(5)
        })
    }),

    addBrokerReview: Joi.object({
        rating: Joi.number().integer().min(1).max(5).required(),
        review: Joi.string().max(1000).required(),
        experience: Joi.string().valid('excellent', 'good', 'average', 'poor').default('good')
    }),

    updateReview: Joi.object({
        rating: Joi.number().integer().min(1).max(5),
        review: Joi.string().max(1000)
    }),

    reportReview: Joi.object({
        reason: Joi.string().valid('inappropriate', 'spam', 'fake', 'other').required(),
        description: Joi.string().max(500)
    })
};

// Validation middleware
const validate = (schemaName) => {
    return (req, res, next) => {
        const schema = schemas[schemaName];
        if (!schema) {
            return res.status(500).json({
                success: false,
                message: 'Validation schema not found.',
                error: 'SCHEMA_NOT_FOUND'
            });
        }

        const { error, value } = schema.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            const errorDetails = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message,
                type: detail.type
            }));

            return res.status(400).json({
                success: false,
                message: 'Validation failed.',
                error: 'VALIDATION_ERROR',
                details: errorDetails
            });
        }

        // Replace request body with validated data
        req.body = value;
        next();
    };
};

// Query validation middleware
const validateQuery = (schemaName) => {
    return (req, res, next) => {
        const schema = schemas[schemaName];
        if (!schema) {
            return res.status(500).json({
                success: false,
                message: 'Validation schema not found.',
                error: 'SCHEMA_NOT_FOUND'
            });
        }

        const { error, value } = schema.validate(req.query, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            const errorDetails = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message,
                type: detail.type
            }));

            return res.status(400).json({
                success: false,
                message: 'Query validation failed.',
                error: 'VALIDATION_ERROR',
                details: errorDetails
            });
        }

        // Replace request query with validated data
        req.query = value;
        next();
    };
};

module.exports = {
    validate,
    validateQuery,
    schemas
}; 