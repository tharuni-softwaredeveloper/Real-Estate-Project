// Application constants
const APP_CONSTANTS = {
    // User types
    USER_TYPES: {
        BUYER: 'buyer',
        SELLER: 'seller',
        BROKER: 'broker',
        BUILDER: 'builder',
        ADMIN: 'admin'
    },

    // Property types
    PROPERTY_FOR: {
        SALE: 'sale',
        RENT: 'rent',
        PG: 'pg'
    },

    // Property categories
    PROPERTY_CATEGORIES: {
        RESIDENTIAL: 'residential',
        COMMERCIAL: 'commercial',
        AGRICULTURAL: 'agricultural',
        INDUSTRIAL: 'industrial'
    },

    // Property status
    PROPERTY_STATUS: {
        ACTIVE: 'active',
        INACTIVE: 'inactive',
        SOLD: 'sold',
        RENTED: 'rented',
        UNDER_OFFER: 'under_offer'
    },

    // Possession status
    POSSESSION_STATUS: {
        READY_TO_MOVE: 'ready_to_move',
        UNDER_CONSTRUCTION: 'under_construction',
        RESALE: 'resale'
    },

    // Furnishing status
    FURNISHING_STATUS: {
        UNFURNISHED: 'unfurnished',
        SEMI_FURNISHED: 'semi_furnished',
        FULLY_FURNISHED: 'fully_furnished'
    },

    // Area units
    AREA_UNITS: {
        SQFT: 'sqft',
        SQMT: 'sqmt',
        ACRES: 'acres',
        SQYD: 'sqyd'
    },

    // Availability
    AVAILABILITY: {
        IMMEDIATE: 'immediate',
        WITHIN_15_DAYS: 'within_15_days',
        WITHIN_30_DAYS: 'within_30_days',
        SPECIFIC_DATE: 'specific_date'
    },

    // Inquiry status
    INQUIRY_STATUS: {
        NEW: 'new',
        CONTACTED: 'contacted',
        SITE_VISIT_SCHEDULED: 'site_visit_scheduled',
        NEGOTIATING: 'negotiating',
        CONVERTED: 'converted',
        NOT_INTERESTED: 'not_interested'
    },

    // Site visit status
    SITE_VISIT_STATUS: {
        PENDING: 'pending',
        CONFIRMED: 'confirmed',
        COMPLETED: 'completed',
        CANCELLED: 'cancelled'
    },

    // Contact time preferences
    CONTACT_TIME: {
        MORNING: 'morning',
        AFTERNOON: 'afternoon',
        EVENING: 'evening',
        ANYTIME: 'anytime'
    },

    // Project status
    PROJECT_STATUS: {
        PLANNING: 'planning',
        LAUNCHED: 'launched',
        UNDER_CONSTRUCTION: 'under_construction',
        READY_TO_MOVE: 'ready_to_move',
        COMPLETED: 'completed'
    },

    // Amenity categories
    AMENITY_CATEGORIES: {
        SOCIETY: 'society',
        PROPERTY: 'property',
        NEARBY: 'nearby'
    },

    // Landmark types
    LANDMARK_TYPES: {
        SCHOOL: 'school',
        HOSPITAL: 'hospital',
        MARKET: 'market',
        METRO: 'metro',
        BUS_STOP: 'bus_stop',
        RAILWAY: 'railway',
        AIRPORT: 'airport',
        MALL: 'mall',
        PARK: 'park',
        OTHER: 'other'
    },

    // Media types
    MEDIA_TYPES: {
        IMAGE: 'image',
        VIDEO: 'video',
        FLOOR_PLAN: 'floor_plan',
        BROCHURE: 'brochure',
        VIRTUAL_TOUR: 'virtual_tour'
    },

    // Review living status
    LIVING_STATUS: {
        CURRENTLY_LIVING: 'currently_living',
        PREVIOUSLY_LIVED: 'previously_lived',
        VISITED: 'visited'
    },

    // Notification types
    NOTIFICATION_TYPES: {
        INQUIRY: 'inquiry',
        SITE_VISIT: 'site_visit',
        PROPERTY_MATCH: 'property_match',
        PRICE_ALERT: 'price_alert',
        SYSTEM: 'system'
    },

    // Alert frequency
    ALERT_FREQUENCY: {
        INSTANT: 'instant',
        DAILY: 'daily',
        WEEKLY: 'weekly'
    },

    // Subscription types
    SUBSCRIPTION_TYPES: {
        LISTING: 'listing',
        FEATURED: 'featured',
        PREMIUM: 'premium'
    },

    // Payment status
    PAYMENT_STATUS: {
        PENDING: 'pending',
        COMPLETED: 'completed',
        FAILED: 'failed'
    },

    // Sort options
    SORT_OPTIONS: {
        PRICE_LOW_HIGH: 'price_low_high',
        PRICE_HIGH_LOW: 'price_high_low',
        NEWEST: 'newest',
        POPULAR: 'popular'
    },

    // Price trend periods
    PRICE_TREND_PERIODS: {
        SIX_MONTHS: '6months',
        ONE_YEAR: '1year',
        TWO_YEARS: '2years',
        FIVE_YEARS: '5years'
    }
};

// Pagination defaults
const PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100
};

// File upload limits
const UPLOAD_LIMITS = {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    MAX_IMAGE_FILES: 10,
    MAX_DOCUMENT_FILES: 5,
    ALLOWED_IMAGE_TYPES: ['jpg', 'jpeg', 'png', 'webp'],
    ALLOWED_DOCUMENT_TYPES: ['pdf', 'doc', 'docx']
};

// Validation rules
const VALIDATION_RULES = {
    PASSWORD_MIN_LENGTH: 6,
    PASSWORD_MAX_LENGTH: 50,
    NAME_MIN_LENGTH: 2,
    NAME_MAX_LENGTH: 100,
    EMAIL_MAX_LENGTH: 100,
    MOBILE_MAX_LENGTH: 15,
    TITLE_MIN_LENGTH: 10,
    TITLE_MAX_LENGTH: 200,
    DESCRIPTION_MAX_LENGTH: 2000,
    MESSAGE_MAX_LENGTH: 1000,
    ADDRESS_MAX_LENGTH: 500,
    LANDMARK_MAX_LENGTH: 100,
    FIRM_NAME_MAX_LENGTH: 100,
    RERA_NUMBER_LENGTH: 12,
    EXPERIENCE_MAX_YEARS: 50
};

// Price formatting
const PRICE_FORMATTING = {
    CRORE_THRESHOLD: 10000000,
    LAKH_THRESHOLD: 100000,
    CURRENCY_SYMBOL: '₹',
    DECIMAL_PLACES: 1
};

// Distance calculations
const DISTANCE = {
    EARTH_RADIUS_KM: 6371,
    NEARBY_THRESHOLD_KM: 5
};

// Cache settings
const CACHE = {
    DEFAULT_TTL: 3600, // 1 hour
    SEARCH_TTL: 1800,  // 30 minutes
    PRICE_TREND_TTL: 86400, // 24 hours
    LOCATION_TTL: 604800 // 1 week
};

// Rate limiting
const RATE_LIMITS = {
    DEFAULT_WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    DEFAULT_MAX_REQUESTS: 100,
    AUTH_WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    AUTH_MAX_REQUESTS: 5,
    UPLOAD_WINDOW_MS: 60 * 60 * 1000, // 1 hour
    UPLOAD_MAX_REQUESTS: 10
};

// JWT settings
const JWT = {
    DEFAULT_EXPIRES_IN: '7d',
    REFRESH_EXPIRES_IN: '30d'
};

// OTP settings
const OTP = {
    LENGTH: 6,
    EXPIRY_MINUTES: 10
};

// Database settings
const DATABASE = {
    MAX_CONNECTIONS: 10,
    CONNECTION_TIMEOUT: 30000,
    QUERY_TIMEOUT: 10000
};

// Error messages
const ERROR_MESSAGES = {
    // Authentication
    INVALID_CREDENTIALS: 'Invalid email or password',
    USER_NOT_FOUND: 'User not found',
    ACCOUNT_DEACTIVATED: 'Account is deactivated',
    VERIFICATION_REQUIRED: 'Account verification required',
    TOKEN_EXPIRED: 'Token expired',
    INVALID_TOKEN: 'Invalid token',
    TOKEN_MISSING: 'Access token required',

    // Authorization
    INSUFFICIENT_PERMISSIONS: 'Insufficient permissions',
    ACCESS_DENIED: 'Access denied',

    // Validation
    VALIDATION_FAILED: 'Validation failed',
    REQUIRED_FIELD: 'This field is required',
    INVALID_EMAIL: 'Invalid email format',
    INVALID_PHONE: 'Invalid phone number',
    INVALID_RERA: 'Invalid RERA number',
    PASSWORD_TOO_SHORT: 'Password must be at least 6 characters',
    PASSWORD_TOO_LONG: 'Password must not exceed 50 characters',

    // Property
    PROPERTY_NOT_FOUND: 'Property not found',
    PROPERTY_ALREADY_EXISTS: 'Property already exists',
    INVALID_PROPERTY_TYPE: 'Invalid property type',
    INVALID_PROPERTY_STATUS: 'Invalid property status',

    // File upload
    FILE_TOO_LARGE: 'File too large',
    TOO_MANY_FILES: 'Too many files',
    INVALID_FILE_TYPE: 'Invalid file type',
    UPLOAD_FAILED: 'File upload failed',

    // Database
    DATABASE_ERROR: 'Database error occurred',
    CONSTRAINT_VIOLATION: 'Database constraint violation',

    // General
    NOT_FOUND: 'Resource not found',
    DUPLICATE_ENTRY: 'Duplicate entry',
    RATE_LIMIT_EXCEEDED: 'Too many requests',
    INTERNAL_ERROR: 'Internal server error',
    SERVICE_UNAVAILABLE: 'Service temporarily unavailable'
};

// Success messages
const SUCCESS_MESSAGES = {
    // Authentication
    REGISTRATION_SUCCESS: 'Registration successful',
    LOGIN_SUCCESS: 'Login successful',
    LOGOUT_SUCCESS: 'Logout successful',
    OTP_SENT: 'OTP sent successfully',
    OTP_VERIFIED: 'OTP verified successfully',
    PASSWORD_CHANGED: 'Password changed successfully',

    // Property
    PROPERTY_CREATED: 'Property created successfully',
    PROPERTY_UPDATED: 'Property updated successfully',
    PROPERTY_DELETED: 'Property deleted successfully',
    PROPERTY_VERIFIED: 'Property verified successfully',

    // Inquiry
    INQUIRY_SENT: 'Inquiry sent successfully',
    INQUIRY_UPDATED: 'Inquiry updated successfully',
    SITE_VISIT_SCHEDULED: 'Site visit scheduled successfully',

    // Favorites
    ADDED_TO_FAVORITES: 'Added to favorites',
    REMOVED_FROM_FAVORITES: 'Removed from favorites',

    // Reviews
    REVIEW_POSTED: 'Review posted successfully',
    REVIEW_UPDATED: 'Review updated successfully',

    // Alerts
    ALERT_CREATED: 'Alert created successfully',
    ALERT_UPDATED: 'Alert updated successfully',
    ALERT_DELETED: 'Alert deleted successfully'
};

module.exports = {
    APP_CONSTANTS,
    PAGINATION,
    UPLOAD_LIMITS,
    VALIDATION_RULES,
    PRICE_FORMATTING,
    DISTANCE,
    CACHE,
    RATE_LIMITS,
    JWT,
    OTP,
    DATABASE,
    ERROR_MESSAGES,
    SUCCESS_MESSAGES
}; 