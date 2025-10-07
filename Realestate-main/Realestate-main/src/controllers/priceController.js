const database = require('../config/database');
const { formatPrice, formatDate } = require('../utils/helpers');
const { NotFoundError } = require('../middleware/errorHandler');

// Get price trends (general)
const getPriceTrends = async (req, res, next) => {
    try {
        const { city, propertyType, period = '6months' } = req.query;

        let whereClause = 'WHERE 1=1';
        const params = [];

        if (city) {
            whereClause += ' AND c.name = ?';
            params.push(city);
        }

        if (propertyType) {
            whereClause += ' AND pt_type.name = ?';
            params.push(propertyType);
        }

        // Convert period to months
        let months = 6;
        switch (period) {
            case '3months':
                months = 3;
                break;
            case '6months':
                months = 6;
                break;
            case '1year':
                months = 12;
                break;
            case '2years':
                months = 24;
                break;
        }

        const trends = await database.all(
            `SELECT 
                DATE(pt.date) as date,
                AVG(pt.avg_price_per_sqft) as avg_price_per_sqft,
                AVG(pt.min_price_per_sqft) as min_price_per_sqft,
                AVG(pt.max_price_per_sqft) as max_price_per_sqft,
                COUNT(pt.id) as properties_count
             FROM price_trends pt
             JOIN localities l ON pt.locality_id = l.id
             JOIN cities c ON l.city_id = c.id
             LEFT JOIN property_types pt_type ON pt.property_type_id = pt_type.id
             ${whereClause}
             AND pt.date >= DATE('now', '-${months} months')
             GROUP BY DATE(pt.date)
             ORDER BY pt.date DESC`,
            params
        );

        res.status(200).json({
            success: true,
            data: {
                city: city || 'all',
                propertyType: propertyType || 'all',
                period,
                trends: trends.map(trend => ({
                    date: trend.date,
                    avgPricePerSqft: trend.avg_price_per_sqft,
                    avgPriceDisplay: formatPrice(trend.avg_price_per_sqft),
                    minPricePerSqft: trend.min_price_per_sqft,
                    maxPricePerSqft: trend.max_price_per_sqft,
                    propertiesCount: trend.properties_count
                }))
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get price trends history
const getPriceTrendsHistory = async (req, res, next) => {
    try {
        const { city, locality, propertyType, months = 12 } = req.query;

        let whereClause = 'WHERE 1=1';
        const params = [];

        if (city) {
            whereClause += ' AND c.name = ?';
            params.push(city);
        }

        if (locality) {
            whereClause += ' AND l.name = ?';
            params.push(locality);
        }

        if (propertyType) {
            whereClause += ' AND pt_type.name = ?';
            params.push(propertyType);
        }

        const trends = await database.all(
            `SELECT 
                DATE(pt.date) as date,
                AVG(pt.avg_price_per_sqft) as avg_price_per_sqft,
                AVG(pt.min_price_per_sqft) as min_price_per_sqft,
                AVG(pt.max_price_per_sqft) as max_price_per_sqft,
                COUNT(pt.id) as properties_count
             FROM price_trends pt
             JOIN localities l ON pt.locality_id = l.id
             JOIN cities c ON l.city_id = c.id
             LEFT JOIN property_types pt_type ON pt.property_type_id = pt_type.id
             ${whereClause}
             AND pt.date >= DATE('now', '-${months} months')
             GROUP BY DATE(pt.date)
             ORDER BY pt.date DESC`,
            params
        );

        res.status(200).json({
            success: true,
            data: {
                city: city || 'all',
                locality: locality || 'all',
                propertyType: propertyType || 'all',
                months,
                trends: trends.map(trend => ({
                    date: trend.date,
                    avgPricePerSqft: trend.avg_price_per_sqft,
                    avgPriceDisplay: formatPrice(trend.avg_price_per_sqft),
                    minPricePerSqft: trend.min_price_per_sqft,
                    maxPricePerSqft: trend.max_price_per_sqft,
                    propertiesCount: trend.properties_count
                }))
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get price trends for a city
const getCityPriceTrends = async (req, res, next) => {
    try {
        const { city } = req.params;
        const { propertyType, months = 12 } = req.query;

        let whereClause = 'WHERE c.name = ?';
        const params = [city];

        if (propertyType) {
            whereClause += ' AND pt.name = ?';
            params.push(propertyType);
        }

        const trends = await database.all(
            `SELECT 
                DATE(pt.date) as date,
                AVG(pt.avg_price_per_sqft) as avg_price_per_sqft,
                AVG(pt.min_price_per_sqft) as min_price_per_sqft,
                AVG(pt.max_price_per_sqft) as max_price_per_sqft,
                COUNT(pt.id) as properties_count
             FROM price_trends pt
             JOIN localities l ON pt.locality_id = l.id
             JOIN cities c ON l.city_id = c.id
             LEFT JOIN property_types pt_type ON pt.property_type_id = pt_type.id
             ${whereClause}
             AND pt.date >= DATE('now', '-${months} months')
             GROUP BY DATE(pt.date)
             ORDER BY pt.date DESC`,
            params
        );

        res.status(200).json({
            success: true,
            data: {
                city,
                propertyType: propertyType || 'all',
                trends: trends.map(trend => ({
                    date: trend.date,
                    avgPricePerSqft: trend.avg_price_per_sqft,
                    avgPriceDisplay: formatPrice(trend.avg_price_per_sqft),
                    minPricePerSqft: trend.min_price_per_sqft,
                    maxPricePerSqft: trend.max_price_per_sqft,
                    propertiesCount: trend.properties_count
                }))
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get price trends for a locality
const getLocalityPriceTrends = async (req, res, next) => {
    try {
        const { locality } = req.params;
        const { months = 12 } = req.query;

        const trends = await database.all(
            `SELECT 
                DATE(pt.date) as date,
                AVG(pt.avg_price_per_sqft) as avg_price_per_sqft,
                AVG(pt.min_price_per_sqft) as min_price_per_sqft,
                AVG(pt.max_price_per_sqft) as max_price_per_sqft,
                COUNT(pt.id) as properties_count
             FROM price_trends pt
             JOIN localities l ON pt.locality_id = l.id
             WHERE l.name = ?
             AND pt.date >= DATE('now', '-${months} months')
             GROUP BY DATE(pt.date)
             ORDER BY pt.date DESC`,
            [locality]
        );

        res.status(200).json({
            success: true,
            data: {
                locality,
                trends: trends.map(trend => ({
                    date: trend.date,
                    avgPricePerSqft: trend.avg_price_per_sqft,
                    avgPriceDisplay: formatPrice(trend.avg_price_per_sqft),
                    minPricePerSqft: trend.min_price_per_sqft,
                    maxPricePerSqft: trend.max_price_per_sqft,
                    propertiesCount: trend.properties_count
                }))
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get price trends for a property type
const getPropertyTypePriceTrends = async (req, res, next) => {
    try {
        const { type } = req.params;
        const { city, months = 12 } = req.query;

        let whereClause = 'WHERE pt_type.name = ?';
        const params = [type];

        if (city) {
            whereClause += ' AND c.name = ?';
            params.push(city);
        }

        const trends = await database.all(
            `SELECT 
                DATE(pt.date) as date,
                AVG(pt.avg_price_per_sqft) as avg_price_per_sqft,
                AVG(pt.min_price_per_sqft) as min_price_per_sqft,
                AVG(pt.max_price_per_sqft) as max_price_per_sqft,
                COUNT(pt.id) as properties_count
             FROM price_trends pt
             JOIN localities l ON pt.locality_id = l.id
             JOIN cities c ON l.city_id = c.id
             JOIN property_types pt_type ON pt.property_type_id = pt_type.id
             ${whereClause}
             AND pt.date >= DATE('now', '-${months} months')
             GROUP BY DATE(pt.date)
             ORDER BY pt.date DESC`,
            params
        );

        res.status(200).json({
            success: true,
            data: {
                propertyType: type,
                city: city || 'all',
                trends: trends.map(trend => ({
                    date: trend.date,
                    avgPricePerSqft: trend.avg_price_per_sqft,
                    avgPriceDisplay: formatPrice(trend.avg_price_per_sqft),
                    minPricePerSqft: trend.min_price_per_sqft,
                    maxPricePerSqft: trend.max_price_per_sqft,
                    propertiesCount: trend.properties_count
                }))
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get market insights
const getMarketInsights = async (req, res, next) => {
    try {
        const { city } = req.query;

        let whereClause = 'WHERE p.status = "active"';
        const params = [];

        if (city) {
            whereClause += ' AND c.name = ?';
            params.push(city);
        }

        // Get market stats
        const marketStats = await database.get(
            `SELECT 
                COUNT(*) as total_properties,
                AVG(p.expected_price) as avg_price,
                MIN(p.expected_price) as min_price,
                MAX(p.expected_price) as max_price,
                AVG(p.price_per_sqft) as avg_price_per_sqft
             FROM properties p
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             ${whereClause}`,
            params
        );

        // Get property type distribution
        const propertyTypeDistribution = await database.all(
            `SELECT 
                pt.name as property_type,
                COUNT(*) as count,
                AVG(p.expected_price) as avg_price
             FROM properties p
             JOIN property_types pt ON p.property_type_id = pt.id
             LEFT JOIN localities l ON p.locality_id = l.id
             LEFT JOIN cities c ON l.city_id = c.id
             ${whereClause}
             GROUP BY pt.id, pt.name
             ORDER BY count DESC`,
            params
        );

        // Get locality insights
        const localityInsights = await database.all(
            `SELECT 
                l.name as locality,
                c.name as city,
                COUNT(*) as properties_count,
                AVG(p.expected_price) as avg_price,
                AVG(p.price_per_sqft) as avg_price_per_sqft
             FROM properties p
             JOIN localities l ON p.locality_id = l.id
             JOIN cities c ON l.city_id = c.id
             ${whereClause}
             GROUP BY l.id, l.name, c.name
             ORDER BY properties_count DESC
             LIMIT 10`,
            params
        );

        res.status(200).json({
            success: true,
            data: {
                marketStats: {
                    totalProperties: marketStats.total_properties,
                    avgPrice: marketStats.avg_price,
                    avgPriceDisplay: formatPrice(marketStats.avg_price),
                    minPrice: marketStats.min_price,
                    maxPrice: marketStats.max_price,
                    avgPricePerSqft: marketStats.avg_price_per_sqft
                },
                propertyTypeDistribution: propertyTypeDistribution.map(item => ({
                    propertyType: item.property_type,
                    count: item.count,
                    avgPrice: item.avg_price,
                    avgPriceDisplay: formatPrice(item.avg_price)
                })),
                topLocalities: localityInsights.map(item => ({
                    locality: item.locality,
                    city: item.city,
                    propertiesCount: item.properties_count,
                    avgPrice: item.avg_price,
                    avgPriceDisplay: formatPrice(item.avg_price),
                    avgPricePerSqft: item.avg_price_per_sqft
                }))
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get price comparison
const comparePrices = async (req, res, next) => {
    try {
        const { localities, propertyType, bedrooms } = req.query;

        if (!localities || !Array.isArray(localities) || localities.length < 2) {
            return res.status(400).json({
                success: false,
                message: 'At least 2 localities are required for comparison',
                error: 'INVALID_COMPARISON_PARAMS'
            });
        }

        const comparison = [];

        for (const locality of localities) {
            let whereClause = 'WHERE l.name = ? AND p.status = "active"';
            const params = [locality];

            if (propertyType) {
                whereClause += ' AND pt.name = ?';
                params.push(propertyType);
            }

            if (bedrooms) {
                whereClause += ' AND pd.bedrooms = ?';
                params.push(bedrooms);
            }

            const stats = await database.get(
                `SELECT 
                    l.name as locality,
                    c.name as city,
                    COUNT(*) as properties_count,
                    AVG(p.expected_price) as avg_price,
                    AVG(p.price_per_sqft) as avg_price_per_sqft,
                    MIN(p.expected_price) as min_price,
                    MAX(p.expected_price) as max_price
                 FROM properties p
                 JOIN localities l ON p.locality_id = l.id
                 JOIN cities c ON l.city_id = c.id
                 LEFT JOIN property_types pt ON p.property_type_id = pt.id
                 LEFT JOIN property_details pd ON p.id = pd.property_id
                 ${whereClause}
                 GROUP BY l.id, l.name, c.name`,
                params
            );

            if (stats) {
                comparison.push({
                    locality: stats.locality,
                    city: stats.city,
                    propertiesCount: stats.properties_count,
                    avgPrice: stats.avg_price,
                    avgPriceDisplay: formatPrice(stats.avg_price),
                    avgPricePerSqft: stats.avg_price_per_sqft,
                    minPrice: stats.min_price,
                    maxPrice: stats.max_price
                });
            }
        }

        res.status(200).json({
            success: true,
            data: {
                comparison,
                filters: {
                    propertyType: propertyType || 'all',
                    bedrooms: bedrooms || 'all'
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get price history for a property
const getPropertyPriceHistory = async (req, res, next) => {
    try {
        const { id } = req.params;

        const property = await database.get(
            'SELECT * FROM properties WHERE id = ?',
            [id]
        );

        if (!property) {
            throw new NotFoundError('Property not found');
        }

        const priceHistory = await database.all(
            'SELECT * FROM price_trends WHERE property_id = ? ORDER BY date DESC',
            [id]
        );

        res.status(200).json({
            success: true,
            data: {
                property: {
                    id: property.id,
                    title: property.title,
                    expectedPrice: property.expected_price,
                    priceDisplay: formatPrice(property.expected_price)
                },
                priceHistory: priceHistory.map(record => ({
                    date: record.date,
                    avgPricePerSqft: record.avg_price_per_sqft,
                    minPricePerSqft: record.min_price_per_sqft,
                    maxPricePerSqft: record.max_price_per_sqft
                }))
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getPriceTrends,
    getPriceTrendsHistory,
    getCityPriceTrends,
    getLocalityPriceTrends,
    getPropertyTypePriceTrends,
    getMarketInsights,
    comparePrices,
    getPropertyPriceHistory
}; 