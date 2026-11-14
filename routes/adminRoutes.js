// routes/adminRoutes.js
// Routes for Administrator Dashboard, User Management, and Course Moderation

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

// Protect all admin routes: User must be authenticated and have the 'admin' role
router.use(isAuthenticated, isAdmin);

// Admin Dashboard (Platform Counts)
router.get('/dashboard', adminController.getDashboard);

// Manage Users
router.get('/users', adminController.getUsers);
router.post('/users/delete/:id', adminController.postDeleteUser);

// Manage Courses
router.get('/courses', adminController.getCourses);
router.post('/courses/delete/:id', adminController.postDeleteCourse);

module.exports = router;
