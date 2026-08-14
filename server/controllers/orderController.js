const db = require('../database/db');

const STATUS_ORDER = ['Processing', 'Shipped', 'In Transit', 'Out for Delivery', 'Delivered'];

function getOrderByNumber(orderNumber) {
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber.toUpperCase());
  return order || null;
}

function formatOrder(order) {
  const statusIndex = STATUS_ORDER.indexOf(order.status);
  const timeline = STATUS_ORDER.map((step, idx) => ({
    label: step,
    completed: statusIndex === -1 ? false : idx <= statusIndex,
    current: idx === statusIndex
  }));

  return {
    orderNumber: order.order_number,
    customerName: order.customer_name,
    customerEmail: order.customer_email,
    productName: order.product_name,
    productSku: order.product_sku,
    quantity: order.quantity,
    totalAmount: order.total_amount,
    status: order.status,
    carrier: order.carrier,
    trackingNumber: order.tracking_number,
    estimatedDelivery: order.estimated_delivery,
    orderDate: order.order_date,
    timeline: order.status === 'Cancelled' ? [] : timeline
  };
}

exports.getOrder = (req, res) => {
  const { orderNumber } = req.params;

  if (!orderNumber || orderNumber.trim() === '') {
    return res.status(400).json({ success: false, message: 'Order number is required' });
  }

  const order = getOrderByNumber(orderNumber.trim());

  if (!order) {
    return res.status(404).json({
      success: false,
      message: `We couldn't find an order with number ${orderNumber.toUpperCase()}. Please check and try again.`
    });
  }

  res.json({ success: true, data: formatOrder(order) });
};
