const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// Register
router.post('/register', validate('register'), authController.register);

// Login
router.post('/login', validate('login'), authController.login);

// Request OTP
router.post('/request-otp', validate('requestOtp'), authController.requestOTP);

// Verify OTP
router.post('/verify-otp', validate('verifyOtp'), authController.verifyOTP);

// Resend OTP
router.post('/resend-otp', authController.resendOTP);

// Get current user profile
router.get('/profile', auth, authController.getProfile);

// Update profile
router.put('/profile', auth, authController.updateProfile);

// Change password
router.put('/change-password', auth, authController.changePassword);

// Logout
router.post('/logout', auth, authController.logout);

// Forgot password
router.post('/forgot-password', authController.forgotPassword);

// Reset password
router.post('/reset-password', authController.resetPassword);

module.exports = router; 