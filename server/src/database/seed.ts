import pool from '../config/database';
import bcrypt from 'bcryptjs';

const TENANT_ID = '8e1a0eec-529b-4dc3-85ca-94a995d52155';
const ADMIN_ID = 'a9d2a119-5c27-4c4b-9bc3-b97dd42863d9';

async function seed() {
  const client = await pool.connect();
  const passwordHash = await bcrypt.hash('password123', 12);

  try {
    await client.query('BEGIN');

    // ── Instructors ──
    const instructors = [
      { first_name: 'Elena', last_name: 'Kowalski', email: 'elena.kowalski@pacific.edu' },
      { first_name: 'James', last_name: 'Chen', email: 'james.chen@pacific.edu' },
      { first_name: 'Maria', last_name: 'Gonzalez', email: 'maria.gonzalez@pacific.edu' },
      { first_name: 'David', last_name: 'Park', email: 'david.park@pacific.edu' },
    ];

    const instructorIds: string[] = [];
    for (const inst of instructors) {
      const res = await client.query(
        `INSERT INTO users (tenant_id, email, password_hash, first_name, last_name, role, is_active, last_login, created_at)
         VALUES ($1, $2, $3, $4, $5, 'instructor', true, NOW() - INTERVAL '${Math.floor(Math.random() * 5)} days', NOW() - INTERVAL '${60 + Math.floor(Math.random() * 60)} days')
         RETURNING id`,
        [TENANT_ID, inst.email, passwordHash, inst.first_name, inst.last_name]
      );
      instructorIds.push(res.rows[0].id);
    }

    // ── Students ──
    const students = [
      { first_name: 'Alex', last_name: 'Johnson', email: 'alex.johnson@student.pacific.edu' },
      { first_name: 'Sophie', last_name: 'Williams', email: 'sophie.williams@student.pacific.edu' },
      { first_name: 'Ryan', last_name: 'Martinez', email: 'ryan.martinez@student.pacific.edu' },
      { first_name: 'Emma', last_name: 'Davis', email: 'emma.davis@student.pacific.edu' },
      { first_name: 'Liam', last_name: 'Brown', email: 'liam.brown@student.pacific.edu' },
      { first_name: 'Olivia', last_name: 'Taylor', email: 'olivia.taylor@student.pacific.edu' },
      { first_name: 'Noah', last_name: 'Anderson', email: 'noah.anderson@student.pacific.edu' },
      { first_name: 'Ava', last_name: 'Thomas', email: 'ava.thomas@student.pacific.edu' },
      { first_name: 'Ethan', last_name: 'Jackson', email: 'ethan.jackson@student.pacific.edu' },
      { first_name: 'Mia', last_name: 'White', email: 'mia.white@student.pacific.edu' },
      { first_name: 'Lucas', last_name: 'Harris', email: 'lucas.harris@student.pacific.edu' },
      { first_name: 'Isabella', last_name: 'Clark', email: 'isabella.clark@student.pacific.edu' },
      { first_name: 'Mason', last_name: 'Lewis', email: 'mason.lewis@student.pacific.edu' },
      { first_name: 'Charlotte', last_name: 'Robinson', email: 'charlotte.robinson@student.pacific.edu' },
      { first_name: 'Logan', last_name: 'Walker', email: 'logan.walker@student.pacific.edu' },
    ];

    const studentIds: string[] = [];
    for (const stu of students) {
      const daysAgo = 30 + Math.floor(Math.random() * 90);
      const lastLogin = Math.floor(Math.random() * 7);
      const res = await client.query(
        `INSERT INTO users (tenant_id, email, password_hash, first_name, last_name, role, is_active, last_login, created_at)
         VALUES ($1, $2, $3, $4, $5, 'student', true, NOW() - INTERVAL '${lastLogin} days', NOW() - INTERVAL '${daysAgo} days')
         RETURNING id`,
        [TENANT_ID, stu.email, passwordHash, stu.first_name, stu.last_name]
      );
      studentIds.push(res.rows[0].id);
    }

    // ── Courses ──
    const coursesData = [
      { title: 'Introduction to Computer Science', description: 'A comprehensive introduction to the fundamentals of computer science, covering algorithms, data structures, and computational thinking. Perfect for beginners looking to build a strong foundation in CS.', category: 'Computer Science', duration_hours: 40, max_enrollment: 50, price: 0, instructor_idx: 0, is_published: true },
      { title: 'Advanced Machine Learning', description: 'Deep dive into machine learning algorithms including neural networks, reinforcement learning, and natural language processing. Includes hands-on projects with real-world datasets.', category: 'Data Science', duration_hours: 60, max_enrollment: 30, price: 49.99, instructor_idx: 1, is_published: true },
      { title: 'Web Development Bootcamp', description: 'Full-stack web development covering HTML, CSS, JavaScript, React, Node.js, and databases. Build production-ready applications from scratch.', category: 'Web Development', duration_hours: 80, max_enrollment: 40, price: 29.99, instructor_idx: 0, is_published: true },
      { title: 'Data Structures & Algorithms', description: 'Master the essential data structures and algorithms used in software engineering. Prepare for technical interviews with practice problems and solutions.', category: 'Computer Science', duration_hours: 45, max_enrollment: 35, price: 0, instructor_idx: 2, is_published: true },
      { title: 'Digital Marketing Fundamentals', description: 'Learn SEO, social media marketing, email campaigns, and analytics. Create real marketing strategies for actual businesses.', category: 'Marketing', duration_hours: 30, max_enrollment: 60, price: 19.99, instructor_idx: 3, is_published: true },
      { title: 'Calculus I', description: 'Limits, derivatives, and integrals. A rigorous yet accessible approach to single-variable calculus with applications in science and engineering.', category: 'Mathematics', duration_hours: 50, max_enrollment: 45, price: 0, instructor_idx: 2, is_published: true },
      { title: 'UX/UI Design Principles', description: 'User-centered design methodology, wireframing, prototyping, and usability testing. Design beautiful and functional interfaces.', category: 'Design', duration_hours: 35, max_enrollment: 25, price: 39.99, instructor_idx: 3, is_published: true },
      { title: 'Cybersecurity Essentials', description: 'Network security, cryptography, ethical hacking, and incident response. Prepare for real-world security challenges.', category: 'Computer Science', duration_hours: 55, max_enrollment: 30, price: 59.99, instructor_idx: 1, is_published: false },
    ];

    const courseIds: string[] = [];
    for (const c of coursesData) {
      const daysAgo = 90 + Math.floor(Math.random() * 30);
      const res = await client.query(
        `INSERT INTO courses (tenant_id, instructor_id, title, description, category, duration_hours, max_enrollment, price, is_published, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW() - INTERVAL '${daysAgo} days')
         RETURNING id`,
        [TENANT_ID, instructorIds[c.instructor_idx], c.title, c.description, c.category, c.duration_hours, c.max_enrollment, c.price, c.is_published]
      );
      courseIds.push(res.rows[0].id);
    }

    // ── Lessons per course (for first 7 published courses) ──
    const lessonsByourse: string[][] = [];
    const lessonTitles: Record<number, string[]> = {
      0: ['What is Computer Science?', 'Binary & Number Systems', 'Introduction to Algorithms', 'Variables & Data Types', 'Control Flow & Loops', 'Functions & Modularity', 'Arrays & Lists', 'Recursion Basics', 'Intro to Object-Oriented Programming', 'Final Review & Assessment'],
      1: ['ML Refresher & Setup', 'Linear Regression Deep Dive', 'Classification Algorithms', 'Decision Trees & Random Forests', 'Neural Network Fundamentals', 'Convolutional Neural Networks', 'Recurrent Neural Networks', 'Natural Language Processing', 'Reinforcement Learning', 'Model Deployment & MLOps'],
      2: ['HTML Fundamentals', 'CSS Layouts & Flexbox', 'JavaScript Basics', 'DOM Manipulation', 'React Components & Props', 'React State & Hooks', 'Node.js & Express', 'Database Integration', 'Authentication & Security', 'Deployment & CI/CD'],
      3: ['Big-O Notation', 'Arrays & Strings', 'Linked Lists', 'Stacks & Queues', 'Hash Maps', 'Trees & BST', 'Graphs & Traversal', 'Sorting Algorithms', 'Dynamic Programming', 'Interview Preparation'],
      4: ['Marketing Landscape', 'SEO Fundamentals', 'Content Marketing', 'Social Media Strategy', 'Email Marketing', 'PPC Advertising', 'Analytics & Metrics', 'Brand Building'],
      5: ['Limits & Continuity', 'Derivative Definition', 'Differentiation Rules', 'Chain Rule & Implicit Diff', 'Applications of Derivatives', 'Optimization Problems', 'Introduction to Integrals', 'Fundamental Theorem of Calculus', 'Integration Techniques', 'Applications of Integration'],
      6: ['Design Thinking Process', 'User Research Methods', 'Information Architecture', 'Wireframing Techniques', 'Visual Design Principles', 'Prototyping with Figma', 'Usability Testing'],
    };

    for (let ci = 0; ci < 7; ci++) {
      const titles = lessonTitles[ci] || [];
      const ids: string[] = [];
      for (let li = 0; li < titles.length; li++) {
        const res = await client.query(
          `INSERT INTO lessons (course_id, tenant_id, title, content, order_index, duration_minutes, is_published)
           VALUES ($1, $2, $3, $4, $5, $6, true) RETURNING id`,
          [courseIds[ci], TENANT_ID, titles[li], `Comprehensive lesson content for "${titles[li]}". This lesson covers key concepts, practical examples, and exercises.`, li, 20 + Math.floor(Math.random() * 40)]
        );
        ids.push(res.rows[0].id);
      }
      lessonsByourse.push(ids);
    }

    // ── Enrollments (varied per course) ──
    const enrollmentMap: Array<{ studentIdx: number; courseIdx: number; progress: number; daysAgo: number }> = [];

    // Course 0 (Intro CS): 12 students, high completion
    [0,1,2,3,4,5,6,7,8,9,10,11].forEach(s => enrollmentMap.push({ studentIdx: s, courseIdx: 0, progress: 60 + Math.random() * 40, daysAgo: 50 + Math.floor(Math.random() * 30) }));
    // Course 1 (ML): 8 students
    [0,1,2,3,5,7,9,11].forEach(s => enrollmentMap.push({ studentIdx: s, courseIdx: 1, progress: 30 + Math.random() * 50, daysAgo: 40 + Math.floor(Math.random() * 20) }));
    // Course 2 (Web Dev): 10 students
    [0,1,2,4,5,6,8,10,12,13].forEach(s => enrollmentMap.push({ studentIdx: s, courseIdx: 2, progress: 40 + Math.random() * 50, daysAgo: 45 + Math.floor(Math.random() * 25) }));
    // Course 3 (DSA): 9 students
    [0,2,3,4,6,7,10,11,14].forEach(s => enrollmentMap.push({ studentIdx: s, courseIdx: 3, progress: 20 + Math.random() * 60, daysAgo: 35 + Math.floor(Math.random() * 20) }));
    // Course 4 (Marketing): 6 students
    [1,3,5,8,12,14].forEach(s => enrollmentMap.push({ studentIdx: s, courseIdx: 4, progress: 50 + Math.random() * 50, daysAgo: 30 + Math.floor(Math.random() * 15) }));
    // Course 5 (Calculus): 11 students
    [0,1,2,3,4,6,7,9,10,13,14].forEach(s => enrollmentMap.push({ studentIdx: s, courseIdx: 5, progress: 25 + Math.random() * 45, daysAgo: 55 + Math.floor(Math.random() * 20) }));
    // Course 6 (UX/UI): 5 students
    [2,5,8,11,13].forEach(s => enrollmentMap.push({ studentIdx: s, courseIdx: 6, progress: 40 + Math.random() * 40, daysAgo: 25 + Math.floor(Math.random() * 15) }));

    for (const e of enrollmentMap) {
      const progress = Math.round(e.progress * 100) / 100;
      const status = progress >= 95 ? 'completed' : 'active';
      await client.query(
        `INSERT INTO enrollments (student_id, course_id, tenant_id, status, progress, enrolled_at, completed_at)
         VALUES ($1, $2, $3, $4, $5, NOW() - INTERVAL '${e.daysAgo} days', ${status === 'completed' ? "NOW() - INTERVAL '5 days'" : 'NULL'})
         ON CONFLICT (student_id, course_id) DO NOTHING`,
        [studentIds[e.studentIdx], courseIds[e.courseIdx], TENANT_ID, status, progress]
      );
    }

    // ── Lesson Progress (mark some lessons complete for students) ──
    for (const e of enrollmentMap) {
      const courseLessons = lessonsByourse[e.courseIdx];
      if (!courseLessons) continue;
      const completedCount = Math.floor((e.progress / 100) * courseLessons.length);
      for (let i = 0; i < completedCount; i++) {
        await client.query(
          `INSERT INTO lesson_progress (student_id, lesson_id, tenant_id, is_completed, time_spent_minutes, completed_at)
           VALUES ($1, $2, $3, true, $4, NOW() - INTERVAL '${Math.floor(Math.random() * 30)} days')
           ON CONFLICT (student_id, lesson_id) DO NOTHING`,
          [studentIds[e.studentIdx], courseLessons[i], TENANT_ID, 15 + Math.floor(Math.random() * 45)]
        );
      }
    }

    // ── Assignments ──
    const assignmentsData = [
      { courseIdx: 0, title: 'Algorithm Analysis Problem Set', description: 'Analyze the time complexity of 5 different algorithms and provide Big-O notation.', due_offset: -10, max_score: 100 },
      { courseIdx: 0, title: 'Python Programming Project', description: 'Build a simple command-line application using Python fundamentals.', due_offset: 5, max_score: 100 },
      { courseIdx: 1, title: 'Linear Regression Implementation', description: 'Implement linear regression from scratch without using sklearn.', due_offset: -15, max_score: 100 },
      { courseIdx: 1, title: 'Neural Network Project', description: 'Build and train a neural network for image classification on the MNIST dataset.', due_offset: 7, max_score: 150 },
      { courseIdx: 2, title: 'Portfolio Website', description: 'Create a responsive personal portfolio website using HTML, CSS, and JavaScript.', due_offset: -20, max_score: 100 },
      { courseIdx: 2, title: 'React Todo App', description: 'Build a full-featured todo application with React, including state management and persistence.', due_offset: -3, max_score: 100 },
      { courseIdx: 2, title: 'Full-Stack Project', description: 'Build a complete CRUD application with React frontend, Node.js backend, and PostgreSQL database.', due_offset: 14, max_score: 200 },
      { courseIdx: 3, title: 'Linked List Operations', description: 'Implement singly and doubly linked lists with all standard operations.', due_offset: -12, max_score: 100 },
      { courseIdx: 3, title: 'Graph Algorithms Challenge', description: 'Solve 10 graph problems using BFS, DFS, and Dijkstra\'s algorithm.', due_offset: 3, max_score: 100 },
      { courseIdx: 4, title: 'SEO Audit Report', description: 'Conduct a full SEO audit of an existing website and provide improvement recommendations.', due_offset: -8, max_score: 100 },
      { courseIdx: 5, title: 'Derivatives Problem Set', description: 'Solve 20 derivative problems including chain rule and implicit differentiation.', due_offset: -18, max_score: 100 },
      { courseIdx: 5, title: 'Integration Techniques Exam', description: 'Comprehensive take-home exam on integration methods.', due_offset: 10, max_score: 100 },
      { courseIdx: 6, title: 'UX Case Study', description: 'Complete a UX case study for a mobile app redesign including research, wireframes, and prototype.', due_offset: -5, max_score: 100 },
    ];

    const assignmentIds: string[] = [];
    for (const a of assignmentsData) {
      const res = await client.query(
        `INSERT INTO assignments (course_id, tenant_id, title, description, due_date, max_score, created_at)
         VALUES ($1, $2, $3, $4, NOW() + INTERVAL '${a.due_offset} days', $5, NOW() - INTERVAL '30 days')
         RETURNING id`,
        [courseIds[a.courseIdx], TENANT_ID, a.title, a.description, a.max_score]
      );
      assignmentIds.push(res.rows[0].id);
    }

    // ── Submissions (for past-due assignments) ──
    const pastDueAssignments = assignmentsData.map((a, i) => ({ ...a, id: assignmentIds[i], idx: i })).filter(a => a.due_offset < 0);

    for (const a of pastDueAssignments) {
      // Get enrolled students for this course
      const enrolled = enrollmentMap.filter(e => e.courseIdx === a.courseIdx);
      // ~70-90% of students submit
      const submitters = enrolled.slice(0, Math.ceil(enrolled.length * (0.7 + Math.random() * 0.2)));

      for (const s of submitters) {
        const score = Math.round((65 + Math.random() * 35) * 100) / 100;
        const isGraded = Math.random() > 0.2;
        await client.query(
          `INSERT INTO submissions (assignment_id, student_id, tenant_id, content, score, feedback, status, submitted_at, graded_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, NOW() - INTERVAL '${Math.abs(a.due_offset) + Math.floor(Math.random() * 3)} days', ${isGraded ? `NOW() - INTERVAL '${Math.floor(Math.random() * 5)} days'` : 'NULL'})`,
          [
            a.id,
            studentIds[s.studentIdx],
            TENANT_ID,
            'Student submission content for this assignment.',
            isGraded ? score : null,
            isGraded ? (score >= 90 ? 'Excellent work! Very thorough and well-organized.' : score >= 80 ? 'Good job. A few areas could use more detail.' : score >= 70 ? 'Satisfactory work. Please review the feedback and improve.' : 'Needs improvement. Please schedule office hours to discuss.') : null,
            isGraded ? 'graded' : 'submitted',
          ]
        );
      }
    }

    // ── Grades (final course grades for completed/high-progress students) ──
    const gradeLetters = (v: number) => v >= 93 ? 'A' : v >= 90 ? 'A-' : v >= 87 ? 'B+' : v >= 83 ? 'B' : v >= 80 ? 'B-' : v >= 77 ? 'C+' : v >= 73 ? 'C' : 'C-';

    for (const e of enrollmentMap) {
      if (e.progress >= 80) {
        const gradeValue = Math.round((70 + Math.random() * 28) * 100) / 100;
        await client.query(
          `INSERT INTO grades (student_id, course_id, tenant_id, grade_value, grade_letter, comments, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, NOW() - INTERVAL '${Math.floor(Math.random() * 10)} days')
           ON CONFLICT (student_id, course_id) DO NOTHING`,
          [studentIds[e.studentIdx], courseIds[e.courseIdx], TENANT_ID, gradeValue, gradeLetters(gradeValue),
           gradeValue >= 90 ? 'Outstanding performance throughout the course.' : gradeValue >= 80 ? 'Strong work with consistent effort.' : 'Adequate performance. Room for improvement.']
        );
      }
    }

    // ── Announcements ──
    const announcementsData = [
      { title: 'Welcome to the Spring 2026 Semester!', content: 'Welcome everyone to Pacific University\'s new semester on Academix! We\'re excited to offer 7 courses this term covering Computer Science, Data Science, Web Development, Mathematics, Marketing, and Design. Please explore the course catalog and enroll before spots fill up.\n\nReminder: Office hours are available through the platform. Don\'t hesitate to reach out to your instructors!', is_pinned: true, author_id: ADMIN_ID, course_id: null, days_ago: 85 },
      { title: 'Platform Maintenance - March 15', content: 'The Academix platform will undergo scheduled maintenance on March 15th from 2:00 AM to 4:00 AM EST. During this time, the platform may be intermittently unavailable. Please plan accordingly and save your work before the maintenance window.', is_pinned: false, author_id: ADMIN_ID, course_id: null, days_ago: 12 },
      { title: 'Midterm Grades Published', content: 'Midterm grades have been published for all courses. Please check your grades section for your current standing. If you have any questions or concerns about your grades, please contact your instructor directly through the platform.\n\nStudents with grades below C are encouraged to seek tutoring support.', is_pinned: true, author_id: ADMIN_ID, course_id: null, days_ago: 20 },
      { title: 'Guest Lecture: AI in Education', content: 'We\'re thrilled to announce a guest lecture by Dr. Sarah Kim from Stanford on "The Future of AI in Education" happening next Friday at 3 PM. All students and instructors are invited. A recording will be available afterwards.', is_pinned: false, author_id: ADMIN_ID, course_id: null, days_ago: 5 },
      { title: 'ML Project Deadline Extended', content: 'Due to popular request, the Neural Network Project deadline has been extended by one week. The new due date is reflected in the assignments section. Please use this extra time wisely to refine your models.', is_pinned: false, author_id: instructorIds[1], course_id: courseIds[1], days_ago: 8 },
      { title: 'New Resources Added: React Hooks', content: 'I\'ve added supplementary materials on React Hooks to Lesson 6. These include video walkthroughs, code examples, and practice exercises. Please review them before our next session.', is_pinned: false, author_id: instructorIds[0], course_id: courseIds[2], days_ago: 3 },
      { title: 'Study Group Sessions Available', content: 'Weekly study group sessions for Data Structures & Algorithms are now available every Wednesday at 5 PM. Join your peers to work through problem sets collaboratively. The Zoom link is in the course materials.', is_pinned: false, author_id: instructorIds[2], course_id: courseIds[3], days_ago: 15 },
    ];

    for (const a of announcementsData) {
      await client.query(
        `INSERT INTO announcements (tenant_id, author_id, course_id, title, content, is_pinned, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW() - INTERVAL '${a.days_ago} days')`,
        [TENANT_ID, a.author_id, a.course_id, a.title, a.content, a.is_pinned]
      );
    }

    // ── Subscription (upgrade to Professional) ──
    await client.query(
      `UPDATE subscriptions SET status = 'cancelled', updated_at = NOW() WHERE tenant_id = $1 AND status = 'active'`,
      [TENANT_ID]
    );
    const subRes = await client.query(
      `INSERT INTO subscriptions (tenant_id, plan_name, price, billing_cycle, status, current_period_start, current_period_end, created_at)
       VALUES ($1, 'Professional', 149, 'monthly', 'active', NOW() - INTERVAL '15 days', NOW() + INTERVAL '15 days', NOW() - INTERVAL '45 days')
       RETURNING id`,
      [TENANT_ID]
    );
    await client.query(
      `UPDATE tenants SET subscription_plan = 'professional', max_students = 1000, max_instructors = 100, updated_at = NOW() WHERE id = $1`,
      [TENANT_ID]
    );

    // ── Payments ──
    const paymentsData = [
      { amount: 49, description: 'Starter plan subscription', days_ago: 75 },
      { amount: 49, description: 'Starter plan subscription - renewal', days_ago: 45 },
      { amount: 149, description: 'Professional plan upgrade', days_ago: 15 },
    ];
    for (const p of paymentsData) {
      await client.query(
        `INSERT INTO payments (tenant_id, subscription_id, amount, status, payment_method, description, paid_at, created_at)
         VALUES ($1, $2, $3, 'completed', 'card', $4, NOW() - INTERVAL '${p.days_ago} days', NOW() - INTERVAL '${p.days_ago} days')`,
        [TENANT_ID, subRes.rows[0].id, p.amount, p.description]
      );
    }

    // ── Notifications for Nazarii ──
    const notifications = [
      { title: 'New Student Enrolled', message: 'Logan Walker enrolled in Introduction to Computer Science.', type: 'info', days_ago: 2, is_read: false },
      { title: 'Assignment Submissions Ready', message: '8 new submissions for "Algorithm Analysis Problem Set" are ready for review.', type: 'info', days_ago: 3, is_read: true },
      { title: 'Subscription Renewed', message: 'Your Professional plan subscription has been renewed for $149/month.', type: 'billing', days_ago: 15, is_read: true },
      { title: 'Course Published', message: '"Cybersecurity Essentials" is still in draft mode. Consider publishing to make it available.', type: 'info', days_ago: 7, is_read: false },
      { title: 'Weekly Report', message: 'Your institution had 5 new enrollments and 3 course completions this week.', type: 'info', days_ago: 1, is_read: false },
      { title: 'New Instructor Added', message: 'David Park has been added as an instructor.', type: 'info', days_ago: 55, is_read: true },
      { title: 'Student Milestone', message: 'Alex Johnson has completed Introduction to Computer Science with an A grade!', type: 'info', days_ago: 4, is_read: true },
    ];

    for (const n of notifications) {
      await client.query(
        `INSERT INTO notifications (user_id, tenant_id, title, message, type, is_read, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW() - INTERVAL '${n.days_ago} days')`,
        [ADMIN_ID, TENANT_ID, n.title, n.message, n.type, n.is_read]
      );
    }

    // ── AI Chat History for Nazarii ──
    const chatHistory = [
      { message: 'What are the best practices for managing a multi-tenant education platform?', response: 'Great question! Here are key best practices for managing a multi-tenant education platform:\n\n1. **Data Isolation**: Ensure complete separation of each institution\'s data using tenant-scoped queries.\n2. **Role-Based Access**: Implement granular RBAC with distinct permissions for admins, instructors, and students.\n3. **Scalable Architecture**: Design your infrastructure to handle varying loads across tenants.\n4. **Customization**: Allow tenants to customize branding, course categories, and workflows.\n5. **Analytics**: Provide real-time dashboards for enrollment trends, student progress, and course performance.\n6. **Automated Billing**: Use subscription tiers with automated invoicing based on usage.\n\nWould you like me to elaborate on any of these areas?', days_ago: 30 },
      { message: 'How can I improve student engagement in online courses?', response: 'Here are proven strategies to boost student engagement in online courses:\n\n1. **Interactive Content**: Use quizzes, polls, and hands-on exercises within lessons.\n2. **AI Tutoring**: Leverage AI-powered tutors (like this one!) to provide 24/7 personalized help.\n3. **Gamification**: Add progress bars, badges, and leaderboards to motivate students.\n4. **Discussion Forums**: Create spaces for peer-to-peer learning and collaboration.\n5. **Regular Feedback**: Provide timely, constructive feedback on assignments.\n6. **Bite-sized Lessons**: Keep lessons focused (20-30 minutes) to maintain attention.\n7. **Real-world Projects**: Assign projects that solve actual problems.\n\nBased on your platform\'s data, courses with regular assignments and feedback have 40% higher completion rates.', days_ago: 14 },
      { message: 'Generate a summary report of our institution\'s performance this month', response: 'Here\'s a summary of Pacific University\'s performance this month:\n\n**Enrollment**\n- Total active students: 15\n- New enrollments this month: 8\n- Course completion rate: 23%\n\n**Courses**\n- Active courses: 7 (1 in draft)\n- Most popular: Introduction to Computer Science (12 enrollments)\n- Highest completion: Digital Marketing Fundamentals (avg 75% progress)\n\n**Instructors**\n- Active instructors: 4\n- Pending submissions to grade: 12\n- Average response time: 2.3 days\n\n**Financials**\n- Current plan: Professional ($149/month)\n- Course revenue potential: $1,250 (from paid courses)\n\n**Recommendations**\n- Publish "Cybersecurity Essentials" to expand offerings\n- Consider adding more instructors for high-demand courses\n- Student engagement peaks on Tuesdays and Thursdays', days_ago: 2 },
    ];

    for (const ch of chatHistory) {
      await client.query(
        `INSERT INTO ai_chat_history (user_id, tenant_id, message, response, created_at)
         VALUES ($1, $2, $3, $4, NOW() - INTERVAL '${ch.days_ago} days')`,
        [ADMIN_ID, TENANT_ID, ch.message, ch.response]
      );
    }

    // ── Update admin last_login ──
    await client.query(`UPDATE users SET last_login = NOW() WHERE id = $1`, [ADMIN_ID]);

    await client.query('COMMIT');
    console.log('Seed data inserted successfully!');
    console.log(`  - 4 instructors`);
    console.log(`  - 15 students`);
    console.log(`  - 8 courses (7 published, 1 draft)`);
    console.log(`  - 61 enrollments with lesson progress`);
    console.log(`  - 13 assignments with submissions & grades`);
    console.log(`  - 7 announcements`);
    console.log(`  - 3 payments + Professional subscription`);
    console.log(`  - 7 notifications`);
    console.log(`  - 3 AI chat history entries`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
