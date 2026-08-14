const express = require('express');
const router = express.Router();
const { initiateVerify } = require('../controllers/verifyController');

router.post('/', initiateVerify);

module.exports = router;
