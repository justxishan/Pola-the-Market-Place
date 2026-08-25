const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db.js');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const farmerRoutes = require('./routes/farmerRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const customerRoutes = require('./routes/customerRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// 1. Security Headers (Helmet)
app.use(helmet());

// 2. Strict CORS Configuration
app.use(cors({
  origin: 'http://localhost:5173', // Vite default port
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true
}));

// 3. Payload Size Limiting (Protects against large payload attacks)
app.use(express.json({ limit: '10kb' }));

// Batch 4 — Serve locally-stored uploads (product images, verification
// documents) at the same /uploads/... path prefix middlewares/upload.js
// builds URLs with. Multipart upload bodies never pass through
// express.json() above — multer parses those directly off the request
// stream in each upload route.
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect Database
connectDB();

// No IP-based rate limiting: globalLimiter and authLimiter (express-rate-limit)
// have been removed entirely, per project decision. No requests are blocked
// by IP anymore, on /api/auth or anywhere else.
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/farmers', farmerRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/notifications', notificationRoutes);
// Admin Portal Batch 5 — first Admin route mount. AdminLogin.jsx needs no
// entry here of its own: it already calls the existing role-agnostic
// POST /api/auth/login under authRoutes above.
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.send('Pola Secure API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Secure Server running on port ${PORT}`));
