const express = require('express');
const router = express.Router();

const propertyController = require('../controllers/propertyController');
const auth = require('../middleware/auth');
const { roleCheck, requireSeller, requireBroker, requireBuilder, requireVerified } = require('../middleware/roleCheck');
const { validate, validateQuery } = require('../middleware/validation');
const { uploadPropertyImages, uploadPropertyDocuments, handleUploadError } = require('../middleware/upload');

// List a property (seller, broker, builder)
router.post('/', auth, requireVerified, roleCheck('seller', 'broker', 'builder'), uploadPropertyImages, handleUploadError, validate('createProperty'), propertyController.createProperty);

// Get/search properties
router.get('/', validateQuery('searchProperties'), propertyController.searchProperties);

// Get user's favorite properties
router.get('/favorites', auth, roleCheck('buyer'), propertyController.getFavorites);

// Get property details
router.get('/:id', propertyController.getPropertyById);

// Update property
router.put('/:id', auth, requireVerified, roleCheck('seller', 'broker', 'builder'), uploadPropertyImages, handleUploadError, validate('updateProperty'), propertyController.updateProperty);

// Delete property
router.delete('/:id', auth, requireVerified, roleCheck('seller', 'broker', 'builder'), propertyController.deleteProperty);

// Add property media (images, documents)
router.post('/:id/media', auth, requireVerified, roleCheck('seller', 'broker', 'builder'), uploadPropertyImages, uploadPropertyDocuments, handleUploadError, propertyController.addPropertyMedia);

// Add to favorites
router.post('/:id/favorite', auth, roleCheck('buyer'), propertyController.addToFavorites);

// Remove from favorites
router.delete('/:id/favorite', auth, roleCheck('buyer'), propertyController.removeFromFavorites);

// Compare properties
router.post('/compare', auth, propertyController.compareProperties);

// Schedule site visit
router.post('/:id/schedule-visit', auth, roleCheck('buyer'), validate('scheduleVisit'), propertyController.scheduleVisit);

module.exports = router; 