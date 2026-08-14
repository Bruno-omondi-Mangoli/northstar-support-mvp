const db = require('../database/db');

exports.getProducts = (req, res) => {
  const products = db.prepare('SELECT * FROM products ORDER BY name').all();
  res.json({ success: true, data: products });
};

exports.getProductStock = (req, res) => {
  const { id } = req.params;
  const { size, color } = req.query;

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  let query = 'SELECT * FROM stock WHERE product_id = ?';
  const params = [id];

  if (size) {
    query += ' AND LOWER(size) = LOWER(?)';
    params.push(size);
  }
  if (color) {
    query += ' AND LOWER(color) = LOWER(?)';
    params.push(color);
  }

  const stockItems = db.prepare(query).all(...params);

  // Get all available sizes and colors for this product
  const allStock = db.prepare('SELECT DISTINCT size, color, status, quantity FROM stock WHERE product_id = ? ORDER BY size, color').all(id);

  res.json({
    success: true,
    data: {
      product: {
        id: product.id,
        name: product.name,
        sku: product.sku,
        description: product.description,
        price: product.price
      },
      stockItems: stockItems.map(s => ({
        size: s.size,
        color: s.color,
        quantity: s.quantity,
        status: s.status
      })),
      allVariants: allStock.map(s => ({
        size: s.size,
        color: s.color,
        quantity: s.quantity,
        status: s.status
      }))
    }
  });
};
