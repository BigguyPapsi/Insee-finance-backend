var express = require('express');
var router = express.Router();

/* GET home page. */
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({ message: 'Welcome to the API' }); // ✅ use numeric status code
});

module.exports = router;

