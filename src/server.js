const express = require('express');
const { connectDB } = require('../config/database');
const { config } = require("../config/index");
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const signupRoutes = require('./routes/sigupRoutes');
const signinRoutes  = require('./routes/siginRoutes');
const profileRoutes = require('./routes/profileRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const cors = require('cors');
const webhookRoutes = require('./routes/webhookRoutes');

const app = express();

const allowedOrigins = [
  'http://127.0.0.1:5500',
  'https://node-express-ecommerce-api.netlify.app'
];

app.use(cors({
  origin: allowedOrigins
}));

app.use('/api/webhooks', webhookRoutes);
app.use(express.json());
app.use(cors());
connectDB();

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'E-commerce Backend is Running Successfully!',
    status: 'success'
  });
});

app.use(productRoutes);
app.use(orderRoutes);
app.use(signupRoutes);
app.use(signinRoutes);
app.use(profileRoutes);
app.use(paymentRoutes);

app.listen(config.port, () => {
    console.log(`Server running successfully ${config.port}`);
})
