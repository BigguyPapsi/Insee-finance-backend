// routes/login.js
const express = require("express");
const router = express.Router();
const db = require("../lib/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const SECRET_KEY = process.env.JWT_SECRET;

// Register
router.post("/register", async (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password)
    return res.status(400).json({ error: "Phone and password are required" });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.query(
      "INSERT INTO login (phone, password) VALUES (?, ?)",
      [phone, hashedPassword],
      (err) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY")
            return res.status(400).json({ error: "Phone already registered" });
          console.error("DB Error:", err);
          return res.status(500).json({ error: "Database error" });
        }
        res.status(201).json({ message: "User registered successfully" });
      }
    );
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

// Login -> return JWT token
router.post("/login", (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password)
    return res.status(400).json({ error: "Phone and password are required" });

  db.query(
    "SELECT * FROM login WHERE phone = ?",
    [phone],
    async (err, results) => {
      if (err) return res.status(500).json({ error: "Database error" });
      if (results.length === 0)
        return res.status(401).json({ error: "Invalid phone or password" });

      const user = results[0];
      const match = await bcrypt.compare(password, user.password);
      if (!match)
        return res.status(401).json({ error: "Invalid phone or password" });

      if (!SECRET_KEY) {
        console.error("❌ JWT_SECRET is missing. Please set it in .env");
      }

      // const token = jwt.sign({ id: user.id, phone: user.phone }, SECRET_KEY, { expiresIn: '1h' });
      const token = jwt.sign(
        { id: user.id, phone: user.phone },
        SECRET_KEY, // must be from process.env.JWT_SECRET
        { expiresIn: "1h" }
      );
      res.json({
        message: "Login successful",
        token,
        user: { id: user.id, phone: user.phone },
      });
    }
  );
});

module.exports = router;
