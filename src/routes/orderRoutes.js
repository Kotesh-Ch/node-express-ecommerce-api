const express = require('express');
const router = express.Router();
const { placeOrder, getOrders } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

router.post('/api/orders', protect, placeOrder);
router.get('/api/orders', protect, getOrders);


module.exports = router;
