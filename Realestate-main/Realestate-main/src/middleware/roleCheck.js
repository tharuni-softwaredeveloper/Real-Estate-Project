const roleCheck = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required.',
                error: 'AUTHENTICATION_REQUIRED'
            });
        }

        if (!allowedRoles.includes(req.user.user_type)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Insufficient permissions.',
                error: 'INSUFFICIENT_PERMISSIONS',
                requiredRoles: allowedRoles,
                userRole: req.user.user_type
            });
        }

        next();
    };
};

// Specific role checkers
const requireBuyer = roleCheck('buyer');
const requireSeller = roleCheck('seller');
const requireBroker = roleCheck('broker');
const requireBuilder = roleCheck('builder');
const requireAdmin = roleCheck('admin');

// Multi-role checkers
const requireSellerOrBroker = roleCheck('seller', 'broker');
const requireSellerOrBrokerOrBuilder = roleCheck('seller', 'broker', 'builder');

const requireVerified = (req, res, next) => {
    if (!req.user.is_verified) {
        return res.status(403).json({
            success: false,
            message: 'Account verification required.',
            error: 'VERIFICATION_REQUIRED'
        });
    }
    next();
};

module.exports = {
    roleCheck,
    requireBuyer,
    requireSeller,
    requireBroker,
    requireBuilder,
    requireAdmin,
    requireSellerOrBroker,
    requireSellerOrBrokerOrBuilder,
    requireVerified
}; 