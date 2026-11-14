// routes/studentRoutes.js
// Routes for Student Dashboard, Course Catalog, and Learning View

const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { isAuthenticated, isStudent } = require('../middleware/auth');

// Protect all student routes: User must be authenticated and have the 'student' role
router.use(isAuthenticated, isStudent);

// Student Dashboard (Enrolled courses)
router.get('/dashboard', studentController.getDashboard);

// Course Catalog (Browse all courses)
router.get('/browse', studentController.getBrowseCourses);

// Enroll in a Course (POST)
router.post('/enroll/:courseId', studentController.postEnrollCourse);

// Course Learning View (Study room with material links)
router.get('/course/:id', studentController.getCourseView);

module.exports = router;
