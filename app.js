// ✅ Import core packages
require('dotenv').config(); // Load .env variables (e.g. JWT_SECRET, PORT)
const express = require('express');
const path = require('path');
const logger = require('morgan');

// ✅ Create express app
const app = express();

// ✅ Middleware
app.use(logger('dev'));        // Log all HTTP requests to console
app.use(express.json());       // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded data

// ✅ Allow CORS (optional, useful if your frontend runs on a different port)
const cors = require('cors');
app.use(cors());

// ✅ Import routes
const customerRoutes = require('./routes/cus_data');
const authRoutes = require('./routes/login');
const userRoutes = require('./routes/users');

// ✅ Base routes
app.use('/api/customers', customerRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);


// ✅ Root endpoint (optional)
app.get('/', (req, res) => {
  res.json({ message: '🚀 Insee Finance Backend is running!' });
});

// ✅ 404 handler (Not Found)
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// ✅ Global error handler
app.use((err, req, res, next) => {
  console.error('🔥 Global Error:', err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

// ✅ Export app (required by bin/www or server.js)
module.exports = app;
