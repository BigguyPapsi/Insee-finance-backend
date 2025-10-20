let express = require('express');
let router = express.Router();
let dbCon = require('../lib/db');

router.get('/', (req, res, next) => {
    dbCon.query('SELECT * FROM cus_data ODER BY id desc', (err, rows) => {
        if (err) {
            req.flash('error', err);
            res.render('cus_data', { data: '' });
        } else {
            res.render('cus_data', { data: rows });
        }   
    })
})

module.exports = router;