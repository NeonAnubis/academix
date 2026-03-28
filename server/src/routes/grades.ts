import { Router, Response } from 'express';
import pool from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/student/:studentId', authenticate, async (req: AuthRequest, res: Response) => {
  const studentId = req.params.studentId === 'me' ? req.user!.id : req.params.studentId;

  try {
    const result = await pool.query(
      `SELECT g.*, c.title as course_title
       FROM grades g
       JOIN courses c ON g.course_id = c.id
       WHERE g.student_id = $1 AND g.tenant_id = $2
       ORDER BY g.created_at DESC`,
      [studentId, req.user!.tenant_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch grades' });
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  const { student_id, course_id, grade_value, grade_letter, comments } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO grades (student_id, course_id, tenant_id, grade_value, grade_letter, comments)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (student_id, course_id) DO UPDATE SET
       grade_value = $4, grade_letter = $5, comments = $6, updated_at = NOW()
       RETURNING *`,
      [student_id, course_id, req.user!.tenant_id, grade_value, grade_letter, comments]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to set grade' });
  }
});

// Get all grades for tenant (admin/instructor)
router.get('/all', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  try {
    const { course_id } = req.query;
    let query = `
      SELECT g.*, c.title as course_title, c.category as course_category,
             u.first_name, u.last_name, u.email
      FROM grades g
      JOIN courses c ON g.course_id = c.id
      JOIN users u ON g.student_id = u.id
      WHERE g.tenant_id = $1
    `;
    const params: any[] = [req.user!.tenant_id];

    if (course_id) {
      query += ' AND g.course_id = $2';
      params.push(course_id);
    }

    query += ' ORDER BY c.title, u.last_name';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch grades' });
  }
});

router.get('/course/:courseId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT g.*, u.first_name, u.last_name, u.email
       FROM grades g
       JOIN users u ON g.student_id = u.id
       WHERE g.course_id = $1 AND g.tenant_id = $2
       ORDER BY u.last_name`,
      [req.params.courseId, req.user!.tenant_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch grades' });
  }
});

export default router;
