
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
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
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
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

// 4. Rate Limiting Configurations
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { message: 'Too many requests from this IP, please try again after 15 minutes.' }
});

const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 15, // 15 attempts per hour per IP
  message: { message: 'Too many authentication attempts from this IP. Account locked for 1 hour.' }
});

// API Routes with injected limiters (globalLimiter must be defined before this point)
app.use('/api', globalLimiter);
app.use('/api/auth', authLimiter, authRoutes);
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
