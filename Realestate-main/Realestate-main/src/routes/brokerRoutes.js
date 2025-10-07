const express = require('express');
const router = express.Router();

const brokerController = require('../controllers/brokerController');
const auth = require('../middleware/auth');
const { roleCheck, requireBroker } = require('../middleware/roleCheck');
const { validate } = require('../middleware/validation');
const { upload } = require('../middleware/upload');

// Get all brokers
router.get('/', brokerController.getAllBrokers);

// Get broker details
router.get('/:id', brokerController.getBrokerById);

// Register as broker
router.post('/register', auth, upload.single('profileImage'), validate('registerBroker'), brokerController.registerBroker);

// Update broker profile
router.put('/profile', auth, requireBroker, upload.single('profileImage'), validate('updateBroker'), brokerController.updateBrokerProfile);

// Get broker's properties
router.get('/:id/properties', brokerController.getBrokerProperties);

// Get broker's reviews
router.get('/:id/reviews', brokerController.getBrokerReviews);

// Add broker review
router.post('/:id/reviews', auth, validate('addReview'), brokerController.addBrokerReview);

// Get broker services
router.get('/:id/services', brokerController.getBrokerServices);

module.exports = router; 