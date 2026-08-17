const express = require('express');
const router = express.Router();
const { login, listReturns, updateReturn, getStats } = require('../controllers/adminController');
const adminAuth = require('../middleware/adminAuth');

/**
 * POST /api/admin/login — public endpoint (no auth required).
 * Accepts { token } in the request body, validates it server-side,
 * and returns the token on success so the client can use it for
 * subsequent authenticated requests. This keeps the expected token
 * out of the client-side JavaScript bundle.
 */
router.post('/login', login);

// All routes below require a valid x-admin-token header.
router.use(adminAuth);

router.get('/stats', getStats);
router.get('/returns', listReturns);
router.patch('/returns/:id', updateReturn);

module.exports = router;
