// database/init-db.js
// Automated script to create the database and all tables from schema.sql

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDatabase() {
    console.log('Connecting to MySQL to initialize database...');

    try {
        // Connect to MySQL server (without specifying DB_NAME yet, in case it doesn't exist)
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
            multipleStatements: true // Allows running all queries in schema.sql in one go
        });

        console.log('[SUCCESS] Connected to MySQL server.');

        // Read schema.sql file
        const schemaPath = path.join(__dirname, 'schema.sql');
        const sql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Executing database/schema.sql...');
        await connection.query(sql);

        console.log('[SUCCESS] Database "capacity_connect_db" and all 4 tables created successfully!');
        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('\n[ERROR] Failed to initialize database:');
        console.error(`Code: ${error.code}`);
        console.error(`Message: ${error.message}`);
        console.log('\nTroubleshooting:');
        console.log('1. Make sure your MySQL service is running.');
        console.log('2. Check that the DB_PASSWORD in your .env file matches your MySQL root password.');
        process.exit(1);
    }
}

initDatabase();
