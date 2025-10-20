const express = require('express');
const router = express.Router();
const db = require('../lib/db');

// 🟢 Get all customers
router.get('/', (req, res) => {
  db.query('SELECT * FROM cus_data', (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// 🔵 Get single customer by ID
router.get('/:id', (req, res) => {
  db.query('SELECT * FROM cus_data WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json(results[0]);
  });
});

// 🟡 Create new customer
router.post('/', (req, res) => {
  const { name, lastname, phone, product_info } = req.body;

  // Ensure product_info is stored as JSON
  const jsonData = JSON.stringify(product_info);

  db.query(
    'INSERT INTO cus_data (name, lastname, phone, product_info) VALUES (?, ?, ?, ?)',
    [name, lastname, phone, jsonData],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.status(201).json({ message: 'Customer created', id: result.insertId });
    }
  );
});

// 🟠 Update customer
router.put('/:id', (req, res) => {
  const { name, lastname, phone, product_info } = req.body;
  const jsonData = JSON.stringify(product_info);

  db.query(
    'UPDATE cus_data SET name=?, lastname=?, phone=?, product_info=? WHERE id=?',
    [name, lastname, phone, jsonData, req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });

      // Check if any row was actually updated
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: `Customer with id ${req.params.id} not found` });
      }

      res.json({ message: 'Customer updated successfully' });
    }
  );
});

// 🔴 Delete customer
router.delete('/:id', (req, res) => {
  const id = req.params.id;

  db.query('DELETE FROM cus_data WHERE id=?', [id], (err, result) => {
    if (err) return res.status(500).json({ error: err });

    // Check if any row was deleted
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: `Customer with id ${id} not found` });
    }

    res.json({ message: 'Customer deleted successfully' });
  });
});


module.exports = router;
