const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const connectDB = require('./config/db.js');
const authRoutes = require('./routes/authRoutes');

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

// API Routes with injected limiters
app.use('/api', globalLimiter);
app.use('/api/auth', authLimiter, authRoutes);

app.get('/', (req, res) => {
  res.send('Pola Secure API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Secure Server running on port ${PORT}`));