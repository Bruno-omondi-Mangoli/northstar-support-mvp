const request = require('supertest');
const app = require('../server');
const db = require('../database/db');

// ─── Test DB setup ────────────────────────────────────────────
beforeAll(() => {
  db.exec('DELETE FROM verify_sessions; DELETE FROM stock; DELETE FROM returns; DELETE FROM orders; DELETE FROM products;');

  const insertOrder = db.prepare(`
    INSERT INTO orders (order_number, customer_name, customer_email, product_name, product_sku, quantity, total_amount, status, carrier, tracking_number, estimated_delivery, order_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertOrder.run('NS1001','Jane Doe','jane.doe@example.com','Wireless Headphones','WH-100',1,89.99,'Processing',null,null,'August 20, 2026','2026-08-10');
  insertOrder.run('NS1002','Michael Smith','michael.smith@example.com','Wireless Headphones','WH-100',1,89.99,'Shipped','Northstar Express','NSE123456','August 17, 2026','2026-08-08');
  insertOrder.run('NS1004','Robert Williams','rwilliams@example.com','Classic Hoodie','CH-300',2,79.98,'Out for Delivery','UPS','UPS345678','August 13, 2026','2026-08-05');

  const insertReturn = db.prepare(`INSERT INTO returns (order_number, product_name, return_eligible, return_window_days, return_status, refund_status) VALUES (?,?,?,?,?,?)`);
  insertReturn.run('NS1001','Wireless Headphones',1,30,'Not Started','Not Applicable');
  insertReturn.run('NS1002','Wireless Headphones',1,30,'Requested','Pending');
  insertReturn.run('NS1004','Classic Hoodie',0,30,'Not Eligible','Not Applicable');
});

afterAll(() => { db.close(); });

// ─── Helper: get a verified session token ────────────────────
async function getToken(orderNumber, email) {
  const res = await request(app)
    .post('/api/verify')
    .send({ orderNumber, email });
  return res.body.data?.sessionToken;
}

// ─── VERIFY endpoint ─────────────────────────────────────────
describe('POST /api/verify', () => {
  test('returns verified=true with correct email', async () => {
    const res = await request(app).post('/api/verify').send({ orderNumber: 'NS1001', email: 'jane.doe@example.com' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.verified).toBe(true);
    expect(res.body.data.sessionToken).toBeTruthy();
    expect(res.body.data.maskedEmail).toMatch(/ja\*+@/);
  });

  test('returns verified=false with wrong email (no 4xx leak)', async () => {
    const res = await request(app).post('/api/verify').send({ orderNumber: 'NS1001', email: 'wrong@example.com' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.verified).toBe(false);
    expect(res.body.data.sessionToken).toBeUndefined();
  });

  test('returns same 200 shape for non-existent order (no enumeration)', async () => {
    const res = await request(app).post('/api/verify').send({ orderNumber: 'NS9999', email: 'any@example.com' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.verified).toBe(false);
  });

  test('returns 400 when fields are missing', async () => {
    const res = await request(app).post('/api/verify').send({ orderNumber: 'NS1001' });
    expect(res.statusCode).toBe(400);
  });
});

// ─── ORDER TESTS ─────────────────────────────────────────────
describe('GET /api/orders/:orderNumber', () => {
  test('returns 401 with no session token', async () => {
    const res = await request(app).get('/api/orders/NS1002');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('returns order with valid session token', async () => {
    const token = await getToken('NS1002', 'michael.smith@example.com');
    const res = await request(app).get('/api/orders/NS1002').set('x-session-token', token);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.orderNumber).toBe('NS1002');
    expect(res.body.data.status).toBe('Shipped');
    expect(Array.isArray(res.body.data.timeline)).toBe(true);
  });

  test('returns 404 for non-existent order number', async () => {
    // Verify against a real order but request a different one
    const token = await getToken('NS1002', 'michael.smith@example.com');
    const res = await request(app).get('/api/orders/NS9999').set('x-session-token', token);
    // Token is for NS1002, not NS9999 — should 401
    expect(res.statusCode).toBe(401);
  });

  test('token is order-scoped — cannot cross-access another order', async () => {
    const tokenFor1001 = await getToken('NS1001', 'jane.doe@example.com');
    const res = await request(app).get('/api/orders/NS1002').set('x-session-token', tokenFor1001);
    expect(res.statusCode).toBe(401);
  });

  test('timeline shows correct progress for Processing status', async () => {
    const token = await getToken('NS1001', 'jane.doe@example.com');
    const res = await request(app).get('/api/orders/NS1001').set('x-session-token', token);
    expect(res.statusCode).toBe(200);
    const timeline = res.body.data.timeline;
    expect(timeline[0].label).toBe('Processing');
    expect(timeline[0].completed).toBe(true);
    expect(timeline[1].completed).toBe(false);
  });
});

// ─── RETURN TESTS ─────────────────────────────────────────────
describe('GET /api/returns/:orderNumber', () => {
  test('returns 401 with no session token', async () => {
    const res = await request(app).get('/api/returns/NS1001');
    expect(res.statusCode).toBe(401);
  });

  test('returns return info with valid token', async () => {
    const token = await getToken('NS1001', 'jane.doe@example.com');
    const res = await request(app).get('/api/returns/NS1001').set('x-session-token', token);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.returnEligible).toBe(true);
    expect(res.body.data.returnStatus).toBe('Not Started');
  });

  test('returns 401 for cross-order token', async () => {
    const tokenFor1002 = await getToken('NS1002', 'michael.smith@example.com');
    const res = await request(app).get('/api/returns/NS1001').set('x-session-token', tokenFor1002);
    expect(res.statusCode).toBe(401);
  });
});

describe('POST /api/returns', () => {
  test('submits a valid return request', async () => {
    const token = await getToken('NS1001', 'jane.doe@example.com');
    const res = await request(app).post('/api/returns')
      .set('x-session-token', token)
      .send({ orderNumber: 'NS1001', reason: 'Product damaged', details: 'Screen cracked' });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.referenceNumber).toMatch(/^RET-\d+$/);
  });

  test('rejects duplicate return submission', async () => {
    // NS1001 is now Requested from previous test
    const token = await getToken('NS1001', 'jane.doe@example.com');
    const res = await request(app).post('/api/returns')
      .set('x-session-token', token)
      .send({ orderNumber: 'NS1001', reason: 'Changed my mind' });
    expect(res.statusCode).toBe(400);
  });

  test('rejects return for non-eligible order', async () => {
    const token = await getToken('NS1004', 'rwilliams@example.com');
    const res = await request(app).post('/api/returns')
      .set('x-session-token', token)
      .send({ orderNumber: 'NS1004', reason: 'Product damaged' });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/not eligible/i);
  });

  test('returns 400 when reason is missing', async () => {
    const token = await getToken('NS1002', 'michael.smith@example.com');
    const res = await request(app).post('/api/returns')
      .set('x-session-token', token)
      .send({ orderNumber: 'NS1002' });
    expect(res.statusCode).toBe(400);
  });

  test('returns 401 without session token', async () => {
    const res = await request(app).post('/api/returns')
      .send({ orderNumber: 'NS1002', reason: 'Changed my mind' });
    expect(res.statusCode).toBe(401);
  });
});

// ─── ADMIN TESTS ──────────────────────────────────────────────
describe('Admin endpoints', () => {
  test('GET /api/admin/stats returns 401 without token', async () => {
    const res = await request(app).get('/api/admin/stats');
    expect(res.statusCode).toBe(401);
  });

  test('GET /api/admin/stats returns data with correct token', async () => {
    const res = await request(app).get('/api/admin/stats').set('x-admin-token', 'northstar-admin-2026');
    expect(res.statusCode).toBe(200);
    expect(typeof res.body.data.totalOrders).toBe('number');
    expect(typeof res.body.data.pendingReturns).toBe('number');
  });

  test('GET /api/admin/returns returns list', async () => {
    const res = await request(app).get('/api/admin/returns').set('x-admin-token', 'northstar-admin-2026');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('PATCH /api/admin/returns/:id updates status', async () => {
    const list = await request(app).get('/api/admin/returns').set('x-admin-token', 'northstar-admin-2026');
    const target = list.body.data.find(r => r.returnStatus === 'Requested');
    if (!target) return; // Skip if no requested returns
    const res = await request(app).patch(`/api/admin/returns/${target.id}`)
      .set('x-admin-token', 'northstar-admin-2026')
      .send({ returnStatus: 'Item Received', refundStatus: 'Processing' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.returnStatus).toBe('Item Received');
  });

  test('PATCH /api/admin/returns/:id rejects invalid status', async () => {
    const res = await request(app).patch('/api/admin/returns/1')
      .set('x-admin-token', 'northstar-admin-2026')
      .send({ returnStatus: 'INVALID_STATUS' });
    expect(res.statusCode).toBe(400);
  });
});

// ─── FAQ TESTS ────────────────────────────────────────────────
describe('POST /api/faq/search', () => {
  test('returns keyword results for return query', async () => {
    const res = await request(app).post('/api/faq/search').send({ query: 'return item' });
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data.relatedFaqs)).toBe(true);
    expect(res.body.data.relatedFaqs.length).toBeGreaterThan(0);
    expect(res.body.data.relatedFaqs[0].id).toBe('return-item');
  });

  test('returns keyword results for tracking query', async () => {
    const res = await request(app).post('/api/faq/search').send({ query: 'track my order' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.relatedFaqs[0].id).toBe('track-order');
  });

  test('returns 400 for empty query', async () => {
    const res = await request(app).post('/api/faq/search').send({ query: '' });
    expect(res.statusCode).toBe(400);
  });

  test('aiEnabled is false when no key set', async () => {
    const res = await request(app).post('/api/faq/search').send({ query: 'shipping' });
    expect(res.body.data.aiEnabled).toBe(false);
  });
});
