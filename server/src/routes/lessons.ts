import { Router, Response } from 'express';
import pool from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Create lesson
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  const { course_id, title, content, video_url, order_index, duration_minutes } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO lessons (course_id, tenant_id, title, content, video_url, order_index, duration_minutes)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [course_id, req.user!.tenant_id, title, content, video_url, order_index || 0, duration_minutes || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create lesson' });
  }
});

// Update lesson
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  const { title, content, video_url, order_index, duration_minutes, is_published } = req.body;

  try {
    const result = await pool.query(
      `UPDATE lessons SET title = COALESCE($1, title), content = COALESCE($2, content),
       video_url = COALESCE($3, video_url), order_index = COALESCE($4, order_index),
       duration_minutes = COALESCE($5, duration_minutes), is_published = COALESCE($6, is_published),
       updated_at = NOW()
       WHERE id = $7 AND tenant_id = $8 RETURNING *`,
      [title, content, video_url, order_index, duration_minutes, is_published, req.params.id, req.user!.tenant_id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Lesson not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update lesson' });
  }
});

// Delete lesson
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  try {
    await pool.query('DELETE FROM lessons WHERE id = $1 AND tenant_id = $2', [req.params.id, req.user!.tenant_id]);
    res.json({ message: 'Lesson deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete lesson' });
  }
});

// Mark lesson progress
router.post('/:id/progress', authenticate, async (req: AuthRequest, res: Response) => {
  const { is_completed, time_spent_minutes } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO lesson_progress (student_id, lesson_id, tenant_id, is_completed, time_spent_minutes, completed_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (student_id, lesson_id) DO UPDATE SET
       is_completed = COALESCE($4, lesson_progress.is_completed),
       time_spent_minutes = lesson_progress.time_spent_minutes + COALESCE($5, 0),
       completed_at = CASE WHEN $4 = true THEN NOW() ELSE lesson_progress.completed_at END
       RETURNING *`,
      [req.user!.id, req.params.id, req.user!.tenant_id, is_completed, time_spent_minutes || 0, is_completed ? new Date() : null]
    );

    // Update enrollment progress
    const lesson = await pool.query('SELECT course_id FROM lessons WHERE id = $1', [req.params.id]);
    if (lesson.rows.length > 0) {
      const courseId = lesson.rows[0].course_id;
      const totalLessons = await pool.query('SELECT COUNT(*) FROM lessons WHERE course_id = $1', [courseId]);
      const completedLessons = await pool.query(
        'SELECT COUNT(*) FROM lesson_progress lp JOIN lessons l ON lp.lesson_id = l.id WHERE l.course_id = $1 AND lp.student_id = $2 AND lp.is_completed = true',
        [courseId, req.user!.id]
      );
      const progress = (parseInt(completedLessons.rows[0].count) / parseInt(totalLessons.rows[0].count)) * 100;

      await pool.query(
        "UPDATE enrollments SET progress = $1, completed_at = CASE WHEN $1 >= 100 THEN NOW() ELSE completed_at END, status = CASE WHEN $1 >= 100 THEN 'completed' ELSE status END WHERE student_id = $2 AND course_id = $3",
        [progress, req.user!.id, courseId]
      );
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

export default router;
