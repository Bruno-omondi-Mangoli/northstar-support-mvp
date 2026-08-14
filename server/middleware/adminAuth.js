function adminAuth(req, res, next) {
  const token = req.headers['x-admin-token'];
  const expected = process.env.ADMIN_TOKEN || 'northstar-admin-2026';

  if (!token || token !== expected) {
    return res.status(401).json({ success: false, message: 'Unauthorized. Admin token required.' });
  }
  next();
}

module.exports = adminAuth;
