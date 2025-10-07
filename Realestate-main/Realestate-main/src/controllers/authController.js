const database = require('../config/database');
const { hashPassword, comparePassword, generateToken, generateOTP, isValidEmail, isValidPhone, sanitizePhone } = require('../utils/helpers');
const { ValidationError, AuthenticationError, DuplicateEntryError } = require('../middleware/errorHandler');
const { ERROR_MESSAGES, SUCCESS_MESSAGES } = require('../utils/constants');

// Register new user
const register = async (req, res, next) => {
    let transactionStarted = false;
    console.log('REGISTER endpoint hit. Body:', req.body);
    try {
        const { name, email, password, mobile, userType, city } = req.body;

        // Validate email format
        if (!isValidEmail(email)) {
            throw new ValidationError(ERROR_MESSAGES.INVALID_EMAIL);
        }

        // Validate phone format
        if (!isValidPhone(mobile)) {
            throw new ValidationError(ERROR_MESSAGES.INVALID_PHONE);
        }

        // Sanitize phone number
        const sanitizedMobile = sanitizePhone(mobile);

        // Check if user already exists
        const existingUser = await database.get(
            'SELECT id FROM users WHERE email = ? OR mobile = ?',
            [email, sanitizedMobile]
        );

        if (existingUser) {
            throw new DuplicateEntryError('User with this email or mobile number already exists');
        }

        // Hash password
        const hashedPassword = await hashPassword(password);

        // Begin transaction
        await database.beginTransaction();
        transactionStarted = true;

        try {
            // Create user
            const userResult = await database.run(
                `INSERT INTO users (name, email, password_hash, mobile, user_type, city, is_verified, is_active) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [name, email, hashedPassword, sanitizedMobile, userType, city, false, true]
            );

            const userId = userResult.id;

            // Create user verification record
            const otp = generateOTP();
            const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

            await database.run(
                `INSERT INTO user_verifications (user_id, mobile_otp, mobile_otp_expires_at) 
                 VALUES (?, ?, ?)`,
                [userId, otp, otpExpiry]
            );

            // Commit transaction
            await database.commit();
            transactionStarted = false;

            // Generate token
            const token = generateToken(userId);

            // In production, send OTP via SMS
            console.log(`OTP for ${sanitizedMobile}: ${otp}`);

            res.status(201).json({
                success: true,
                message: SUCCESS_MESSAGES.REGISTRATION_SUCCESS,
                data: {
                    userId,
                    token,
                    user: {
                        id: userId,
                        name,
                        email,
                        userType,
                        isVerified: false
                    }
                }
            });

        } catch (error) {
            if (transactionStarted) await database.rollback();
            throw error;
        }

    } catch (error) {
        console.error('REGISTER endpoint error:', error);
        next(error);
    }
};

// Login user
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await database.get(
            'SELECT id, name, email, password_hash, user_type, is_verified, is_active FROM users WHERE email = ?',
            [email]
        );

        if (!user) {
            throw new AuthenticationError(ERROR_MESSAGES.INVALID_CREDENTIALS);
        }

        // Check if account is active
        if (!user.is_active) {
            throw new AuthenticationError(ERROR_MESSAGES.ACCOUNT_DEACTIVATED);
        }

        // Verify password
        const isPasswordValid = await comparePassword(password, user.password_hash);
        if (!isPasswordValid) {
            throw new AuthenticationError(ERROR_MESSAGES.INVALID_CREDENTIALS);
        }

        // Generate token
        const token = generateToken(user.id);

        // Update last login (optional)
        await database.run(
            'UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [user.id]
        );

        res.status(200).json({
            success: true,
            message: SUCCESS_MESSAGES.LOGIN_SUCCESS,
            data: {
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    userType: user.user_type,
                    isVerified: user.is_verified
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

// Verify OTP
const verifyOTP = async (req, res, next) => {
    let transactionStarted = false;
    try {
        const { mobile, otp } = req.body;

        // Sanitize phone number
        const sanitizedMobile = sanitizePhone(mobile);

        // Find user verification record
        const verification = await database.get(
            `SELECT uv.*, u.id as user_id, u.name, u.email, u.user_type 
             FROM user_verifications uv 
             JOIN users u ON uv.user_id = u.id 
             WHERE u.mobile = ? AND uv.mobile_otp = ?`,
            [sanitizedMobile, otp]
        );

        if (!verification) {
            throw new ValidationError('Invalid OTP or mobile number');
        }

        // Check if OTP is expired
        if (new Date() > new Date(verification.mobile_otp_expires_at)) {
            throw new ValidationError('OTP has expired');
        }

        // Begin transaction
        await database.beginTransaction();
        transactionStarted = true;

        try {
            // Mark user as verified
            await database.run(
                'UPDATE users SET is_verified = TRUE WHERE id = ?',
                [verification.user_id]
            );

            // Clear OTP
            await database.run(
                'UPDATE user_verifications SET mobile_otp = NULL, mobile_otp_expires_at = NULL WHERE user_id = ?',
                [verification.user_id]
            );

            // Commit transaction
            await database.commit();
            transactionStarted = false;

            // Generate new token
            const token = generateToken(verification.user_id);

            res.status(200).json({
                success: true,
                message: SUCCESS_MESSAGES.OTP_VERIFIED,
                data: {
                    token,
                    user: {
                        id: verification.user_id,
                        name: verification.name,
                        email: verification.email,
                        userType: verification.user_type,
                        isVerified: true
                    }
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

// Resend OTP
const resendOTP = async (req, res, next) => {
    try {
        const { mobile } = req.body;

        // Sanitize phone number
        const sanitizedMobile = sanitizePhone(mobile);

        // Find user
        const user = await database.get(
            'SELECT id FROM users WHERE mobile = ?',
            [sanitizedMobile]
        );

        if (!user) {
            throw new ValidationError('User not found with this mobile number');
        }

        // Generate new OTP
        const otp = generateOTP();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Update OTP
        await database.run(
            'UPDATE user_verifications SET mobile_otp = ?, mobile_otp_expires_at = ? WHERE user_id = ?',
            [otp, otpExpiry, user.id]
        );

        // In production, send OTP via SMS
        console.log(`New OTP for ${sanitizedMobile}: ${otp}`);

        res.status(200).json({
            success: true,
            message: SUCCESS_MESSAGES.OTP_SENT
        });

    } catch (error) {
        next(error);
    }
};

// Request OTP for existing user
const requestOTP = async (req, res, next) => {
    try {
        const { mobile } = req.body;

        // Validate phone format
        if (!isValidPhone(mobile)) {
            throw new ValidationError(ERROR_MESSAGES.INVALID_PHONE);
        }

        // Sanitize phone number
        const sanitizedMobile = sanitizePhone(mobile);

        // Find user by mobile
        const user = await database.get(
            'SELECT id, name, email FROM users WHERE mobile = ?',
            [sanitizedMobile]
        );

        if (!user) {
            throw new ValidationError('No user found with this mobile number');
        }

        // Generate new OTP
        const otp = generateOTP();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Update or create verification record
        await database.run(
            `INSERT OR REPLACE INTO user_verifications (user_id, mobile_otp, mobile_otp_expires_at) 
             VALUES (?, ?, ?)`,
            [user.id, otp, otpExpiry]
        );

        // In production, send OTP via SMS
        console.log(`OTP for ${sanitizedMobile}: ${otp}`);

        res.status(200).json({
            success: true,
            message: 'OTP sent successfully to your mobile number'
        });

    } catch (error) {
        next(error);
    }
};

// Get current user profile
const getProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const user = await database.get(
            `SELECT u.id, u.name, u.email, u.mobile, u.user_type, u.city, u.state, 
                    u.is_verified, u.is_active, u.profile_image, u.created_at,
                    uv.email_verified_at, uv.documents_verified
             FROM users u 
             LEFT JOIN user_verifications uv ON u.id = uv.user_id 
             WHERE u.id = ?`,
            [userId]
        );

        if (!user) {
            throw new ValidationError(ERROR_MESSAGES.USER_NOT_FOUND);
        }

        res.status(200).json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    mobile: user.mobile,
                    userType: user.user_type,
                    city: user.city,
                    state: user.state,
                    isVerified: user.is_verified,
                    isActive: user.is_active,
                    profileImage: user.profile_image,
                    emailVerifiedAt: user.email_verified_at,
                    documentsVerified: user.documents_verified,
                    memberSince: user.created_at
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

// Update user profile
const updateProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { name, city, state } = req.body;

        // Update user profile
        await database.run(
            'UPDATE users SET name = ?, city = ?, state = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [name, city, state, userId]
        );

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully'
        });

    } catch (error) {
        next(error);
    }
};

// Change password
const changePassword = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { currentPassword, newPassword } = req.body;

        // Get current user
        const user = await database.get(
            'SELECT password_hash FROM users WHERE id = ?',
            [userId]
        );

        if (!user) {
            throw new ValidationError(ERROR_MESSAGES.USER_NOT_FOUND);
        }

        // Verify current password
        const isCurrentPasswordValid = await comparePassword(currentPassword, user.password_hash);
        if (!isCurrentPasswordValid) {
            throw new ValidationError('Current password is incorrect');
        }

        // Hash new password
        const hashedNewPassword = await hashPassword(newPassword);

        // Update password
        await database.run(
            'UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [hashedNewPassword, userId]
        );

        res.status(200).json({
            success: true,
            message: SUCCESS_MESSAGES.PASSWORD_CHANGED
        });

    } catch (error) {
        next(error);
    }
};

// Logout (optional - for token blacklisting in production)
const logout = async (req, res, next) => {
    try {
        // In production, you might want to blacklist the token
        // For now, just return success
        res.status(200).json({
            success: true,
            message: SUCCESS_MESSAGES.LOGOUT_SUCCESS
        });

    } catch (error) {
        next(error);
    }
};

// Forgot password (send reset email/SMS)
const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        // Find user by email
        const user = await database.get(
            'SELECT id, name FROM users WHERE email = ?',
            [email]
        );

        if (!user) {
            // Don't reveal if user exists or not for security
            return res.status(200).json({
                success: true,
                message: 'If an account with this email exists, a password reset link has been sent'
            });
        }

        // Generate reset token
        const resetToken = generateOTP(32);
        const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        // Store reset token (you might want a separate table for this)
        await database.run(
            'UPDATE user_verifications SET email_verification_token = ?, email_verified_at = ? WHERE user_id = ?',
            [resetToken, resetExpiry, user.id]
        );

        // In production, send email with reset link
        console.log(`Password reset token for ${email}: ${resetToken}`);

        res.status(200).json({
            success: true,
            message: 'If an account with this email exists, a password reset link has been sent'
        });

    } catch (error) {
        next(error);
    }
};

// Reset password
const resetPassword = async (req, res, next) => {
    try {
        const { token, newPassword } = req.body;

        // Find user with valid reset token
        const verification = await database.get(
            `SELECT uv.user_id, u.email 
             FROM user_verifications uv 
             JOIN users u ON uv.user_id = u.id 
             WHERE uv.email_verification_token = ? AND uv.email_verified_at > CURRENT_TIMESTAMP`,
            [token]
        );

        if (!verification) {
            throw new ValidationError('Invalid or expired reset token');
        }

        // Hash new password
        const hashedPassword = await hashPassword(newPassword);

        // Update password and clear reset token
        await database.run(
            'UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [hashedPassword, verification.user_id]
        );

        await database.run(
            'UPDATE user_verifications SET email_verification_token = NULL WHERE user_id = ?',
            [verification.user_id]
        );

        res.status(200).json({
            success: true,
            message: SUCCESS_MESSAGES.PASSWORD_CHANGED
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    verifyOTP,
    resendOTP,
    requestOTP,
    getProfile,
    updateProfile,
    changePassword,
    logout,
    forgotPassword,
    resetPassword
}; 