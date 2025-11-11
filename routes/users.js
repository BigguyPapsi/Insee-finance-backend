const express = require('express');
const router = express.Router();
const db = require('../lib/db');
const jwt = require('jsonwebtoken');

// 🛡 Middleware: Authenticate JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Expect "Bearer <token>"

  if (!token) return res.status(401).json({ error: 'Access denied, token missing' });

  jwt.verify(token, 'insee_secret', (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user; // store user info from token
    next();
  });
}

// 🟢 Get all users (requires token)
router.get('/', authenticateToken, (req, res) => {
  db.query('SELECT id, phone FROM login', (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// 🔵 Get user by ID (requires token)
router.get('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  db.query('SELECT id, phone FROM login WHERE id = ?', [id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(results[0]);
  });
});

module.exports = router;
