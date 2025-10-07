const express = require('express');
const router = express.Router();

const searchController = require('../controllers/searchController');
const { validateQuery } = require('../middleware/validation');

// Location autocomplete
router.get('/locations/suggest', searchController.suggestLocations);

// Map search
router.post('/map-search', searchController.mapSearch);

// Advanced search
router.get('/advanced', validateQuery('searchProperties'), searchController.advancedSearch);

// Get search filters
router.get('/filters', searchController.getSearchFilters);

module.exports = router; 