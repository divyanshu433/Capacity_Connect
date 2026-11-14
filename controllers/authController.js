// controllers/authController.js
// Handles User Authentication: Registration, Login, and Logout

const bcrypt = require('bcryptjs');
const db = require('../config/db');

// Render Login Page
exports.getLogin = (req, res) => {
    const error = req.query.error || null;
    const success = req.query.success || null;
    res.render('auth/login', { title: 'Login', error, success });
};

// Process Login Form Submission
exports.postLogin = async (req, res) => {
    const { email, password } = req.body;

    // 1. Basic validation
    if (!email || !password) {
        return res.render('auth/login', {
            title: 'Login',
            error: 'Please fill in both email and password.',
            success: null
        });
    }

    try {
        // 2. Fetch user from database using parameterized query (prevents SQL injection)
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);
        
        if (rows.length === 0) {
            return res.render('auth/login', {
                title: 'Login',
                error: 'Invalid email or password.',
                success: null
            });
        }

        const user = rows[0];

        // 3. Verify password with bcrypt
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.render('auth/login', {
                title: 'Login',
                error: 'Invalid email or password.',
                success: null
            });
        }

        // 4. Save user details in server session (excluding password)
        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        // 5. Role-based redirect to dedicated dashboard
        if (user.role === 'admin') {
            return res.redirect('/admin/dashboard');
        } else if (user.role === 'trainer') {
            return res.redirect('/trainer/dashboard');
        } else {
            return res.redirect('/student/dashboard');
        }

    } catch (error) {
        console.error('Login error:', error);
        return res.render('auth/login', {
            title: 'Login',
            error: 'An unexpected server error occurred. Please try again.',
            success: null
        });
    }
};

// Render Register Page
exports.getRegister = (req, res) => {
    const error = req.query.error || null;
    res.render('auth/register', { title: 'Register', error });
};

// Process Registration Form Submission
exports.postRegister = async (req, res) => {
    const { name, email, password, role } = req.body;

    // 1. Validate required fields
    if (!name || !email || !password || !role) {
        return res.render('auth/register', {
            title: 'Register',
            error: 'All fields are required.'
        });
    }

    // 2. SECURITY CHECK: Public registration can NEVER register as admin
    const allowedRoles = ['student', 'trainer'];
    const sanitizedRole = allowedRoles.includes(role.toLowerCase()) ? role.toLowerCase() : 'student';

    try {
        // 3. Check if email is already in use
        const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
        if (existing.length > 0) {
            return res.render('auth/register', {
                title: 'Register',
                error: 'An account with this email already exists. Please log in.'
            });
        }

        // 4. Hash the password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // 5. Insert new user into database
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name.trim(), email.trim().toLowerCase(), hashedPassword, sanitizedRole]
        );

        // 6. Automatically log the user in after registration
        req.session.user = {
            id: result.insertId,
            name: name.trim(),
            email: email.trim().toLowerCase(),
            role: sanitizedRole
        };

        // 7. Redirect to their new role-based dashboard
        if (sanitizedRole === 'trainer') {
            return res.redirect('/trainer/dashboard');
        } else {
            return res.redirect('/student/dashboard');
        }

    } catch (error) {
        console.error('Registration error:', error);
        return res.render('auth/register', {
            title: 'Register',
            error: 'Database error occurred during registration. Please try again.'
        });
    }
};

// Process Logout
exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Session destroy error:', err);
        }
        res.redirect('/login?success=' + encodeURIComponent('You have been successfully logged out.'));
    });
};
