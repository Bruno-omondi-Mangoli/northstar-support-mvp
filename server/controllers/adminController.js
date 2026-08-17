const db = require('../database/db');
const emailService = require('../services/emailService');

/**
 * POST /api/admin/login
 * Validates the admin token submitted from the login form.
 * The comparison happens server-side so the expected token is never
 * shipped inside the client JavaScript bundle.
 * Returns { success: true } on a match; 401 on mismatch.
 */
exports.login = (req, res) => {
  const { token } = req.body;
  const expected = process.env.ADMIN_TOKEN || 'northstar-admin-2026';

  if (!token || token !== expected) {
    return res.status(401).json({ success: false, message: 'Incorrect admin token.' });
  }

  // Return the validated token so the client can store it for subsequent
  // authenticated requests via the x-admin-token header.
  res.json({ success: true, data: { token } });
};

// GET /api/admin/returns — list all returns with order info
exports.listReturns = (req, res) => {
  const rows = db.prepare(`
    SELECT
      r.*,
      o.customer_name,
      o.customer_email,
      o.status AS order_status,
      o.order_date,
      o.total_amount
    FROM returns r
    JOIN orders o ON r.order_number = o.order_number
    ORDER BY r.submitted_at DESC, r.created_at DESC
  `).all();

  res.json({
    success: true,
    data: rows.map(r => ({
      id: r.id,
      orderNumber: r.order_number,
      customerName: r.customer_name,
      customerEmail: r.customer_email,
      productName: r.product_name,
      returnEligible: r.return_eligible === 1,
      returnStatus: r.return_status,
      refundStatus: r.refund_status,
      reason: r.reason,
      details: r.details,
      referenceNumber: r.reference_number,
      submittedAt: r.submitted_at,
      orderDate: r.order_date,
      orderStatus: r.order_status,
      totalAmount: r.total_amount
    }))
  });
};

// PATCH /api/admin/returns/:id — update return/refund status
exports.updateReturn = (req, res) => {
  const { id } = req.params;
  const { returnStatus, refundStatus, adminNote } = req.body;

  const VALID_RETURN_STATUSES = ['Not Started', 'Requested', 'Item Received', 'Processing', 'Completed', 'Not Eligible'];
  const VALID_REFUND_STATUSES = ['Not Applicable', 'Pending', 'Processing', 'Refunded', 'Rejected'];

  if (!returnStatus && !refundStatus) {
    return res.status(400).json({ success: false, message: 'At least one of returnStatus or refundStatus is required.' });
  }
  if (returnStatus && !VALID_RETURN_STATUSES.includes(returnStatus)) {
    return res.status(400).json({ success: false, message: `Invalid returnStatus: ${returnStatus}` });
  }
  if (refundStatus && !VALID_REFUND_STATUSES.includes(refundStatus)) {
    return res.status(400).json({ success: false, message: `Invalid refundStatus: ${refundStatus}` });
  }

  const existing = db.prepare('SELECT * FROM returns WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Return record not found.' });
  }

  const updates = [];
  const params = [];
  if (returnStatus) { updates.push('return_status = ?'); params.push(returnStatus); }
  if (refundStatus) { updates.push('refund_status = ?'); params.push(refundStatus); }
  params.push(id);

  db.prepare(`UPDATE returns SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  const updated = db.prepare(`
    SELECT r.*, o.customer_name, o.customer_email
    FROM returns r JOIN orders o ON r.order_number = o.order_number
    WHERE r.id = ?
  `).get(id);

  // Send status update email if Resend is configured
  if (refundStatus === 'Refunded' && updated.customer_email) {
    emailService.sendRefundIssuedEmail && emailService.sendRefundIssuedEmail(updated).catch(() => {});
  }

  res.json({
    success: true,
    data: {
      id: updated.id,
      orderNumber: updated.order_number,
      returnStatus: updated.return_status,
      refundStatus: updated.refund_status,
      referenceNumber: updated.reference_number
    }
  });
};

// GET /api/admin/stats — dashboard summary counts
exports.getStats = (req, res) => {
  const totalOrders = db.prepare('SELECT COUNT(*) as count FROM orders').get().count;
  const totalReturns = db.prepare("SELECT COUNT(*) as count FROM returns WHERE return_status != 'Not Started'").get().count;
  const pendingReturns = db.prepare("SELECT COUNT(*) as count FROM returns WHERE return_status = 'Requested'").get().count;
  const processingRefunds = db.prepare("SELECT COUNT(*) as count FROM returns WHERE refund_status = 'Processing'").get().count;
  const completedReturns = db.prepare("SELECT COUNT(*) as count FROM returns WHERE return_status = 'Completed'").get().count;

  const byStatus = db.prepare(`
    SELECT return_status, COUNT(*) as count FROM returns GROUP BY return_status
  `).all();

  res.json({
    success: true,
    data: { totalOrders, totalReturns, pendingReturns, processingRefunds, completedReturns, byStatus }
  });
};
