const express = require('express');
const router = express.Router();

const projectController = require('../controllers/projectController');
const auth = require('../middleware/auth');
const { roleCheck, requireBuilder } = require('../middleware/roleCheck');
const { validate } = require('../middleware/validation');
const { upload } = require('../middleware/upload');

// Get all projects
router.get('/', projectController.getAllProjects);

// Get project details
router.get('/:id', projectController.getProjectById);

// Get project properties
router.get('/:id/properties', projectController.getProjectProperties);

// Create project (builder)
router.post('/', auth, requireBuilder, upload.array('images', 10), validate('createProject'), projectController.createProject);

// Update project (builder)
router.put('/:id', auth, requireBuilder, upload.array('images', 10), validate('updateProject'), projectController.updateProject);

// Delete project (builder)
router.delete('/:id', auth, requireBuilder, projectController.deleteProject);

// Get my projects (builder)
router.get('/my-projects', auth, requireBuilder, projectController.getMyProjects);

// Add project media
router.post('/:id/media', auth, requireBuilder, upload.array('media', 10), projectController.addProjectMedia);

// Get project price trends
router.get('/:id/price-trends', projectController.getProjectPriceTrends);

module.exports = router; 