const express = require('express');
const router = express.Router();
const { getReturn, submitReturn } = require('../controllers/returnController');
const { requireVerified } = require('../controllers/verifyController');

// Both GET and POST require a valid x-session-token
router.get('/:orderNumber', requireVerified, getReturn);
router.post('/', requireVerified, submitReturn);

module.exports = router;
