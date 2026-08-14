const express = require('express');
const router = express.Router();
const { listReturns, updateReturn, getStats } = require('../controllers/adminController');
const adminAuth = require('../middleware/adminAuth');

router.use(adminAuth);

router.get('/stats', getStats);
router.get('/returns', listReturns);
router.patch('/returns/:id', updateReturn);

module.exports = router;
