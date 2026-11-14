// database/test-db.js
// Quick diagnostic script to verify MySQL connectivity and table status.

const db = require('../config/db');

async function testConnection() {
    console.log('Testing MySQL database connection...');
    console.log(`Host: ${process.env.DB_HOST || 'localhost'}`);
    console.log(`User: ${process.env.DB_USER || 'root'}`);
    console.log(`Database: ${process.env.DB_NAME || 'capacity_connect_db'}`);
    console.log(`Port: ${process.env.DB_PORT || 3306}`);
    console.log('----------------------------------------------------');

    try {
        // 1. Test basic connection
        const [result] = await db.query('SELECT 1 + 1 AS connection_test');
        if (result[0].connection_test === 2) {
            console.log('[SUCCESS] Successfully connected to MySQL server!');
        }

        // 2. Check for required tables
        const [tables] = await db.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = ?
        `, [process.env.DB_NAME || 'capacity_connect_db']);

        const existingTables = tables.map(t => t.TABLE_NAME || t.table_name);
        const requiredTables = ['users', 'courses', 'materials', 'enrollments'];

        console.log(`Found ${existingTables.length} tables in database:`, existingTables);

        const missing = requiredTables.filter(t => !existingTables.includes(t));
        if (missing.length === 0) {
            console.log('[SUCCESS] All required tables are present: users, courses, materials, enrollments.');
        } else {
            console.log(`[WARNING] Missing tables: ${missing.join(', ')}`);
            console.log('Please import database/schema.sql into MySQL.');
        }

        process.exit(0);
    } catch (error) {
        console.error('[ERROR] Database connection failed:');
        console.error(`Code: ${error.code}`);
        console.error(`Message: ${error.message}`);
        console.log('\nTroubleshooting tips:');
        console.log('1. Is MySQL Server running? (Check Windows Services or run "net start MySQL80")');
        console.log('2. Check your DB_PASSWORD in .env file.');
        console.log('3. Ensure the database "capacity_connect_db" has been created.');
        process.exit(1);
    }
}

testConnection();
