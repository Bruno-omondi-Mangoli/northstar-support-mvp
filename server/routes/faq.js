const express = require('express');
const router = express.Router();
const { searchFaq } = require('../controllers/faqController');

router.post('/search', searchFaq);

module.exports = router;
