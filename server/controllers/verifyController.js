const db = require('../database/db');
const crypto = require('crypto');

// Mask email: j***@example.com
function maskEmail(email) {
  const [local, domain] = email.split('@');
  if (!domain) return '***';
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'*'.repeat(Math.max(3, local.length - 2))}@${domain}`;
}

// Generate a short-lived session token (1 hour TTL)
function createSession(orderNumber) {
  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  db.prepare(`
    INSERT INTO verify_sessions (session_token, order_number, expires_at)
    VALUES (?, ?, ?)
  `).run(token, orderNumber, expiresAt);
  return token;
}

// Middleware: validates x-session-token header for a given order
function requireVerified(req, res, next) {
  const token = req.headers['x-session-token'];
  const orderNumber = (req.params.orderNumber || req.body?.orderNumber || '').toUpperCase();

  if (!token) {
    return res.status(401).json({ success: false, message: 'Verification required. Please verify your email first.' });
  }

  const session = db.prepare(`
    SELECT * FROM verify_sessions
    WHERE session_token = ? AND order_number = ? AND expires_at > datetime('now')
  `).get(token, orderNumber);

  if (!session) {
    return res.status(401).json({ success: false, message: 'Session expired or invalid. Please verify your email again.' });
  }

  next();
}

// POST /api/orders/verify — step 1: submit order + email
exports.initiateVerify = (req, res) => {
  const { orderNumber, email } = req.body;

  if (!orderNumber || !email) {
    return res.status(400).json({ success: false, message: 'Order number and email are required.' });
  }

  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber.trim().toUpperCase());

  // Always return same shape — don't reveal whether order exists to unauthenticated callers
  if (!order) {
    return res.status(200).json({
      success: true,
      data: { verified: false, maskedEmail: null, message: 'If that order exists, we\'ve verified the details.' }
    });
  }

  const emailMatch = order.customer_email.toLowerCase().trim() === email.toLowerCase().trim();

  if (!emailMatch) {
    return res.status(200).json({
      success: true,
      data: { verified: false, maskedEmail: maskEmail(order.customer_email), message: 'The email address did not match our records.' }
    });
  }

  const token = createSession(order.order_number);

  return res.json({
    success: true,
    data: {
      verified: true,
      sessionToken: token,
      orderNumber: order.order_number,
      maskedEmail: maskEmail(order.customer_email),
      message: 'Identity verified successfully.'
    }
  });
};

exports.requireVerified = requireVerified;
