const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    // Log error
    console.error('Error:', {
        message: err.message,
        stack: err.stack,
        url: req.url,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString()
    });

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        const message = 'Resource not found';
        error = { message, statusCode: 404 };
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        const message = 'Duplicate field value entered';
        error = { message, statusCode: 400 };
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message).join(', ');
        error = { message, statusCode: 400 };
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        const message = 'Invalid token';
        error = { message, statusCode: 401 };
    }

    if (err.name === 'TokenExpiredError') {
        const message = 'Token expired';
        error = { message, statusCode: 401 };
    }

    // Multer errors
    if (err.code === 'LIMIT_FILE_SIZE') {
        const message = 'File too large';
        error = { message, statusCode: 413 };
    }

    if (err.code === 'LIMIT_FILE_COUNT') {
        const message = 'Too many files';
        error = { message, statusCode: 413 };
    }

    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        const message = 'Unexpected file field';
        error = { message, statusCode: 400 };
    }

    // Database errors
    if (err.code === 'SQLITE_CONSTRAINT') {
        const message = 'Database constraint violation';
        error = { message, statusCode: 409 };
    }

    if (err.code === 'SQLITE_BUSY') {
        const message = 'Database is busy, please try again';
        error = { message, statusCode: 503 };
    }

    // Custom error types
    if (err.type === 'VALIDATION_ERROR') {
        const message = 'Validation failed';
        error = { message, statusCode: 400, details: err.details };
    }

    if (err.type === 'AUTHENTICATION_ERROR') {
        const message = 'Authentication failed';
        error = { message, statusCode: 401 };
    }

    if (err.type === 'AUTHORIZATION_ERROR') {
        const message = 'Access denied';
        error = { message, statusCode: 403 };
    }

    if (err.type === 'NOT_FOUND') {
        const message = 'Resource not found';
        error = { message, statusCode: 404 };
    }

    if (err.type === 'DUPLICATE_ENTRY') {
        const message = 'Duplicate entry';
        error = { message, statusCode: 409 };
    }

    if (err.type === 'RATE_LIMIT_EXCEEDED') {
        const message = 'Too many requests';
        error = { message, statusCode: 429 };
    }

    // Default error
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal Server Error';

    // Error response
    const errorResponse = {
        success: false,
        message,
        error: getErrorType(statusCode),
        ...(process.env.NODE_ENV === 'development' && {
            stack: err.stack,
            details: error.details
        })
    };

    // Add additional details for specific error types
    if (error.details) {
        errorResponse.details = error.details;
    }

    res.status(statusCode).json(errorResponse);
};

// Helper function to get error type based on status code
const getErrorType = (statusCode) => {
    switch (statusCode) {
        case 400:
            return 'BAD_REQUEST';
        case 401:
            return 'UNAUTHORIZED';
        case 403:
            return 'FORBIDDEN';
        case 404:
            return 'NOT_FOUND';
        case 409:
            return 'CONFLICT';
        case 413:
            return 'PAYLOAD_TOO_LARGE';
        case 429:
            return 'TOO_MANY_REQUESTS';
        case 500:
            return 'INTERNAL_SERVER_ERROR';
        case 503:
            return 'SERVICE_UNAVAILABLE';
        default:
            return 'UNKNOWN_ERROR';
    }
};

// Custom error classes
class AppError extends Error {
    constructor(message, statusCode, type = null) {
        super(message);
        this.statusCode = statusCode;
        this.type = type;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

class ValidationError extends AppError {
    constructor(message, details = null) {
        super(message, 400, 'VALIDATION_ERROR');
        this.details = details;
    }
}

class AuthenticationError extends AppError {
    constructor(message = 'Authentication failed') {
        super(message, 401, 'AUTHENTICATION_ERROR');
    }
}

class AuthorizationError extends AppError {
    constructor(message = 'Access denied') {
        super(message, 403, 'AUTHORIZATION_ERROR');
    }
}

class NotFoundError extends AppError {
    constructor(message = 'Resource not found') {
        super(message, 404, 'NOT_FOUND');
    }
}

class DuplicateEntryError extends AppError {
    constructor(message = 'Duplicate entry') {
        super(message, 409, 'DUPLICATE_ENTRY');
    }
}

class RateLimitError extends AppError {
    constructor(message = 'Too many requests') {
        super(message, 429, 'RATE_LIMIT_EXCEEDED');
    }
}

module.exports = {
    errorHandler,
    AppError,
    ValidationError,
    AuthenticationError,
    AuthorizationError,
    NotFoundError,
    DuplicateEntryError,
    RateLimitError
}; 