const express = require('express');
const router = express.Router();

const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');
const { requireAdmin } = require('../middleware/roleCheck');
const { validate } = require('../middleware/validation');
const { upload } = require('../middleware/upload');

// Dashboard stats
router.get('/dashboard', auth, requireAdmin, adminController.getDashboardStats);

// Admin stats
router.get('/stats', auth, requireAdmin, adminController.getAdminStats);

// User management
router.get('/users', auth, requireAdmin, adminController.getAllUsers);
router.get('/users/:id', auth, requireAdmin, adminController.getUserDetails);
router.put('/users/:id/status', auth, requireAdmin, adminController.updateUserStatus);
router.put('/users/:id/verify', auth, requireAdmin, adminController.verifyUser);
router.put('/users/:id/role', auth, requireAdmin, adminController.updateUserRole);

// Property management
router.get('/properties', auth, requireAdmin, adminController.getAllProperties);
router.get('/properties/:id', auth, requireAdmin, adminController.getPropertyDetails);
router.put('/properties/:id/status', auth, requireAdmin, adminController.updatePropertyStatus);
router.put('/properties/:id/verify', auth, requireAdmin, adminController.verifyProperty);
router.put('/properties/:id/feature', auth, requireAdmin, adminController.featureProperty);

// Content management
router.get('/cities', auth, requireAdmin, adminController.getAllCities);
router.post('/cities', auth, requireAdmin, validate('createCity'), adminController.createCity);
router.put('/cities/:id', auth, requireAdmin, validate('updateCity'), adminController.updateCity);
router.delete('/cities/:id', auth, requireAdmin, adminController.deleteCity);

router.get('/localities', auth, requireAdmin, adminController.getAllLocalities);
router.post('/localities', auth, requireAdmin, validate('createLocality'), adminController.createLocality);
router.put('/localities/:id', auth, requireAdmin, validate('updateLocality'), adminController.updateLocality);
router.delete('/localities/:id', auth, requireAdmin, adminController.deleteLocality);

router.get('/property-types', auth, requireAdmin, adminController.getAllPropertyTypes);
router.post('/property-types', auth, requireAdmin, validate('createPropertyType'), adminController.createPropertyType);
router.put('/property-types/:id', auth, requireAdmin, validate('updatePropertyType'), adminController.updatePropertyType);
router.delete('/property-types/:id', auth, requireAdmin, adminController.deletePropertyType);

router.get('/amenities', auth, requireAdmin, adminController.getAllAmenities);
router.post('/amenities', auth, requireAdmin, validate('createAmenity'), adminController.createAmenity);
router.put('/amenities/:id', auth, requireAdmin, validate('updateAmenity'), adminController.updateAmenity);
router.delete('/amenities/:id', auth, requireAdmin, adminController.deleteAmenity);

// Review moderation
router.get('/reviews', auth, requireAdmin, adminController.getAllReviews);
router.put('/reviews/:id/verify', auth, requireAdmin, adminController.verifyReview);
router.delete('/reviews/:id', auth, requireAdmin, adminController.deleteReview);

// System settings
router.get('/settings', auth, requireAdmin, adminController.getSystemSettings);
router.put('/settings', auth, requireAdmin, validate('updateSystemSettings'), adminController.updateSystemSettings);

// Reports
router.get('/reports/users', auth, requireAdmin, adminController.getUserReports);
router.get('/reports/properties', auth, requireAdmin, adminController.getPropertyReports);
router.get('/reports/reviews', auth, requireAdmin, adminController.getReviewReports);

module.exports = router; 