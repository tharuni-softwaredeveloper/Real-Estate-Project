const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const moment = require('moment');

// Password hashing
const hashPassword = async (password) => {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
};

// Password comparison
const comparePassword = async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
};

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

// Generate OTP
const generateOTP = (length = 6) => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Generate random string
const generateRandomString = (length = 32) => {
    return crypto.randomBytes(length).toString('hex');
};

// Format price in Indian currency
const formatPrice = (price) => {
    if (price >= 10000000) {
        return `₹${(price / 10000000).toFixed(1)} Cr`;
    } else if (price >= 100000) {
        return `₹${(price / 100000).toFixed(1)} L`;
    } else {
        return `₹${price.toLocaleString('en-IN')}`;
    }
};

// Format price per sqft
const formatPricePerSqft = (price) => {
    return `₹${price.toLocaleString('en-IN')}/sqft`;
};

// Calculate price per sqft
const calculatePricePerSqft = (totalPrice, area) => {
    if (!area || area <= 0) return 0;
    return Math.round(totalPrice / area);
};

// Calculate EMI
const calculateEMI = (principal, rate, time) => {
    const monthlyRate = rate / (12 * 100);
    const numberOfPayments = time * 12;
    
    if (monthlyRate === 0) return principal / numberOfPayments;
    
    const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments) / 
                (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
    
    return Math.round(emi);
};

// Calculate total interest
const calculateTotalInterest = (principal, emi, time) => {
    const totalAmount = emi * time * 12;
    return Math.round(totalAmount - principal);
};

// Sanitize phone number
const sanitizePhone = (phone) => {
    return phone.replace(/[^0-9+]/g, '');
};

// Mask phone number for display
const maskPhone = (phone) => {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 10) return phone;
    
    const last4 = cleaned.slice(-4);
    const first3 = cleaned.slice(0, 3);
    return `${first3}****${last4}`;
};

// Validate email
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Validate phone number
const isValidPhone = (phone) => {
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    return phoneRegex.test(phone);
};

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance;
};

// Format distance
const formatDistance = (distance) => {
    if (distance < 1) {
        return `${Math.round(distance * 1000)}m`;
    } else {
        return `${distance.toFixed(1)}km`;
    }
};

// Generate pagination info
const generatePagination = (page, limit, total) => {
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;
    
    return {
        currentPage: page,
        totalPages,
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage,
        hasPrevPage,
        nextPage: hasNextPage ? page + 1 : null,
        prevPage: hasPrevPage ? page - 1 : null
    };
};

// Build search query
const buildSearchQuery = (filters) => {
    const conditions = [];
    const params = [];
    
    if (filters.propertyFor) {
        conditions.push('p.property_for = ?');
        params.push(filters.propertyFor);
    }
    
    if (filters.propertyType) {
        conditions.push('pt.name = ?');
        params.push(filters.propertyType);
    }
    
    if (filters.city) {
        conditions.push('c.name = ?');
        params.push(filters.city);
    }
    
    if (filters.locality) {
        conditions.push('l.name = ?');
        params.push(filters.locality);
    }
    
    if (filters.bedrooms) {
        if (filters.bedrooms === '5+') {
            conditions.push('p.bedrooms >= 5');
        } else {
            conditions.push('p.bedrooms = ?');
            params.push(parseInt(filters.bedrooms));
        }
    }
    
    if (filters.budgetMin) {
        conditions.push('p.expected_price >= ?');
        params.push(filters.budgetMin);
    }
    
    if (filters.budgetMax) {
        conditions.push('p.expected_price <= ?');
        params.push(filters.budgetMax);
    }
    
    if (filters.areaMin) {
        conditions.push('p.built_up_area >= ?');
        params.push(filters.areaMin);
    }
    
    if (filters.areaMax) {
        conditions.push('p.built_up_area <= ?');
        params.push(filters.areaMax);
    }
    
    if (filters.postedBy) {
        conditions.push('u.user_type = ?');
        params.push(filters.postedBy === 'owner' ? 'seller' : filters.postedBy);
    }
    
    if (filters.verified !== undefined) {
        conditions.push('p.is_verified = ?');
        params.push(filters.verified);
    }
    
    // Always show only active properties
    conditions.push('p.status = "active"');
    
    return {
        whereClause: conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '',
        params
    };
};

// Build sort query
const buildSortQuery = (sortBy) => {
    switch (sortBy) {
        case 'price_low_high':
            return 'ORDER BY p.expected_price ASC';
        case 'price_high_low':
            return 'ORDER BY p.expected_price DESC';
        case 'newest':
            return 'ORDER BY p.created_at DESC';
        case 'popular':
            return 'ORDER BY p.views_count DESC, p.inquiries_count DESC';
        default:
            return 'ORDER BY p.created_at DESC';
    }
};

// Generate property title
const generatePropertyTitle = (property) => {
    const parts = [];
    
    if (property.bedrooms) {
        parts.push(`${property.bedrooms} BHK`);
    }
    
    if (property.propertyType) {
        parts.push(property.propertyType);
    }
    
    if (property.locality) {
        parts.push(`in ${property.locality}`);
    }
    
    if (property.city) {
        parts.push(property.city);
    }
    
    return parts.join(' ');
};

// Truncate text
const truncateText = (text, maxLength = 100) => {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
};

// Generate slug
const generateSlug = (text) => {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9 -]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim('-');
};

// Check if date is today
const isToday = (date) => {
    return moment(date).isSame(moment(), 'day');
};

// Check if date is this week
const isThisWeek = (date) => {
    return moment(date).isSame(moment(), 'week');
};

// Check if date is this month
const isThisMonth = (date) => {
    return moment(date).isSame(moment(), 'month');
};

// Format date
const formatDate = (date, format = 'DD MMM YYYY') => {
    return moment(date).format(format);
};

// Format relative time
const formatRelativeTime = (date) => {
    return moment(date).fromNow();
};

// Validate RERA number
const validateReraNumber = (reraNumber) => {
    const reraRegex = /^[A-Z]\d{11}$/;
    return reraRegex.test(reraNumber);
};

// Generate unique ID
const generateUniqueId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Deep clone object
const deepClone = (obj) => {
    return JSON.parse(JSON.stringify(obj));
};

// Remove null/undefined values from object
const removeNullValues = (obj) => {
    const cleaned = {};
    Object.keys(obj).forEach(key => {
        if (obj[key] !== null && obj[key] !== undefined) {
            cleaned[key] = obj[key];
        }
    });
    return cleaned;
};

module.exports = {
    hashPassword,
    comparePassword,
    generateToken,
    generateOTP,
    generateRandomString,
    formatPrice,
    formatPricePerSqft,
    calculatePricePerSqft,
    calculateEMI,
    calculateTotalInterest,
    sanitizePhone,
    maskPhone,
    isValidEmail,
    isValidPhone,
    calculateDistance,
    formatDistance,
    generatePagination,
    buildSearchQuery,
    buildSortQuery,
    generatePropertyTitle,
    truncateText,
    generateSlug,
    isToday,
    isThisWeek,
    isThisMonth,
    formatDate,
    formatRelativeTime,
    validateReraNumber,
    generateUniqueId,
    deepClone,
    removeNullValues
}; 