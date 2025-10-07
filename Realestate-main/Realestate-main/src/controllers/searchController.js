const database = require('../config/database');
const { calculateDistance, formatDistance, formatPrice } = require('../utils/helpers');

// Location autocomplete
const suggestLocations = async (req, res, next) => {
    try {
        const { query, type = 'all' } = req.query;

        if (!query || query.length < 2) {
            return res.status(200).json({
                success: true,
                data: { suggestions: [] }
            });
        }

        let sql = '';
        let params = [];

        switch (type) {
            case 'city':
                sql = `
                    SELECT id, name as name, 'city' as type, state, NULL as city
                    FROM cities 
                    WHERE name LIKE ? AND is_active = TRUE
                    ORDER BY name
                    LIMIT 10
                `;
                params = [`%${query}%`];
                break;

            case 'locality':
                sql = `
                    SELECT l.id, l.name, 'locality' as type, c.name as city, c.name as city
                    FROM localities l
                    JOIN cities c ON l.city_id = c.id
                    WHERE l.name LIKE ? AND l.is_active = TRUE
                    ORDER BY l.name
                    LIMIT 10
                `;
                params = [`%${query}%`];
                break;

            default:
                sql = `
                    SELECT id, name, 'city' as type, state, NULL as city
                    FROM cities 
                    WHERE name LIKE ? AND is_active = TRUE
                    UNION ALL
                    SELECT l.id, l.name, 'locality' as type, c.name as city, c.name as city
                    FROM localities l
                    JOIN cities c ON l.city_id = c.id
                    WHERE l.name LIKE ? AND l.is_active = TRUE
                    ORDER BY name
                    LIMIT 10
                `;
                params = [`%${query}%`, `%${query}%`];
        }

        const suggestions = await database.all(sql, params);

        const formattedSuggestions = suggestions.map(suggestion => ({
            id: suggestion.id,
            name: suggestion.name,
            type: suggestion.type,
            city: suggestion.city,
            state: suggestion.state,
            displayName: suggestion.type === 'city' 
                ? `${suggestion.name}, ${suggestion.state}`
                : `${suggestion.name}, ${suggestion.city}`
        }));

        res.status(200).json({
            success: true,
            data: {
                suggestions: formattedSuggestions
            }
        });

    } catch (error) {
        next(error);
    }
};

// Map search
const mapSearch = async (req, res, next) => {
    try {
        const { bounds, filters } = req.body;

        if (!bounds || !bounds.northEast || !bounds.southWest) {
            throw new Error('Invalid map bounds');
        }

        const { northEast, southWest } = bounds;

        // Build query for properties within bounds
        let sql = `
            SELECT 
                p.id, p.title, p.property_for, p.bedrooms, p.bathrooms, p.built_up_area,
                p.expected_price, p.price_per_sqft, p.is_verified, p.is_featured,
                p.latitude, p.longitude,
                pt.name as property_type,
                l.name as locality, c.name as city,
                pm.file_path as primary_image
            FROM properties p
            LEFT JOIN property_types pt ON p.property_type_id = pt.id
            LEFT JOIN localities l ON p.locality_id = l.id
            LEFT JOIN cities c ON l.city_id = c.id
            LEFT JOIN property_media pm ON p.id = pm.property_id AND pm.is_primary = TRUE
            WHERE p.status = 'active'
            AND p.latitude BETWEEN ? AND ?
            AND p.longitude BETWEEN ? AND ?
        `;

        const params = [
            southWest.lat, northEast.lat,
            southWest.lng, northEast.lng
        ];

        // Add filters
        if (filters) {
            if (filters.propertyFor) {
                sql += ' AND p.property_for = ?';
                params.push(filters.propertyFor);
            }

            if (filters.propertyType) {
                sql += ' AND pt.name = ?';
                params.push(filters.propertyType);
            }

            if (filters.budgetMax) {
                sql += ' AND p.expected_price <= ?';
                params.push(filters.budgetMax);
            }

            if (filters.bedrooms) {
                if (filters.bedrooms === '5+') {
                    sql += ' AND p.bedrooms >= 5';
                } else {
                    sql += ' AND p.bedrooms = ?';
                    params.push(parseInt(filters.bedrooms));
                }
            }
        }

        sql += ' ORDER BY p.created_at DESC LIMIT 100';

        const properties = await database.all(sql, params);

        const formattedProperties = properties.map(property => ({
            id: property.id,
            title: property.title,
            propertyType: property.property_type,
            bedrooms: property.bedrooms,
            bathrooms: property.bathrooms,
            price: property.expected_price,
            priceDisplay: formatPrice(property.expected_price),
            location: {
                locality: property.locality,
                city: property.city,
                coordinates: {
                    latitude: property.latitude,
                    longitude: property.longitude
                }
            },
            image: property.primary_image ? `/uploads/${property.primary_image}` : null,
            isVerified: property.is_verified,
            isFeatured: property.is_featured
        }));

        res.status(200).json({
            success: true,
            data: {
                properties: formattedProperties,
                bounds: {
                    northEast,
                    southWest
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

// Advanced search
const advancedSearch = async (req, res, next) => {
    try {
        // This is similar to searchProperties but with more advanced filters
        // Implementation would be similar to propertyController.searchProperties
        res.status(200).json({
            success: true,
            message: 'Advanced search (stub)',
            data: { properties: [] }
        });

    } catch (error) {
        next(error);
    }
};

// Get search filters
const getSearchFilters = async (req, res, next) => {
    try {
        const { city } = req.query;

        // Get property types
        const propertyTypes = await database.all(
            'SELECT name, category FROM property_types WHERE is_active = TRUE ORDER BY name'
        );

        // Get cities
        const cities = await database.all(
            'SELECT name, state FROM cities WHERE is_active = TRUE ORDER BY name'
        );

        // Get localities for specific city
        let localities = [];
        if (city) {
            localities = await database.all(
                `SELECT l.name 
                 FROM localities l 
                 JOIN cities c ON l.city_id = c.id 
                 WHERE c.name = ? AND l.is_active = TRUE 
                 ORDER BY l.name`,
                [city]
            );
        }

        // Get amenities
        const amenities = await database.all(
            'SELECT name, category FROM amenities WHERE is_active = TRUE ORDER BY category, name'
        );

        const filters = {
            propertyTypes: propertyTypes.map(pt => ({
                name: pt.name,
                category: pt.category
            })),
            cities: cities.map(c => ({
                name: c.name,
                state: c.state
            })),
            localities: localities.map(l => l.name),
            amenities: {
                society: amenities.filter(a => a.category === 'society').map(a => a.name),
                property: amenities.filter(a => a.category === 'property').map(a => a.name),
                nearby: amenities.filter(a => a.category === 'nearby').map(a => a.name)
            },
            bedrooms: ['1', '2', '3', '4', '5+'],
            furnishing: ['unfurnished', 'semi_furnished', 'fully_furnished'],
            possession: ['ready_to_move', 'under_construction', 'resale'],
            sortBy: ['newest', 'price_low_high', 'price_high_low', 'popular']
        };

        res.status(200).json({
            success: true,
            data: { filters }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    suggestLocations,
    mapSearch,
    advancedSearch,
    getSearchFilters
}; 