import { Router, Response } from 'express';
import pool from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Get discussions for a course
router.get('/course/:courseId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT d.*, u.first_name, u.last_name, u.role as author_role, u.avatar_url,
              (SELECT COUNT(*) FROM discussions r WHERE r.parent_id = d.id) as reply_count,
              EXISTS(SELECT 1 FROM discussion_likes dl WHERE dl.discussion_id = d.id AND dl.user_id = $3) as user_liked
       FROM discussions d
       JOIN users u ON d.author_id = u.id
       WHERE d.course_id = $1 AND d.tenant_id = $2 AND d.parent_id IS NULL
       ORDER BY d.is_pinned DESC, d.created_at DESC`,
      [req.params.courseId, req.user!.tenant_id, req.user!.id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch discussions' });
  }
});

// Get replies for a discussion
router.get('/:id/replies', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT d.*, u.first_name, u.last_name, u.role as author_role, u.avatar_url,
              EXISTS(SELECT 1 FROM discussion_likes dl WHERE dl.discussion_id = d.id AND dl.user_id = $2) as user_liked
       FROM discussions d
       JOIN users u ON d.author_id = u.id
       WHERE d.parent_id = $1
       ORDER BY d.created_at ASC`,
      [req.params.id, req.user!.id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch replies' });
  }
});

// Create discussion or reply
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { course_id, parent_id, title, content } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO discussions (tenant_id, course_id, author_id, parent_id, title, content)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.user!.tenant_id, course_id, req.user!.id, parent_id || null, title || null, content]
    );
    // Award XP for posting
    await pool.query('UPDATE users SET xp = xp + 5 WHERE id = $1', [req.user!.id]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create discussion' });
  }
});

// Like/unlike discussion
router.post('/:id/like', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const existing = await pool.query(
      'SELECT 1 FROM discussion_likes WHERE user_id = $1 AND discussion_id = $2',
      [req.user!.id, req.params.id]
    );
    if (existing.rows.length > 0) {
      await pool.query('DELETE FROM discussion_likes WHERE user_id = $1 AND discussion_id = $2', [req.user!.id, req.params.id]);
      await pool.query('UPDATE discussions SET likes = likes - 1 WHERE id = $1', [req.params.id]);
      res.json({ liked: false });
    } else {
      await pool.query('INSERT INTO discussion_likes (user_id, discussion_id) VALUES ($1, $2)', [req.user!.id, req.params.id]);
      await pool.query('UPDATE discussions SET likes = likes + 1 WHERE id = $1', [req.params.id]);
      res.json({ liked: true });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle like' });
  }
});

// Delete discussion
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await pool.query(
      'DELETE FROM discussions WHERE id = $1 AND (author_id = $2 OR $3 IN (\'admin\', \'super_admin\'))',
      [req.params.id, req.user!.id, req.user!.role]
    );
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete' });
  }
});

export default router;
