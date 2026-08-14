const db = require('../database/db');
const emailService = require('../services/emailService');

function generateRefNumber() {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `RET-${num}`;
}

exports.getReturn = (req, res) => {
  const { orderNumber } = req.params;

  if (!orderNumber || orderNumber.trim() === '') {
    return res.status(400).json({ success: false, message: 'Order number is required' });
  }

  // Get the order first to ensure it exists
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber.trim().toUpperCase());
  if (!order) {
    return res.status(404).json({
      success: false,
      message: `We couldn't find an order with number ${orderNumber.toUpperCase()}. Please check and try again.`
    });
  }

  // Get return record
  const ret = db.prepare('SELECT * FROM returns WHERE order_number = ?').get(orderNumber.trim().toUpperCase());
  if (!ret) {
    return res.status(404).json({
      success: false,
      message: 'No return information found for this order.'
    });
  }

  res.json({
    success: true,
    data: {
      orderNumber: ret.order_number,
      productName: ret.product_name,
      returnEligible: ret.return_eligible === 1,
      returnWindowDays: ret.return_window_days,
      returnStatus: ret.return_status,
      refundStatus: ret.refund_status,
      reason: ret.reason,
      referenceNumber: ret.reference_number,
      submittedAt: ret.submitted_at,
      orderDate: order.order_date,
      orderStatus: order.status
    }
  });
};

exports.submitReturn = (req, res) => {
  const { orderNumber, reason, details } = req.body;

  if (!orderNumber || !reason) {
    return res.status(400).json({
      success: false,
      message: 'Order number and reason are required.'
    });
  }

  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber.trim().toUpperCase());
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const ret = db.prepare('SELECT * FROM returns WHERE order_number = ?').get(orderNumber.trim().toUpperCase());
  if (!ret) {
    return res.status(404).json({ success: false, message: 'Return record not found for this order.' });
  }

  if (!ret.return_eligible) {
    return res.status(400).json({ success: false, message: 'This order is not eligible for a return.' });
  }

  if (ret.return_status !== 'Not Started') {
    return res.status(400).json({
      success: false,
      message: `A return request already exists for this order (status: ${ret.return_status}).`
    });
  }

  const refNumber = generateRefNumber();
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE returns
    SET return_status = 'Requested', refund_status = 'Pending', reason = ?, details = ?, reference_number = ?, submitted_at = ?
    WHERE order_number = ?
  `).run(reason, details || null, refNumber, now, orderNumber.trim().toUpperCase());

  // Fire confirmation email async — never block the response
  emailService.sendReturnConfirmation(order, { ...ret, reason }, refNumber).catch(() => {});

  res.status(201).json({
    success: true,
    data: {
      referenceNumber: refNumber,
      orderNumber: orderNumber.toUpperCase(),
      productName: ret.product_name,
      reason,
      submittedAt: now,
      message: "Your return request has been submitted successfully. We'll send further instructions to your email within 1 business day."
    }
  });
};
