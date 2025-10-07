const notFound = (req, res, next) => {
    const error = new Error(`Route ${req.originalUrl} not found`);
    error.statusCode = 404;
    error.type = 'NOT_FOUND';
    next(error);
};

module.exports = { notFound }; 