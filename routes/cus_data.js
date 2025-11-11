const express = require('express');
const router = express.Router();
const db = require('../lib/db');
const authenticateToken = require('../middleware/auth');

// 🟢 Get all customers (Protected)
router.get('/', authenticateToken, (req, res) => {
  db.query('SELECT * FROM cus_data', (err, results) => {
    if (err) {
      console.error('❌ Get All Error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

// 🔵 Get single customer by ID (Protected)
router.get('/:id', authenticateToken, (req, res) => {
  db.query('SELECT * FROM cus_data WHERE id = ?', [req.params.id], (err, results) => {
    if (err) {
      console.error('❌ Get by ID Error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (results.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json(results[0]);
  });
});

// 🟠 Create customer (Public - no token required)
router.post('/', (req, res) => {
  const { name, lastname, phone, status, product_detail, installment_details } = req.body;

  const finalStatus = status && status.trim() !== '' ? status : 'pending';
  const productDetailJson = product_detail ? JSON.stringify(product_detail) : JSON.stringify({});
  const installmentDetailsJson = installment_details ? JSON.stringify(installment_details) : JSON.stringify({});

  const sql = `
    INSERT INTO cus_data (name, lastname, phone, status, product_detail, installment_details)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [name, lastname, phone, finalStatus, productDetailJson, installmentDetailsJson],
    (err, result) => {
      if (err) {
        console.error('❌ Insert Error:', err);
        return res.status(500).json({ error: 'Database error' });
      }

      console.log('✅ New Customer Added:', req.body);
      res.status(201).json({
        message: 'Customer created successfully',
        id: result.insertId,
        status: finalStatus
      });
    }
  );
});

// 🟣 Update customer (Protected)
router.put('/:id', authenticateToken, (req, res) => {
  const { name, lastname, phone, status, product_detail, installment_details } = req.body;

  const productDetailJson = product_detail ? JSON.stringify(product_detail) : JSON.stringify({});
  const installmentDetailsJson = installment_details ? JSON.stringify(installment_details) : JSON.stringify({});
  const finalStatus = status && status.trim() !== '' ? status : 'pending';

  const sql = `
    UPDATE cus_data 
    SET name=?, lastname=?, phone=?, status=?, product_detail=?, installment_details=?
    WHERE id=?
  `;

  db.query(
    sql,
    [name, lastname, phone, finalStatus, productDetailJson, installmentDetailsJson, req.params.id],
    (err, result) => {
      if (err) {
        console.error('❌ Update Error:', err);
        return res.status(500).json({ error: 'Database error' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: `Customer with id ${req.params.id} not found` });
      }

      res.json({ message: 'Customer updated successfully', status: finalStatus });
    }
  );
});

// 🔴 Delete customer (Protected)
router.delete('/:id', authenticateToken, (req, res) => {
  const id = req.params.id;

  db.query('DELETE FROM cus_data WHERE id=?', [id], (err, result) => {
    if (err) {
      console.error('❌ Delete Error:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: `Customer with id ${id} not found` });
    }

    res.json({ message: 'Customer deleted successfully' });
  });
});

module.exports = router;
