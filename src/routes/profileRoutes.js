const express = require('express');
const router = express.Router();
const { profileController } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.get('/api/profile', protect, profileController);

module.exports = router;