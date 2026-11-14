// controllers/studentController.js
// Handles Student operations: Course Catalog, Enrollment, and Learning Material View

const db = require('../config/db');

// 1. Student Dashboard: View all courses the student is currently enrolled in
exports.getDashboard = async (req, res) => {
    const studentId = req.session.user.id;
    const success = req.query.success || null;
    const error = req.query.error || null;

    try {
        const [enrolledCourses] = await db.query(`
            SELECT 
                c.id,
                c.title,
                c.description,
                u.name AS trainer_name,
                e.enrolled_at,
                COUNT(DISTINCT m.id) AS material_count
            FROM enrollments e
            JOIN courses c ON e.course_id = c.id
            JOIN users u ON c.trainer_id = u.id
            LEFT JOIN materials m ON c.id = m.course_id
            WHERE e.student_id = ?
            GROUP BY c.id, e.enrolled_at
            ORDER BY e.enrolled_at DESC
        `, [studentId]);

        res.render('student/dashboard', {
            title: 'My Enrolled Courses',
            courses: enrolledCourses,
            success,
            error
        });
    } catch (err) {
        console.error('Student dashboard error:', err);
        res.status(500).send('Database error loading student dashboard.');
    }
};

// 2. Browse Courses: View all available courses on the platform
exports.getBrowseCourses = async (req, res) => {
    const studentId = req.session.user.id;
    const success = req.query.success || null;
    const error = req.query.error || null;

    try {
        // Query all courses, joining trainer name, material count, and checking if student is already enrolled
        const [courses] = await db.query(`
            SELECT 
                c.id,
                c.title,
                c.description,
                c.created_at,
                u.name AS trainer_name,
                COUNT(DISTINCT m.id) AS material_count,
                (SELECT COUNT(*) FROM enrollments WHERE student_id = ? AND course_id = c.id) AS is_enrolled
            FROM courses c
            JOIN users u ON c.trainer_id = u.id
            LEFT JOIN materials m ON c.id = m.course_id
            GROUP BY c.id
            ORDER BY c.created_at DESC
        `, [studentId]);

        res.render('student/browse', {
            title: 'Browse Courses',
            courses,
            success,
            error
        });
    } catch (err) {
        console.error('Browse courses error:', err);
        res.status(500).send('Database error loading course catalog.');
    }
};

// 3. Process Course Enrollment (With Database Duplicate Constraint Protection)
exports.postEnrollCourse = async (req, res) => {
    const studentId = req.session.user.id;
    const courseId = req.params.courseId;

    try {
        // Verify course exists
        const [courseRows] = await db.query('SELECT title FROM courses WHERE id = ?', [courseId]);
        if (courseRows.length === 0) {
            return res.redirect('/student/browse?error=' + encodeURIComponent('Course does not exist.'));
        }

        const courseTitle = courseRows[0].title;

        // Insert enrollment record
        // The UNIQUE KEY (student_id, course_id) in MySQL prevents duplicate records
        await db.query(
            'INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)',
            [studentId, courseId]
        );

        res.redirect('/student/dashboard?success=' + encodeURIComponent(`You have successfully enrolled in "${courseTitle}"!`));
    } catch (err) {
        // Handle duplicate enrollment gracefully (MySQL error code ER_DUP_ENTRY = 1062)
        if (err.code === 'ER_DUP_ENTRY' || err.errno === 1062) {
            return res.redirect('/student/dashboard?error=' + encodeURIComponent('You are already enrolled in this course.'));
        }

        console.error('Enrollment error:', err);
        res.redirect('/student/browse?error=' + encodeURIComponent('Enrollment failed due to a database error.'));
    }
};

// 4. Course Learning View: Access study materials (Protected: Student must be enrolled)
exports.getCourseView = async (req, res) => {
    const studentId = req.session.user.id;
    const courseId = req.params.id;

    try {
        // Security Check: Verify that the student is actually enrolled in this course
        const [enrollment] = await db.query(`
            SELECT 
                c.id,
                c.title,
                c.description,
                u.name AS trainer_name,
                u.email AS trainer_email,
                e.enrolled_at
            FROM enrollments e
            JOIN courses c ON e.course_id = c.id
            JOIN users u ON c.trainer_id = u.id
            WHERE e.student_id = ? AND e.course_id = ?
        `, [studentId, courseId]);

        if (enrollment.length === 0) {
            return res.redirect('/student/browse?error=' + encodeURIComponent('You must enroll in this course first to access its materials.'));
        }

        // Fetch all learning materials for this course
        const [materials] = await db.query(
            'SELECT id, title, url, created_at FROM materials WHERE course_id = ? ORDER BY created_at ASC',
            [courseId]
        );

        res.render('student/course-view', {
            title: enrollment[0].title,
            course: enrollment[0],
            materials
        });
    } catch (err) {
        console.error('Course view error:', err);
        res.redirect('/student/dashboard?error=' + encodeURIComponent('Database error accessing course.'));
    }
};
