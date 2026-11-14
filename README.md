# CAPACITY CONNECT - Learning Management System (LMS)

A lightweight, role-based Learning Management System designed for college mini projects. Built with **Node.js, Express.js, EJS, MySQL, and Bootstrap 5** following the **Model-View-Controller (MVC)** architectural pattern.

---

## 1. Project Overview & Role Capabilities

| Role | Key Features & Workflow |
| :--- | :--- |
| **Administrator** | • View system-wide statistics (Total Users, Trainers, Students, Courses, Enrollments)<br>• Access complete User Directory with role badges<br>• Moderate and delete inappropriate courses or accounts |
| **Trainer** | • Dedicated Trainer Dashboard showing own courses and enrolled student counts<br>• Full Course CRUD (Create, Edit, Delete own courses)<br>• Attach and manage learning resource URLs (YouTube videos, Google Drive, PDFs, Docs) |
| **Student** | • Browse all available courses published across the platform<br>• One-click course enrollment (with duplicate prevention)<br>• Access dedicated Course Learning Rooms with all attached resource links |

---

## 2. Technology Stack

- **Backend:** Node.js, Express.js
- **View Engine:** EJS (Embedded JavaScript templates)
- **Database:** MySQL (using `mysql2/promise` with Connection Pooling and `async/await`)
- **Authentication & Security:** `bcryptjs` (salted password hashing), `express-session` (server-side sessions), Role-guard Middleware
- **Frontend / Styling:** Bootstrap 5 (Responsive UI), Bootstrap Icons

---

## 3. Project Directory Structure (MVC Pattern)

```
Capacity Connect/
├── config/
│   └── db.js                 # MySQL2 connection pool setup
├── controllers/
│   ├── authController.js     # User registration, login, and logout
│   ├── trainerController.js  # Trainer course CRUD and materials management
│   ├── studentController.js  # Course catalog, enrollment, and study room
│   └── adminController.js    # System metrics, user and course moderation
├── database/
│   ├── schema.sql            # Table definitions with cascading foreign keys
│   ├── init-db.js            # Automated script to initialize the database
│   ├── test-db.js            # Diagnostic connection and table verifier
│   └── seed.js               # Dynamic bcrypt administrator seeding script
├── middleware/
│   └── auth.js               # Route guards: isAuthenticated, isAdmin, isTrainer, isStudent
├── public/
│   └── css/
│       └── style.css         # Custom application styles
├── routes/
│   ├── authRoutes.js         # /login, /register, /logout
│   ├── trainerRoutes.js      # /trainer/*
│   ├── studentRoutes.js      # /student/*
│   └── adminRoutes.js        # /admin/*
├── views/
│   ├── partials/
│   │   ├── header.ejs        # Dynamic role-aware navigation bar
│   │   └── footer.ejs        # Bootstrap JS bundle & footer
│   ├── auth/
│   │   ├── login.ejs
│   │   └── register.ejs      # Public registration restricted to Student/Trainer
│   ├── trainer/
│   │   ├── dashboard.ejs     # Created courses with metric counts
│   │   ├── course-form.ejs   # Unified course creation & edit form
│   │   └── materials.ejs     # Add/delete learning material URLs
│   ├── student/
│   │   ├── dashboard.ejs     # Enrolled courses list
│   │   ├── browse.ejs        # Course catalog with enroll buttons
│   │   └── course-view.ejs   # Learning room with material links
│   ├── admin/
│   │   ├── dashboard.ejs     # Metric counter cards
│   │   ├── users.ejs         # User management table
│   │   └── courses.ejs       # Platform courses moderation
│   └── index.ejs             # Landing page
├── .env                      # Environment configuration
├── .env.example              # Example environment template
├── package.json
└── server.js                 # Application entry point
```

---

## 4. Database Schema Design

The database `capacity_connect_db` contains four relational tables:

1. **`users`**
   - `id`: INT AUTO_INCREMENT PRIMARY KEY
   - `name`: VARCHAR(100) NOT NULL
   - `email`: VARCHAR(150) UNIQUE NOT NULL
   - `password`: VARCHAR(255) NOT NULL (bcrypt hash)
   - `role`: ENUM('admin', 'trainer', 'student') NOT NULL
   - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

2. **`courses`**
   - `id`: INT AUTO_INCREMENT PRIMARY KEY
   - `trainer_id`: INT NOT NULL (FOREIGN KEY references `users(id)` ON DELETE CASCADE)
   - `title`: VARCHAR(200) NOT NULL
   - `description`: TEXT
   - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

3. **`materials`**
   - `id`: INT AUTO_INCREMENT PRIMARY KEY
   - `course_id`: INT NOT NULL (FOREIGN KEY references `courses(id)` ON DELETE CASCADE)
   - `title`: VARCHAR(200) NOT NULL
   - `url`: VARCHAR(500) NOT NULL
   - `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

4. **`enrollments`**
   - `id`: INT AUTO_INCREMENT PRIMARY KEY
   - `student_id`: INT NOT NULL (FOREIGN KEY references `users(id)` ON DELETE CASCADE)
   - `course_id`: INT NOT NULL (FOREIGN KEY references `courses(id)` ON DELETE CASCADE)
   - `enrolled_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   - **`UNIQUE KEY unique_student_course (student_id, course_id)`** *(Guarantees duplicate enrollments cannot occur)*

---

## 5. Quick Setup & Execution Instructions

### Prerequisites
- Node.js (v18 or higher recommended)
- MySQL Server (running on port 3306)

### Step 1: Configure Environment Variables
Open or create `.env` in the project root:
```ini
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_actual_mysql_password
DB_NAME=capacity_connect_db
DB_PORT=3306
SESSION_SECRET=capacity_connect_secret_key_2026
```

### Step 2: Initialize Database & Seed Admin
Run the automated initialization and seed commands:
```powershell
# 1. Create database and all 4 tables
npm run init-db

# 2. Verify database connection and tables
npm run test-db

# 3. Seed initial administrator account with bcrypt hash
npm run seed
```

### Step 3: Run the Application
```powershell
npm start
```
Open **[http://localhost:3000](http://localhost:3000)** in your web browser.

---

## 6. Default Login Credentials

| Role | Email | Password | Access Path |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@capacityconnect.com` | `Admin@123` | `/login` &rarr; `/admin/dashboard` |
| **Trainer** | `trainer@test.com` (or create via Register) | `Trainer@123` | `/login` &rarr; `/trainer/dashboard` |
| **Student** | `student@test.com` (or create via Register) | `Student@123` | `/login` &rarr; `/student/dashboard` |

---

## 7. Viva & Presentation Q&A Cheat Sheet

**Q1: What is the MVC pattern and how is it used in this project?**
> **Answer:** MVC separates application concerns:
> - **Model (`config/db.js` & parameterized queries):** Handles database schema, relational queries, and data integrity.
> - **View (`views/*.ejs`):** Handles presentation and UI rendering using Bootstrap 5.
> - **Controller (`controllers/*`):** Handles business logic, validates input, interacts with the database, and renders views.

**Q2: How does the system prevent SQL Injection?**
> **Answer:** All database operations utilize parameterized queries with placeholders (`?`) provided by the `mysql2` driver (e.g., `db.query('SELECT * FROM users WHERE email = ?', [email])`). User input is never concatenated directly into SQL strings.

**Q3: How are duplicate enrollments prevented?**
> **Answer:** At the database level, the `enrollments` table has a composite unique constraint: `UNIQUE KEY unique_student_course (student_id, course_id)`. If an enrollment attempt is repeated, MySQL returns error code `1062 (ER_DUP_ENTRY)`, which the controller catches and handles gracefully without crashing.

**Q4: How do you enforce authorization and prevent a student from accessing trainer/admin routes?**
> **Answer:** Through Express role-based middleware in `middleware/auth.js`. Each route group is guarded by middleware functions (e.g., `isAuthenticated`, `isTrainer`, `isAdmin`). If an unauthorized user attempts direct URL navigation, they receive an HTTP 403 Access Denied status.

**Q5: Why use a Connection Pool instead of a single MySQL connection?**
> **Answer:** Creating and tearing down TCP connections to MySQL for every HTTP request is slow and resource-heavy. A connection pool (`mysql.createPool`) maintains reusable connections ready for concurrent requests, significantly improving performance and scalability.
