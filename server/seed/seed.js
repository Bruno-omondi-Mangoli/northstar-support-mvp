const db = require('../database/db');

const ORDERS = [
  {
    order_number: 'NS1001',
    customer_name: 'Jane Doe',
    customer_email: 'jane.doe@example.com',
    product_name: 'Wireless Headphones',
    product_sku: 'WH-100',
    quantity: 1,
    total_amount: 89.99,
    status: 'Processing',
    carrier: null,
    tracking_number: null,
    estimated_delivery: 'August 20, 2026',
    order_date: '2026-08-10'
  },
  {
    order_number: 'NS1002',
    customer_name: 'Michael Smith',
    customer_email: 'michael.smith@example.com',
    product_name: 'Wireless Headphones',
    product_sku: 'WH-100',
    quantity: 1,
    total_amount: 89.99,
    status: 'Shipped',
    carrier: 'Northstar Express',
    tracking_number: 'NSE123456',
    estimated_delivery: 'August 17, 2026',
    order_date: '2026-08-08'
  },
  {
    order_number: 'NS1003',
    customer_name: 'Emily Johnson',
    customer_email: 'emily.j@example.com',
    product_name: 'Northstar Running Shoes',
    product_sku: 'RS-200',
    quantity: 1,
    total_amount: 124.95,
    status: 'In Transit',
    carrier: 'FedEx',
    tracking_number: 'FDX789012',
    estimated_delivery: 'August 15, 2026',
    order_date: '2026-08-07'
  },
  {
    order_number: 'NS1004',
    customer_name: 'Robert Williams',
    customer_email: 'rwilliams@example.com',
    product_name: 'Classic Hoodie - Navy Blue L',
    product_sku: 'CH-300-NB-L',
    quantity: 2,
    total_amount: 79.98,
    status: 'Out for Delivery',
    carrier: 'UPS',
    tracking_number: 'UPS345678',
    estimated_delivery: 'August 13, 2026',
    order_date: '2026-08-05'
  },
  {
    order_number: 'NS1005',
    customer_name: 'Sarah Brown',
    customer_email: 'sarah.brown@example.com',
    product_name: 'Smart Watch - Silver',
    product_sku: 'SW-400-SV',
    quantity: 1,
    total_amount: 249.00,
    status: 'Delivered',
    carrier: 'Northstar Express',
    tracking_number: 'NSE654321',
    estimated_delivery: 'August 10, 2026',
    order_date: '2026-08-02'
  },
  {
    order_number: 'NS1006',
    customer_name: 'David Lee',
    customer_email: 'dlee@example.com',
    product_name: 'Travel Backpack - Black',
    product_sku: 'TB-500-BK',
    quantity: 1,
    total_amount: 69.95,
    status: 'Processing',
    carrier: null,
    tracking_number: null,
    estimated_delivery: 'August 22, 2026',
    order_date: '2026-08-11'
  },
  {
    order_number: 'NS1007',
    customer_name: 'Amanda Garcia',
    customer_email: 'amanda.g@example.com',
    product_name: 'Northstar Running Shoes',
    product_sku: 'RS-200',
    quantity: 1,
    total_amount: 124.95,
    status: 'Shipped',
    carrier: 'USPS',
    tracking_number: 'USPS901234',
    estimated_delivery: 'August 18, 2026',
    order_date: '2026-08-09'
  },
  {
    order_number: 'NS1008',
    customer_name: 'Chris Martinez',
    customer_email: 'cmartinez@example.com',
    product_name: 'Wireless Headphones',
    product_sku: 'WH-100',
    quantity: 1,
    total_amount: 89.99,
    status: 'Delivered',
    carrier: 'FedEx',
    tracking_number: 'FDX112233',
    estimated_delivery: 'August 5, 2026',
    order_date: '2026-07-30'
  },
  {
    order_number: 'NS1009',
    customer_name: 'Patricia Wilson',
    customer_email: 'patricia.w@example.com',
    product_name: 'Smart Watch - Black',
    product_sku: 'SW-400-BK',
    quantity: 1,
    total_amount: 249.00,
    status: 'In Transit',
    carrier: 'UPS',
    tracking_number: 'UPS556677',
    estimated_delivery: 'August 16, 2026',
    order_date: '2026-08-06'
  },
  {
    order_number: 'NS1010',
    customer_name: 'James Anderson',
    customer_email: 'james.a@example.com',
    product_name: 'Classic Hoodie - Grey M',
    product_sku: 'CH-300-GR-M',
    quantity: 3,
    total_amount: 119.97,
    status: 'Cancelled',
    carrier: null,
    tracking_number: null,
    estimated_delivery: null,
    order_date: '2026-08-03'
  }
];

const RETURNS = [
  {
    order_number: 'NS1001',
    product_name: 'Wireless Headphones',
    return_eligible: 1,
    return_window_days: 30,
    return_status: 'Not Started',
    refund_status: 'Not Applicable'
  },
  {
    order_number: 'NS1002',
    product_name: 'Wireless Headphones',
    return_eligible: 1,
    return_window_days: 30,
    return_status: 'Requested',
    refund_status: 'Pending'
  },
  {
    order_number: 'NS1003',
    product_name: 'Northstar Running Shoes',
    return_eligible: 1,
    return_window_days: 30,
    return_status: 'Item Received',
    refund_status: 'Processing'
  },
  {
    order_number: 'NS1004',
    product_name: 'Classic Hoodie - Navy Blue L',
    return_eligible: 0,
    return_window_days: 30,
    return_status: 'Not Eligible',
    refund_status: 'Not Applicable'
  },
  {
    order_number: 'NS1005',
    product_name: 'Smart Watch - Silver',
    return_eligible: 1,
    return_window_days: 30,
    return_status: 'Completed',
    refund_status: 'Refunded'
  },
  {
    order_number: 'NS1006',
    product_name: 'Travel Backpack - Black',
    return_eligible: 1,
    return_window_days: 30,
    return_status: 'Not Started',
    refund_status: 'Not Applicable'
  },
  {
    order_number: 'NS1007',
    product_name: 'Northstar Running Shoes',
    return_eligible: 1,
    return_window_days: 30,
    return_status: 'Not Started',
    refund_status: 'Not Applicable'
  },
  {
    order_number: 'NS1008',
    product_name: 'Wireless Headphones',
    return_eligible: 1,
    return_window_days: 30,
    return_status: 'Requested',
    refund_status: 'Pending'
  },
  {
    order_number: 'NS1009',
    product_name: 'Smart Watch - Black',
    return_eligible: 1,
    return_window_days: 30,
    return_status: 'Not Started',
    refund_status: 'Not Applicable'
  },
  {
    order_number: 'NS1010',
    product_name: 'Classic Hoodie - Grey M',
    return_eligible: 0,
    return_window_days: 30,
    return_status: 'Not Eligible',
    refund_status: 'Not Applicable'
  }
];

const PRODUCTS = [
  { name: 'Wireless Headphones', sku: 'WH-100', description: 'Premium wireless headphones with noise cancellation', price: 89.99 },
  { name: 'Northstar Running Shoes', sku: 'RS-200', description: 'Lightweight running shoes for all terrain', price: 124.95 },
  { name: 'Classic Hoodie', sku: 'CH-300', description: 'Comfortable everyday hoodie in multiple colors', price: 39.99 },
  { name: 'Smart Watch', sku: 'SW-400', description: 'Feature-packed smartwatch with health tracking', price: 249.00 },
  { name: 'Travel Backpack', sku: 'TB-500', description: 'Durable 40L travel backpack with laptop compartment', price: 69.95 }
];

const STOCK = [
  // Wireless Headphones - no size/color variants
  { product_sku: 'WH-100', size: null, color: 'Black', quantity: 45, status: 'In Stock' },
  { product_sku: 'WH-100', size: null, color: 'White', quantity: 12, status: 'Low Stock' },
  { product_sku: 'WH-100', size: null, color: 'Silver', quantity: 0, status: 'Out of Stock' },

  // Running Shoes - sizes
  { product_sku: 'RS-200', size: '7', color: 'Blue', quantity: 8, status: 'Low Stock' },
  { product_sku: 'RS-200', size: '8', color: 'Blue', quantity: 23, status: 'In Stock' },
  { product_sku: 'RS-200', size: '9', color: 'Blue', quantity: 31, status: 'In Stock' },
  { product_sku: 'RS-200', size: '10', color: 'Blue', quantity: 0, status: 'Out of Stock' },
  { product_sku: 'RS-200', size: '11', color: 'Blue', quantity: 5, status: 'Low Stock' },
  { product_sku: 'RS-200', size: '8', color: 'Grey', quantity: 19, status: 'In Stock' },
  { product_sku: 'RS-200', size: '9', color: 'Grey', quantity: 28, status: 'In Stock' },

  // Classic Hoodie
  { product_sku: 'CH-300', size: 'S', color: 'Navy Blue', quantity: 15, status: 'In Stock' },
  { product_sku: 'CH-300', size: 'M', color: 'Navy Blue', quantity: 20, status: 'In Stock' },
  { product_sku: 'CH-300', size: 'L', color: 'Navy Blue', quantity: 3, status: 'Low Stock' },
  { product_sku: 'CH-300', size: 'XL', color: 'Navy Blue', quantity: 0, status: 'Out of Stock' },
  { product_sku: 'CH-300', size: 'S', color: 'Grey', quantity: 18, status: 'In Stock' },
  { product_sku: 'CH-300', size: 'M', color: 'Grey', quantity: 22, status: 'In Stock' },
  { product_sku: 'CH-300', size: 'L', color: 'Grey', quantity: 14, status: 'In Stock' },

  // Smart Watch
  { product_sku: 'SW-400', size: null, color: 'Black', quantity: 34, status: 'In Stock' },
  { product_sku: 'SW-400', size: null, color: 'Silver', quantity: 6, status: 'Low Stock' },
  { product_sku: 'SW-400', size: null, color: 'Rose Gold', quantity: 0, status: 'Out of Stock' },

  // Travel Backpack
  { product_sku: 'TB-500', size: null, color: 'Black', quantity: 27, status: 'In Stock' },
  { product_sku: 'TB-500', size: null, color: 'Navy', quantity: 11, status: 'In Stock' },
  { product_sku: 'TB-500', size: null, color: 'Olive', quantity: 2, status: 'Low Stock' }
];

function seed() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  db.exec('DELETE FROM stock; DELETE FROM returns; DELETE FROM orders; DELETE FROM products;');
  console.log('🗑️  Cleared existing data');

  // Seed orders
  const insertOrder = db.prepare(`
    INSERT INTO orders (order_number, customer_name, customer_email, product_name, product_sku, quantity, total_amount, status, carrier, tracking_number, estimated_delivery, order_date)
    VALUES (@order_number, @customer_name, @customer_email, @product_name, @product_sku, @quantity, @total_amount, @status, @carrier, @tracking_number, @estimated_delivery, @order_date)
  `);
  const seedOrders = db.transaction((orders) => {
    for (const o of orders) insertOrder.run(o);
  });
  seedOrders(ORDERS);
  console.log(`✅ Seeded ${ORDERS.length} orders`);

  // Seed products
  const insertProduct = db.prepare(`
    INSERT INTO products (name, sku, description, price)
    VALUES (@name, @sku, @description, @price)
  `);
  const seedProducts = db.transaction((products) => {
    for (const p of products) insertProduct.run(p);
  });
  seedProducts(PRODUCTS);
  console.log(`✅ Seeded ${PRODUCTS.length} products`);

  // Seed returns
  const insertReturn = db.prepare(`
    INSERT INTO returns (order_number, product_name, return_eligible, return_window_days, return_status, refund_status)
    VALUES (@order_number, @product_name, @return_eligible, @return_window_days, @return_status, @refund_status)
  `);
  const seedReturns = db.transaction((returns) => {
    for (const r of returns) insertReturn.run(r);
  });
  seedReturns(RETURNS);
  console.log(`✅ Seeded ${RETURNS.length} return records`);

  // Seed stock
  const insertStock = db.prepare(`
    INSERT INTO stock (product_id, size, color, quantity, status)
    SELECT p.id, @size, @color, @quantity, @status
    FROM products p WHERE p.sku = @product_sku
  `);
  const seedStock = db.transaction((stocks) => {
    for (const s of stocks) insertStock.run(s);
  });
  seedStock(STOCK);
  console.log(`✅ Seeded ${STOCK.length} stock records`);

  console.log('🎉 Seed complete!');
}

seed();
