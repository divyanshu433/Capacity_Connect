// controllers/adminController.js
// Handles Administrator operations: Platform Statistics, User Directory, and Course Moderation

const db = require('../config/db');

// 1. Admin Dashboard: Calculate platform metrics
exports.getDashboard = async (req, res) => {
    try {
        // Fetch all platform counts concurrently using Promise.all
        const [
            [totalUsersResult],
            [totalTrainersResult],
            [totalStudentsResult],
            [totalCoursesResult],
            [totalEnrollmentsResult]
        ] = await Promise.all([
            db.query('SELECT COUNT(*) AS count FROM users'),
            db.query("SELECT COUNT(*) AS count FROM users WHERE role = 'trainer'"),
            db.query("SELECT COUNT(*) AS count FROM users WHERE role = 'student'"),
            db.query('SELECT COUNT(*) AS count FROM courses'),
            db.query('SELECT COUNT(*) AS count FROM enrollments')
        ]);

        const stats = {
            totalUsers: totalUsersResult[0].count,
            totalTrainers: totalTrainersResult[0].count,
            totalStudents: totalStudentsResult[0].count,
            totalCourses: totalCoursesResult[0].count,
            totalEnrollments: totalEnrollmentsResult[0].count
        };

        res.render('admin/dashboard', {
            title: 'Admin Dashboard',
            stats
        });
    } catch (err) {
        console.error('Admin dashboard error:', err);
        res.status(500).send('Database error calculating administrative statistics.');
    }
};

// 2. View All Registered Users
exports.getUsers = async (req, res) => {
    const success = req.query.success || null;
    const error = req.query.error || null;

    try {
        const [users] = await db.query(
            'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
        );

        res.render('admin/users', {
            title: 'Manage Users',
            users,
            currentAdminId: req.session.user.id,
            success,
            error
        });
    } catch (err) {
        console.error('Admin get users error:', err);
        res.status(500).send('Database error fetching users list.');
    }
};

// 3. Delete a User
exports.postDeleteUser = async (req, res) => {
    const userIdToDelete = parseInt(req.params.id);
    const currentAdminId = req.session.user.id;

    // Security Check: Admin cannot delete their own active account
    if (userIdToDelete === currentAdminId) {
        return res.redirect('/admin/users?error=' + encodeURIComponent('You cannot delete your own active administrator account.'));
    }

    try {
        // Delete user (Cascades in MySQL will automatically delete courses, materials, and enrollments)
        const [result] = await db.query('DELETE FROM users WHERE id = ?', [userIdToDelete]);

        if (result.affectedRows === 0) {
            return res.redirect('/admin/users?error=' + encodeURIComponent('User not found.'));
        }

        res.redirect('/admin/users?success=' + encodeURIComponent('User account deleted successfully.'));
    } catch (err) {
        console.error('Delete user error:', err);
        res.redirect('/admin/users?error=' + encodeURIComponent('Failed to delete user.'));
    }
};

// 4. View All Courses on Platform
exports.getCourses = async (req, res) => {
    const success = req.query.success || null;
    const error = req.query.error || null;

    try {
        const [courses] = await db.query(`
            SELECT 
                c.id,
                c.title,
                c.description,
                c.created_at,
                u.name AS trainer_name,
                u.email AS trainer_email,
                COUNT(DISTINCT e.id) AS student_count,
                COUNT(DISTINCT m.id) AS material_count
            FROM courses c
            JOIN users u ON c.trainer_id = u.id
            LEFT JOIN enrollments e ON c.id = e.course_id
            LEFT JOIN materials m ON c.id = m.course_id
            GROUP BY c.id
            ORDER BY c.created_at DESC
        `);

        res.render('admin/courses', {
            title: 'Manage All Courses',
            courses,
            success,
            error
        });
    } catch (err) {
        console.error('Admin get courses error:', err);
        res.status(500).send('Database error fetching courses list.');
    }
};

// 5. Delete a Course
exports.postDeleteCourse = async (req, res) => {
    const courseId = req.params.id;

    try {
        const [result] = await db.query('DELETE FROM courses WHERE id = ?', [courseId]);

        if (result.affectedRows === 0) {
            return res.redirect('/admin/courses?error=' + encodeURIComponent('Course not found.'));
        }

        res.redirect('/admin/courses?success=' + encodeURIComponent('Course removed from platform successfully.'));
    } catch (err) {
        console.error('Admin delete course error:', err);
        res.redirect('/admin/courses?error=' + encodeURIComponent('Failed to delete course.'));
    }
};
