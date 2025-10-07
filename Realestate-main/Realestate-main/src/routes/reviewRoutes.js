const express = require('express');
const router = express.Router();

const reviewController = require('../controllers/reviewController');
const auth = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// Get all reviews
router.get('/', reviewController.getAllReviews);

// Get property reviews
router.get('/property/:propertyId', reviewController.getPropertyReviews);

// Add property review
router.post('/property/:propertyId', auth, validate('addPropertyReview'), reviewController.addPropertyReview);

// Get broker reviews
router.get('/broker/:brokerId', reviewController.getBrokerReviews);

// Add broker review
router.post('/broker/:brokerId', auth, validate('addBrokerReview'), reviewController.addBrokerReview);

// Get my reviews
router.get('/my-reviews', auth, reviewController.getMyReviews);

// Update review
router.put('/:id', auth, validate('updateReview'), reviewController.updateReview);

// Delete review
router.delete('/:id', auth, reviewController.deleteReview);

// Report review
router.post('/:id/report', auth, validate('reportReview'), reviewController.reportReview);

module.exports = router; 