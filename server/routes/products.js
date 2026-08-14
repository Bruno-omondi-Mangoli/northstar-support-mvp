const express = require('express');
const router = express.Router();
const { getProducts, getProductStock } = require('../controllers/productController');

router.get('/', getProducts);
router.get('/:id/stock', getProductStock);

module.exports = router;
