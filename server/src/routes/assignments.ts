import { Router, Response } from 'express';
import pool from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Create assignment
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  const { course_id, title, description, due_date, max_score } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO assignments (course_id, tenant_id, title, description, due_date, max_score)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [course_id, req.user!.tenant_id, title, description, due_date, max_score || 100]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create assignment' });
  }
});

// Get assignments for course
router.get('/course/:courseId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT a.*,
        (SELECT COUNT(*) FROM submissions s WHERE s.assignment_id = a.id) as submission_count
       FROM assignments a WHERE a.course_id = $1 AND a.tenant_id = $2 ORDER BY a.due_date`,
      [req.params.courseId, req.user!.tenant_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch assignments' });
  }
});

// Submit assignment
router.post('/:id/submit', authenticate, async (req: AuthRequest, res: Response) => {
  const { content, file_url } = req.body;

  try {
    const assignment = await pool.query('SELECT due_date FROM assignments WHERE id = $1', [req.params.id]);
    const isLate = assignment.rows[0]?.due_date && new Date(assignment.rows[0].due_date) < new Date();

    const result = await pool.query(
      `INSERT INTO submissions (assignment_id, student_id, tenant_id, content, file_url, status)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.params.id, req.user!.id, req.user!.tenant_id, content, file_url, isLate ? 'late' : 'submitted']
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit assignment' });
  }
});

// Get submissions for assignment
router.get('/:id/submissions', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  try {
    const result = await pool.query(
      `SELECT s.*, u.first_name, u.last_name, u.email
       FROM submissions s
       JOIN users u ON s.student_id = u.id
       WHERE s.assignment_id = $1 AND s.tenant_id = $2
       ORDER BY s.submitted_at DESC`,
      [req.params.id, req.user!.tenant_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

// Grade submission
router.put('/submissions/:id/grade', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  const { score, feedback } = req.body;

  try {
    const result = await pool.query(
      `UPDATE submissions SET score = $1, feedback = $2, status = 'graded', graded_at = NOW()
       WHERE id = $3 AND tenant_id = $4 RETURNING *`,
      [score, feedback, req.params.id, req.user!.tenant_id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to grade submission' });
  }
});

export default router;
