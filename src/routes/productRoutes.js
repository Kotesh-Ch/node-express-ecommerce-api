const express = require('express');
const router = express.Router();
const { getAllProducts, filterProducts } = require('../controllers/productController');

router.get('/api/products', getAllProducts);

router.get("/api/products/search", filterProducts);

module.exports = router;