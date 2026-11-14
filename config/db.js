// config/db.js
// Database connection pool setup using mysql2 with Promise support for async/await.

const mysql = require('mysql2/promise');
require('dotenv').config();

// Create a connection pool to reuse connections instead of creating a new one per request.
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'capacity_connect_db',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;
