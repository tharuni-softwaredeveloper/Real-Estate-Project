const express = require('express');
const router = express.Router();

const priceController = require('../controllers/priceController');
const auth = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// Get price trends (general)
router.get('/', priceController.getPriceTrends);

// Get price trends history
router.get('/history', priceController.getPriceTrendsHistory);

// Get price trends for a city
router.get('/city/:city', priceController.getCityPriceTrends);

// Get price trends for a locality
router.get('/locality/:locality', priceController.getLocalityPriceTrends);

// Get price trends for a property type
router.get('/property-type/:type', priceController.getPropertyTypePriceTrends);

// Get market insights
router.get('/market-insights', priceController.getMarketInsights);

// Get price comparison
router.get('/compare', validate('comparePrices'), priceController.comparePrices);

// Get price history for a property
router.get('/property/:id', priceController.getPropertyPriceHistory);

module.exports = router; 