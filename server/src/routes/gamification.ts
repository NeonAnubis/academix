import { Router, Response } from 'express';
import pool from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Get leaderboard
router.get('/leaderboard', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.avatar_url, u.xp, u.streak_days,
              (SELECT COUNT(*) FROM enrollments e WHERE e.student_id = u.id AND e.status = 'completed') as courses_completed,
              (SELECT AVG(g.grade_value) FROM grades g WHERE g.student_id = u.id) as avg_grade,
              (SELECT COUNT(*) FROM user_badges ub WHERE ub.user_id = u.id) as badge_count
       FROM users u
       WHERE u.tenant_id = $1 AND u.role = 'student' AND u.is_active = true
       ORDER BY u.xp DESC
       LIMIT 50`,
      [req.user!.tenant_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Get all badges
router.get('/badges', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const badges = await pool.query('SELECT * FROM badges ORDER BY xp_reward');
    const userBadges = await pool.query(
      'SELECT badge_id, earned_at FROM user_badges WHERE user_id = $1',
      [req.user!.id]
    );
    const earned = new Map(userBadges.rows.map((ub: any) => [ub.badge_id, ub.earned_at]));

    const result = badges.rows.map((b: any) => ({
      ...b,
      earned: earned.has(b.id),
      earned_at: earned.get(b.id) || null,
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch badges' });
  }
});

// Get user stats
router.get('/stats', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const user = await pool.query(
      'SELECT xp, streak_days, total_time_minutes FROM users WHERE id = $1',
      [req.user!.id]
    );
    const lessonsCompleted = await pool.query(
      'SELECT COUNT(*) FROM lesson_progress WHERE student_id = $1 AND is_completed = true',
      [req.user!.id]
    );
    const coursesCompleted = await pool.query(
      "SELECT COUNT(*) FROM enrollments WHERE student_id = $1 AND status = 'completed'",
      [req.user!.id]
    );
    const coursesEnrolled = await pool.query(
      'SELECT COUNT(*) FROM enrollments WHERE student_id = $1',
      [req.user!.id]
    );
    const badgeCount = await pool.query(
      'SELECT COUNT(*) FROM user_badges WHERE user_id = $1',
      [req.user!.id]
    );
    const rank = await pool.query(
      `SELECT COUNT(*) + 1 as rank FROM users
       WHERE tenant_id = $1 AND role = 'student' AND xp > (SELECT xp FROM users WHERE id = $2)`,
      [req.user!.tenant_id, req.user!.id]
    );

    res.json({
      xp: user.rows[0]?.xp || 0,
      streak_days: user.rows[0]?.streak_days || 0,
      total_time_minutes: user.rows[0]?.total_time_minutes || 0,
      lessons_completed: parseInt(lessonsCompleted.rows[0].count),
      courses_completed: parseInt(coursesCompleted.rows[0].count),
      courses_enrolled: parseInt(coursesEnrolled.rows[0].count),
      badge_count: parseInt(badgeCount.rows[0].count),
      rank: parseInt(rank.rows[0].rank),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Update streak (called on login / activity)
router.post('/streak', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const user = await pool.query(
      'SELECT streak_days, streak_last_date FROM users WHERE id = $1',
      [req.user!.id]
    );
    const today = new Date().toISOString().split('T')[0];
    const lastDate = user.rows[0]?.streak_last_date;
    const lastStr = lastDate ? new Date(lastDate).toISOString().split('T')[0] : null;

    if (lastStr === today) {
      res.json({ streak: user.rows[0].streak_days, message: 'Already updated today' });
      return;
    }

    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    let newStreak = 1;
    if (lastStr === yesterday) {
      newStreak = (user.rows[0].streak_days || 0) + 1;
    }

    await pool.query(
      'UPDATE users SET streak_days = $1, streak_last_date = $2, xp = xp + 5 WHERE id = $3',
      [newStreak, today, req.user!.id]
    );

    res.json({ streak: newStreak, xp_earned: 5 });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update streak' });
  }
});

export default router;
