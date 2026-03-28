import { Router, Response } from 'express';
import pool from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { course_id } = req.query;
    let query = `
      SELECT a.*, u.first_name as author_first_name, u.last_name as author_last_name,
             c.title as course_title
      FROM announcements a
      LEFT JOIN users u ON a.author_id = u.id
      LEFT JOIN courses c ON a.course_id = c.id
      WHERE a.tenant_id = $1
    `;
    const params: any[] = [req.user!.tenant_id];

    if (course_id) {
      query += ' AND a.course_id = $2';
      params.push(course_id);
    }

    query += ' ORDER BY a.is_pinned DESC, a.created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch announcements' });
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  const { course_id, title, content, is_pinned } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO announcements (tenant_id, author_id, course_id, title, content, is_pinned)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.user!.tenant_id, req.user!.id, course_id || null, title, content, is_pinned || false]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create announcement' });
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  try {
    await pool.query('DELETE FROM announcements WHERE id = $1 AND tenant_id = $2', [req.params.id, req.user!.tenant_id]);
    res.json({ message: 'Announcement deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete announcement' });
  }
});

export default router;
