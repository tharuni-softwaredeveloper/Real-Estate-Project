const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboardController');
const auth = require('../middleware/auth');
const { requireBuyer, requireSellerOrBrokerOrBuilder } = require('../middleware/roleCheck');

// Get user dashboard stats
router.get('/stats', auth, dashboardController.getDashboardStats);

// Get user's properties
router.get('/my-properties', auth, requireSellerOrBrokerOrBuilder, dashboardController.getMyProperties);

// Get user's inquiries
router.get('/my-inquiries', auth, requireBuyer, dashboardController.getMyInquiries);

// Get user's received inquiries
router.get('/received-inquiries', auth, requireSellerOrBrokerOrBuilder, dashboardController.getReceivedInquiries);

// Get user's favorites
router.get('/favorites', auth, requireBuyer, dashboardController.getFavorites);

// Get user's recent activities
router.get('/recent-activities', auth, dashboardController.getRecentActivities);

// Get user's activities
router.get('/activities', auth, dashboardController.getRecentActivities);

// Get user's saved searches
router.get('/saved-searches', auth, requireBuyer, dashboardController.getSavedSearches);

// Save search
router.post('/save-search', auth, requireBuyer, dashboardController.saveSearch);

// Delete saved search
router.delete('/saved-searches/:id', auth, requireBuyer, dashboardController.deleteSavedSearch);

module.exports = router; 