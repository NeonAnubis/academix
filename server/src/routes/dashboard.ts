import { Router, Response } from 'express';
import pool from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Admin dashboard stats
router.get('/admin', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  try {
    const tenantId = req.user!.tenant_id;

    const [students, instructors, courses, enrollments, activeEnrollments, revenue] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM users WHERE tenant_id = $1 AND role = 'student'", [tenantId]),
      pool.query("SELECT COUNT(*) FROM users WHERE tenant_id = $1 AND role = 'instructor'", [tenantId]),
      pool.query('SELECT COUNT(*) FROM courses WHERE tenant_id = $1', [tenantId]),
      pool.query('SELECT COUNT(*) FROM enrollments WHERE tenant_id = $1', [tenantId]),
      pool.query("SELECT COUNT(*) FROM enrollments WHERE tenant_id = $1 AND status = 'active'", [tenantId]),
      pool.query("SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE tenant_id = $1 AND status = 'completed'", [tenantId]),
    ]);

    const recentEnrollments = await pool.query(
      `SELECT e.*, u.first_name, u.last_name, c.title as course_title
       FROM enrollments e
       JOIN users u ON e.student_id = u.id
       JOIN courses c ON e.course_id = c.id
       WHERE e.tenant_id = $1
       ORDER BY e.enrolled_at DESC LIMIT 10`,
      [tenantId]
    );

    const courseStats = await pool.query(
      `SELECT c.id, c.title, COUNT(e.id) as enrollments,
              AVG(e.progress) as avg_progress
       FROM courses c
       LEFT JOIN enrollments e ON c.id = e.course_id
       WHERE c.tenant_id = $1
       GROUP BY c.id, c.title
       ORDER BY enrollments DESC LIMIT 10`,
      [tenantId]
    );

    const enrollmentTrends = await pool.query(
      `SELECT DATE_TRUNC('month', enrolled_at) as month, COUNT(*) as count
       FROM enrollments WHERE tenant_id = $1 AND enrolled_at > NOW() - INTERVAL '6 months'
       GROUP BY DATE_TRUNC('month', enrolled_at)
       ORDER BY month`,
      [tenantId]
    );

    res.json({
      stats: {
        total_students: parseInt(students.rows[0].count),
        total_instructors: parseInt(instructors.rows[0].count),
        total_courses: parseInt(courses.rows[0].count),
        total_enrollments: parseInt(enrollments.rows[0].count),
        active_enrollments: parseInt(activeEnrollments.rows[0].count),
        total_revenue: parseFloat(revenue.rows[0].total),
      },
      recent_enrollments: recentEnrollments.rows,
      course_stats: courseStats.rows,
      enrollment_trends: enrollmentTrends.rows,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Instructor dashboard
router.get('/instructor', authenticate, async (req: AuthRequest, res: Response) => {
  if (req.user!.role !== 'instructor') {
    res.status(403).json({ error: 'Only instructors can access this' });
    return;
  }

  try {
    const courses = await pool.query(
      `SELECT c.*, (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) as enrollment_count,
              (SELECT AVG(progress) FROM enrollments e WHERE e.course_id = c.id) as avg_progress
       FROM courses c WHERE c.instructor_id = $1 AND c.tenant_id = $2`,
      [req.user!.id, req.user!.tenant_id]
    );

    const pendingSubmissions = await pool.query(
      `SELECT s.*, u.first_name, u.last_name, a.title as assignment_title, c.title as course_title
       FROM submissions s
       JOIN users u ON s.student_id = u.id
       JOIN assignments a ON s.assignment_id = a.id
       JOIN courses c ON a.course_id = c.id
       WHERE c.instructor_id = $1 AND s.status = 'submitted' AND s.tenant_id = $2
       ORDER BY s.submitted_at DESC LIMIT 20`,
      [req.user!.id, req.user!.tenant_id]
    );

    const totalStudents = await pool.query(
      `SELECT COUNT(DISTINCT e.student_id) as count
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       WHERE c.instructor_id = $1 AND c.tenant_id = $2`,
      [req.user!.id, req.user!.tenant_id]
    );

    res.json({
      courses: courses.rows,
      pending_submissions: pendingSubmissions.rows,
      total_students: parseInt(totalStudents.rows[0].count),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch instructor dashboard' });
  }
});

// Student dashboard
router.get('/student', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const enrolledCourses = await pool.query(
      `SELECT c.*, e.progress, e.status as enrollment_status, e.enrolled_at,
              u.first_name as instructor_first_name, u.last_name as instructor_last_name
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       LEFT JOIN users u ON c.instructor_id = u.id
       WHERE e.student_id = $1 AND e.tenant_id = $2
       ORDER BY e.enrolled_at DESC`,
      [req.user!.id, req.user!.tenant_id]
    );

    const upcomingAssignments = await pool.query(
      `SELECT a.*, c.title as course_title
       FROM assignments a
       JOIN courses c ON a.course_id = c.id
       JOIN enrollments e ON e.course_id = c.id
       WHERE e.student_id = $1 AND a.tenant_id = $2 AND a.due_date > NOW()
       ORDER BY a.due_date LIMIT 10`,
      [req.user!.id, req.user!.tenant_id]
    );

    const recentGrades = await pool.query(
      `SELECT s.score, s.feedback, s.graded_at, a.title as assignment_title, a.max_score, c.title as course_title
       FROM submissions s
       JOIN assignments a ON s.assignment_id = a.id
       JOIN courses c ON a.course_id = c.id
       WHERE s.student_id = $1 AND s.tenant_id = $2 AND s.status = 'graded'
       ORDER BY s.graded_at DESC LIMIT 10`,
      [req.user!.id, req.user!.tenant_id]
    );

    const overallProgress = await pool.query(
      `SELECT AVG(progress) as avg_progress, COUNT(*) as total_courses,
              SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_courses
       FROM enrollments WHERE student_id = $1 AND tenant_id = $2`,
      [req.user!.id, req.user!.tenant_id]
    );

    res.json({
      enrolled_courses: enrolledCourses.rows,
      upcoming_assignments: upcomingAssignments.rows,
      recent_grades: recentGrades.rows,
      overall_progress: overallProgress.rows[0],
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch student dashboard' });
  }
});

export default router;
