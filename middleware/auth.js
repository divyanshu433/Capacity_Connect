// middleware/auth.js
// Role-based protection middleware to secure routes

// 1. Ensure the user is logged in
const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.user) {
        return next();
    }
    // If not logged in, redirect to login page
    return res.redirect('/login?error=' + encodeURIComponent('Please log in to access this page.'));
};

// 2. Prevent already logged-in users from seeing login/register pages
const isGuest = (req, res, next) => {
    if (req.session && req.session.user) {
        const role = req.session.user.role;
        if (role === 'admin') return res.redirect('/admin/dashboard');
        if (role === 'trainer') return res.redirect('/trainer/dashboard');
        return res.redirect('/student/dashboard');
    }
    return next();
};

// 3. Admin-only guard
const isAdmin = (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'admin') {
        return next();
    }
    return res.status(403).send('Access Denied: Administrator role required.');
};

// 4. Trainer-only guard
const isTrainer = (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'trainer') {
        return next();
    }
    return res.status(403).send('Access Denied: Trainer role required.');
};

// 5. Student-only guard
const isStudent = (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'student') {
        return next();
    }
    return res.status(403).send('Access Denied: Student role required.');
};

module.exports = {
    isAuthenticated,
    isGuest,
    isAdmin,
    isTrainer,
    isStudent
};
