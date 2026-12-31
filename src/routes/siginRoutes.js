const express = require('express');
const router = express.Router();
const { signinController } = require('../controllers/authController');

router.post('/api/signin', signinController);

module.exports = router;