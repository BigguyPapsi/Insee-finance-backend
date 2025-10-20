let mysql = require('mysql');
let connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'insee_finance_db'
});

connection.connect((err) => {
    if (!!err) {
        console.log('Error connecting to database:', err);
    } else {
        console.log('Connected to database successfully.');}
});

module.exports = connection;