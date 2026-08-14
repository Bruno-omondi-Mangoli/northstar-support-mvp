const express = require('express');
const router = express.Router();
const { getOrder } = require('../controllers/orderController');
const { requireVerified } = require('../controllers/verifyController');

// Protected: requires a valid x-session-token header
router.get('/:orderNumber', requireVerified, getOrder);

module.exports = router;
