// controllers/trainerController.js
// Handles Trainer operations: Course CRUD and Learning Material Links

const db = require('../config/db');

// 1. Trainer Dashboard: List only courses created by the logged-in trainer
exports.getDashboard = async (req, res) => {
    const trainerId = req.session.user.id;
    const success = req.query.success || null;
    const error = req.query.error || null;

    try {
        // Query trainer's courses along with counts of enrolled students and materials
        const [courses] = await db.query(`
            SELECT 
                c.id, 
                c.title, 
                c.description, 
                c.created_at,
                COUNT(DISTINCT e.id) AS student_count,
                COUNT(DISTINCT m.id) AS material_count
            FROM courses c
            LEFT JOIN enrollments e ON c.id = e.course_id
            LEFT JOIN materials m ON c.id = m.course_id
            WHERE c.trainer_id = ?
            GROUP BY c.id
            ORDER BY c.created_at DESC
        `, [trainerId]);

        res.render('trainer/dashboard', {
            title: 'Trainer Dashboard',
            courses,
            success,
            error
        });
    } catch (err) {
        console.error('Trainer dashboard error:', err);
        res.status(500).send('Database error loading trainer dashboard.');
    }
};

// 2. Render Create Course Form
exports.getCreateCourse = (req, res) => {
    res.render('trainer/course-form', {
        title: 'Create New Course',
        isEdit: false,
        course: {},
        error: null
    });
};

// 3. Process Create Course Form
exports.postCreateCourse = async (req, res) => {
    const trainerId = req.session.user.id;
    const { title, description } = req.body;

    if (!title || title.trim() === '') {
        return res.render('trainer/course-form', {
            title: 'Create New Course',
            isEdit: false,
            course: { description },
            error: 'Course title is required.'
        });
    }

    try {
        await db.query(
            'INSERT INTO courses (trainer_id, title, description) VALUES (?, ?, ?)',
            [trainerId, title.trim(), description ? description.trim() : '']
        );

        res.redirect('/trainer/dashboard?success=' + encodeURIComponent('Course created successfully!'));
    } catch (err) {
        console.error('Create course error:', err);
        res.render('trainer/course-form', {
            title: 'Create New Course',
            isEdit: false,
            course: { title, description },
            error: 'Failed to create course. Please try again.'
        });
    }
};

// 4. Render Edit Course Form (With strict ownership check)
exports.getEditCourse = async (req, res) => {
    const trainerId = req.session.user.id;
    const courseId = req.params.id;

    try {
        const [rows] = await db.query(
            'SELECT * FROM courses WHERE id = ? AND trainer_id = ?',
            [courseId, trainerId]
        );

        if (rows.length === 0) {
            return res.redirect('/trainer/dashboard?error=' + encodeURIComponent('Course not found or unauthorized.'));
        }

        res.render('trainer/course-form', {
            title: 'Edit Course',
            isEdit: true,
            course: rows[0],
            error: null
        });
    } catch (err) {
        console.error('Get edit course error:', err);
        res.redirect('/trainer/dashboard?error=' + encodeURIComponent('Database error.'));
    }
};

// 5. Process Edit Course Form (With strict ownership check)
exports.postEditCourse = async (req, res) => {
    const trainerId = req.session.user.id;
    const courseId = req.params.id;
    const { title, description } = req.body;

    if (!title || title.trim() === '') {
        return res.render('trainer/course-form', {
            title: 'Edit Course',
            isEdit: true,
            course: { id: courseId, title, description },
            error: 'Course title is required.'
        });
    }

    try {
        const [result] = await db.query(
            'UPDATE courses SET title = ?, description = ? WHERE id = ? AND trainer_id = ?',
            [title.trim(), description ? description.trim() : '', courseId, trainerId]
        );

        if (result.affectedRows === 0) {
            return res.redirect('/trainer/dashboard?error=' + encodeURIComponent('Update failed or unauthorized.'));
        }

        res.redirect('/trainer/dashboard?success=' + encodeURIComponent('Course updated successfully!'));
    } catch (err) {
        console.error('Update course error:', err);
        res.render('trainer/course-form', {
            title: 'Edit Course',
            isEdit: true,
            course: { id: courseId, title, description },
            error: 'Failed to update course.'
        });
    }
};

// 6. Delete Course (Strict ownership check; ON DELETE CASCADE handles materials/enrollments)
exports.postDeleteCourse = async (req, res) => {
    const trainerId = req.session.user.id;
    const courseId = req.params.id;

    try {
        const [result] = await db.query(
            'DELETE FROM courses WHERE id = ? AND trainer_id = ?',
            [courseId, trainerId]
        );

        if (result.affectedRows === 0) {
            return res.redirect('/trainer/dashboard?error=' + encodeURIComponent('Cannot delete: course not found or unauthorized.'));
        }

        res.redirect('/trainer/dashboard?success=' + encodeURIComponent('Course deleted successfully.'));
    } catch (err) {
        console.error('Delete course error:', err);
        res.redirect('/trainer/dashboard?error=' + encodeURIComponent('Failed to delete course.'));
    }
};

// 7. Manage Materials: View course materials and add-material form
exports.getManageMaterials = async (req, res) => {
    const trainerId = req.session.user.id;
    const courseId = req.params.courseId;
    const success = req.query.success || null;
    const error = req.query.error || null;

    try {
        // Verify this course belongs to the current trainer
        const [courses] = await db.query(
            'SELECT * FROM courses WHERE id = ? AND trainer_id = ?',
            [courseId, trainerId]
        );

        if (courses.length === 0) {
            return res.redirect('/trainer/dashboard?error=' + encodeURIComponent('Course not found or unauthorized.'));
        }

        // Fetch all existing materials for this course
        const [materials] = await db.query(
            'SELECT * FROM materials WHERE course_id = ? ORDER BY created_at ASC',
            [courseId]
        );

        res.render('trainer/materials', {
            title: `Materials - ${courses[0].title}`,
            course: courses[0],
            materials,
            success,
            error
        });
    } catch (err) {
        console.error('Get materials error:', err);
        res.redirect('/trainer/dashboard?error=' + encodeURIComponent('Database error loading materials.'));
    }
};

// 8. Add Material URL to Course
exports.postAddMaterial = async (req, res) => {
    const trainerId = req.session.user.id;
    const courseId = req.params.courseId;
    const { title, url } = req.body;

    if (!title || !url || title.trim() === '' || url.trim() === '') {
        return res.redirect(`/trainer/course/${courseId}/materials?error=` + encodeURIComponent('Please provide both material title and a valid URL.'));
    }

    try {
        // Verify ownership
        const [courses] = await db.query(
            'SELECT id FROM courses WHERE id = ? AND trainer_id = ?',
            [courseId, trainerId]
        );

        if (courses.length === 0) {
            return res.redirect('/trainer/dashboard?error=' + encodeURIComponent('Unauthorized action.'));
        }

        // Insert material link
        await db.query(
            'INSERT INTO materials (course_id, title, url) VALUES (?, ?, ?)',
            [courseId, title.trim(), url.trim()]
        );

        res.redirect(`/trainer/course/${courseId}/materials?success=` + encodeURIComponent('Material link added successfully!'));
    } catch (err) {
        console.error('Add material error:', err);
        res.redirect(`/trainer/course/${courseId}/materials?error=` + encodeURIComponent('Failed to add material.'));
    }
};

// 9. Delete Material URL
exports.postDeleteMaterial = async (req, res) => {
    const trainerId = req.session.user.id;
    const courseId = req.params.courseId;
    const materialId = req.params.materialId;

    try {
        // Verify that the material belongs to this course AND this course belongs to the current trainer
        const [rows] = await db.query(`
            SELECT m.id 
            FROM materials m 
            JOIN courses c ON m.course_id = c.id 
            WHERE m.id = ? AND c.id = ? AND c.trainer_id = ?
        `, [materialId, courseId, trainerId]);

        if (rows.length === 0) {
            return res.redirect(`/trainer/course/${courseId}/materials?error=` + encodeURIComponent('Unauthorized or material not found.'));
        }

        // Delete the material
        await db.query('DELETE FROM materials WHERE id = ?', [materialId]);

        res.redirect(`/trainer/course/${courseId}/materials?success=` + encodeURIComponent('Material removed successfully.'));
    } catch (err) {
        console.error('Delete material error:', err);
        res.redirect(`/trainer/course/${courseId}/materials?error=` + encodeURIComponent('Failed to delete material.'));
    }
};
