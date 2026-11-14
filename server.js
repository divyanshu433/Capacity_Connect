// server.js
// Main entry point for the Capacity Connect LMS application

const express = require('express');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

// Import Route Handlers
const authRoutes = require('./routes/authRoutes');
const trainerRoutes = require('./routes/trainerRoutes');
const studentRoutes = require('./routes/studentRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Setup EJS View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 2. Middleware: Static files and body parsing
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true })); // Parse HTML form submissions
app.use(express.json());                         // Parse JSON payloads

// 3. Middleware: Express Session
app.use(session({
    secret: process.env.SESSION_SECRET || 'capacity_connect_secret_key_2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 // 1 day session lifetime
    }
}));

// 4. Middleware: Make user session data available to all EJS templates
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

// 5. Mount Module Routes
app.use('/', authRoutes);             // /login, /register, /logout
app.use('/trainer', trainerRoutes);   // Trainer Dashboard, Course CRUD, Material Management
app.use('/student', studentRoutes);   // Student Dashboard, Course Catalog, Course Learning Room
app.use('/admin', adminRoutes);       // Admin Dashboard, User Directory, Course Moderation

// 6. Home Route
app.get('/', (req, res) => {
    res.render('index', { title: 'Home' });
});

// 7. 404 Not Found Handler
app.use((req, res) => {
    res.status(404).render('index', {
        title: 'Page Not Found',
        error: 'The requested page does not exist.'
    });
});

// 8. Start Server
app.listen(PORT, () => {
    console.log('====================================================');
    console.log(` CAPACITY CONNECT LMS SERVER IS RUNNING`);
    console.log(` URL: http://localhost:${PORT}`);
    console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('====================================================');
});
