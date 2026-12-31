const express = require('express');
const router = express.Router();
const { createPaymentOrder, verifyPayment } =require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.post("/api/payments/create-order", protect, createPaymentOrder);
router.post("/api/payments/verify", protect, verifyPayment);

module.exports = router;