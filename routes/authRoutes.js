// routes/authRoutes.js
// Routes for Authentication (Login, Register, Logout)

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isGuest } = require('../middleware/auth');

// Login routes (Guest only)
router.get('/login', isGuest, authController.getLogin);
router.post('/login', isGuest, authController.postLogin);

// Registration routes (Guest only)
router.get('/register', isGuest, authController.getRegister);
router.post('/register', isGuest, authController.postRegister);

// Logout route
router.get('/logout', authController.logout);

module.exports = router;
