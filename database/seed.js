// database/seed.js
// Script to create the initial Administrator account with dynamically hashed bcrypt password.

const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function seedAdmin() {
    console.log('--- Starting Admin Seed Script ---');

    const adminName = 'System Admin';
    const adminEmail = 'admin@capacityconnect.com';
    const rawPassword = 'Admin@123';
    const role = 'admin';

    try {
        // 1. Generate real bcrypt salt and hash
        console.log(`Generating secure bcrypt hash for password...`);
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(rawPassword, saltRounds);

        // 2. Check if the admin account already exists
        const [existing] = await db.query('SELECT id, email FROM users WHERE email = ?', [adminEmail]);

        if (existing.length > 0) {
            // Update the existing admin's password and role
            await db.query(
                'UPDATE users SET name = ?, password = ?, role = ? WHERE email = ?',
                [adminName, hashedPassword, role, adminEmail]
            );
            console.log(`[SUCCESS] Admin account (${adminEmail}) already existed and has been updated.`);
        } else {
            // Insert new admin user
            await db.query(
                'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
                [adminName, adminEmail, hashedPassword, role]
            );
            console.log(`[SUCCESS] Admin account created successfully!`);
        }

        console.log('----------------------------------------------------');
        console.log(`Role:     ${role}`);
        console.log(`Email:    ${adminEmail}`);
        console.log(`Password: ${rawPassword}`);
        console.log('----------------------------------------------------');
        process.exit(0);
    } catch (error) {
        console.error('[ERROR] Failed to seed admin account:', error.message);
        if (error.code === 'ER_NO_SUCH_TABLE') {
            console.error('Hint: Make sure you ran database/schema.sql first to create the tables!');
        } else if (error.code === 'ECONNREFUSED') {
            console.error('Hint: MySQL server is not running or port 3306 is not accessible.');
        }
        process.exit(1);
    }
}

seedAdmin();
