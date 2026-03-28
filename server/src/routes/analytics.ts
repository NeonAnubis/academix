import { Router, Response } from 'express';
import pool from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Advanced analytics
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  const tid = req.user!.tenant_id;

  try {
    const [
      overview,
      coursePerformance,
      enrollmentsByMonth,
      gradeDistribution,
      topStudents,
      completionRates,
      activeUsers,
      categoryBreakdown,
      recentActivity,
      engagementByDay,
    ] = await Promise.all([
      // Overview stats
      pool.query(`
        SELECT
          (SELECT COUNT(*) FROM users WHERE tenant_id = $1 AND role = 'student') as total_students,
          (SELECT COUNT(*) FROM users WHERE tenant_id = $1 AND role = 'instructor') as total_instructors,
          (SELECT COUNT(*) FROM courses WHERE tenant_id = $1 AND is_published = true) as total_courses,
          (SELECT COUNT(*) FROM enrollments WHERE tenant_id = $1) as total_enrollments,
          (SELECT COUNT(*) FROM enrollments WHERE tenant_id = $1 AND status = 'completed') as completed_enrollments,
          (SELECT COUNT(*) FROM certificates WHERE tenant_id = $1) as certificates_issued,
          (SELECT AVG(grade_value) FROM grades WHERE tenant_id = $1) as avg_grade,
          (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE tenant_id = $1 AND status = 'completed') as total_revenue
      `, [tid]),

      // Per-course performance
      pool.query(`
        SELECT c.id, c.title, c.category,
          COUNT(DISTINCT e.student_id) as students,
          AVG(e.progress) as avg_progress,
          AVG(g.grade_value) as avg_grade,
          SUM(CASE WHEN e.status = 'completed' THEN 1 ELSE 0 END) as completions
        FROM courses c
        LEFT JOIN enrollments e ON c.id = e.course_id
        LEFT JOIN grades g ON c.id = g.course_id
        WHERE c.tenant_id = $1 AND c.is_published = true
        GROUP BY c.id, c.title, c.category
        ORDER BY students DESC
      `, [tid]),

      // Monthly enrollment trends (12 months)
      pool.query(`
        SELECT DATE_TRUNC('month', enrolled_at) as month,
          COUNT(*) as enrollments,
          SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completions
        FROM enrollments WHERE tenant_id = $1 AND enrolled_at > NOW() - INTERVAL '12 months'
        GROUP BY DATE_TRUNC('month', enrolled_at)
        ORDER BY month
      `, [tid]),

      // Grade distribution
      pool.query(`
        SELECT
          SUM(CASE WHEN grade_value >= 90 THEN 1 ELSE 0 END) as a_count,
          SUM(CASE WHEN grade_value >= 80 AND grade_value < 90 THEN 1 ELSE 0 END) as b_count,
          SUM(CASE WHEN grade_value >= 70 AND grade_value < 80 THEN 1 ELSE 0 END) as c_count,
          SUM(CASE WHEN grade_value >= 60 AND grade_value < 70 THEN 1 ELSE 0 END) as d_count,
          SUM(CASE WHEN grade_value < 60 THEN 1 ELSE 0 END) as f_count
        FROM grades WHERE tenant_id = $1
      `, [tid]),

      // Top students by XP
      pool.query(`
        SELECT u.id, u.first_name, u.last_name, u.xp, u.streak_days,
          COUNT(DISTINCT e.course_id) as courses_enrolled,
          AVG(g.grade_value) as avg_grade
        FROM users u
        LEFT JOIN enrollments e ON u.id = e.student_id
        LEFT JOIN grades g ON u.id = g.student_id
        WHERE u.tenant_id = $1 AND u.role = 'student'
        GROUP BY u.id, u.first_name, u.last_name, u.xp, u.streak_days
        ORDER BY u.xp DESC LIMIT 10
      `, [tid]),

      // Course completion rates
      pool.query(`
        SELECT c.title,
          COUNT(e.id) as total,
          SUM(CASE WHEN e.status = 'completed' THEN 1 ELSE 0 END) as completed,
          ROUND(SUM(CASE WHEN e.status = 'completed' THEN 1 ELSE 0 END)::decimal / NULLIF(COUNT(e.id), 0) * 100) as rate
        FROM courses c
        LEFT JOIN enrollments e ON c.id = e.course_id
        WHERE c.tenant_id = $1 AND c.is_published = true
        GROUP BY c.title
        ORDER BY rate DESC
      `, [tid]),

      // Active users (last 7 days)
      pool.query(`
        SELECT COUNT(*) as count FROM users
        WHERE tenant_id = $1 AND last_login > NOW() - INTERVAL '7 days'
      `, [tid]),

      // Category breakdown
      pool.query(`
        SELECT COALESCE(c.category, 'Uncategorized') as category,
          COUNT(DISTINCT c.id) as courses,
          COUNT(DISTINCT e.student_id) as students
        FROM courses c
        LEFT JOIN enrollments e ON c.id = e.course_id
        WHERE c.tenant_id = $1
        GROUP BY c.category
        ORDER BY students DESC
      `, [tid]),

      // Recent activity
      pool.query(`
        (SELECT 'enrollment' as type, u.first_name || ' ' || u.last_name as name, c.title as detail, e.enrolled_at as time
         FROM enrollments e JOIN users u ON e.student_id = u.id JOIN courses c ON e.course_id = c.id
         WHERE e.tenant_id = $1 ORDER BY e.enrolled_at DESC LIMIT 5)
        UNION ALL
        (SELECT 'submission' as type, u.first_name || ' ' || u.last_name as name, a.title as detail, s.submitted_at as time
         FROM submissions s JOIN users u ON s.student_id = u.id JOIN assignments a ON s.assignment_id = a.id
         WHERE s.tenant_id = $1 ORDER BY s.submitted_at DESC LIMIT 5)
        ORDER BY time DESC LIMIT 10
      `, [tid]),

      // Engagement by day of week
      pool.query(`
        SELECT EXTRACT(DOW FROM enrolled_at) as day_of_week, COUNT(*) as count
        FROM enrollments WHERE tenant_id = $1
        GROUP BY EXTRACT(DOW FROM enrolled_at)
        ORDER BY day_of_week
      `, [tid]),
    ]);

    res.json({
      overview: overview.rows[0],
      course_performance: coursePerformance.rows,
      enrollment_trends: enrollmentsByMonth.rows,
      grade_distribution: gradeDistribution.rows[0],
      top_students: topStudents.rows,
      completion_rates: completionRates.rows,
      active_users_7d: parseInt(activeUsers.rows[0].count),
      category_breakdown: categoryBreakdown.rows,
      recent_activity: recentActivity.rows,
      engagement_by_day: engagementByDay.rows,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

export default router;
