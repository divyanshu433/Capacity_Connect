// routes/trainerRoutes.js
// Routes for Trainer Dashboard, Course Management, and Learning Materials

const express = require('express');
const router = express.Router();
const trainerController = require('../controllers/trainerController');
const { isAuthenticated, isTrainer } = require('../middleware/auth');

// Protect all trainer routes: User must be authenticated and have the 'trainer' role
router.use(isAuthenticated, isTrainer);

// Trainer Dashboard
router.get('/dashboard', trainerController.getDashboard);

// Course Management (Create, Edit, Delete)
router.get('/course/new', trainerController.getCreateCourse);
router.post('/course/new', trainerController.postCreateCourse);

router.get('/course/edit/:id', trainerController.getEditCourse);
router.post('/course/edit/:id', trainerController.postEditCourse);

router.post('/course/delete/:id', trainerController.postDeleteCourse);

// Learning Materials Management
router.get('/course/:courseId/materials', trainerController.getManageMaterials);
router.post('/course/:courseId/materials/add', trainerController.postAddMaterial);
router.post('/course/:courseId/materials/delete/:materialId', trainerController.postDeleteMaterial);

module.exports = router;
