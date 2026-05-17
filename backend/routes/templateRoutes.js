const express = require('express');
const router = express.Router();
// UPDATE THIS IMPORT
const { createTemplate, getTemplates } = require('../controllers/templateController');

// POST request to save a template
router.post('/', createTemplate); 

// ADD THIS NEW GET ROUTE
router.get('/', getTemplates);

module.exports = router;