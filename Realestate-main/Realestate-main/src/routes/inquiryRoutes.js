const express = require('express');
const router = express.Router();

const inquiryController = require('../controllers/inquiryController');
const auth = require('../middleware/auth');
const { requireBuyer, requireSellerOrBroker } = require('../middleware/roleCheck');
const { validate } = require('../middleware/validation');

// Send inquiry (buyer)
router.post('/', auth, requireBuyer, validate('createInquiry'), inquiryController.sendInquiry);

// Get my inquiries (buyer)
router.get('/my-inquiries', auth, requireBuyer, inquiryController.getMyInquiries);

// Get leads for my properties (seller/broker)
router.get('/my-leads', auth, requireSellerOrBroker, inquiryController.getMyLeads);

// Update lead status (seller/broker)
router.put('/:id/status', auth, requireSellerOrBroker, inquiryController.updateLeadStatus);

// Get inquiry details
router.get('/:id', auth, inquiryController.getInquiryDetails);

// Schedule site visit
router.post('/:id/schedule-visit', auth, requireBuyer, validate('scheduleVisit'), inquiryController.scheduleVisit);

module.exports = router; 