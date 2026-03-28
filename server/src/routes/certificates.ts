import { Router, Response } from 'express';
import pool from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Get certificates for user
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT cert.*, c.title as course_title, c.category, c.duration_hours,
              u.first_name as instructor_first_name, u.last_name as instructor_last_name,
              t.name as tenant_name
       FROM certificates cert
       JOIN courses c ON cert.course_id = c.id
       LEFT JOIN users u ON c.instructor_id = u.id
       JOIN tenants t ON cert.tenant_id = t.id
       WHERE cert.student_id = $1 AND cert.tenant_id = $2
       ORDER BY cert.issued_at DESC`,
      [req.user!.id, req.user!.tenant_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch certificates' });
  }
});

// Get all certificates (admin)
router.get('/all', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'super_admin', 'instructor'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }
  try {
    const result = await pool.query(
      `SELECT cert.*, c.title as course_title,
              s.first_name as student_first_name, s.last_name as student_last_name, s.email as student_email
       FROM certificates cert
       JOIN courses c ON cert.course_id = c.id
       JOIN users s ON cert.student_id = s.id
       WHERE cert.tenant_id = $1
       ORDER BY cert.issued_at DESC`,
      [req.user!.tenant_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch certificates' });
  }
});

// Get single certificate (public)
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT cert.*, c.title as course_title, c.category, c.duration_hours,
              s.first_name as student_first_name, s.last_name as student_last_name,
              i.first_name as instructor_first_name, i.last_name as instructor_last_name,
              t.name as tenant_name
       FROM certificates cert
       JOIN courses c ON cert.course_id = c.id
       JOIN users s ON cert.student_id = s.id
       LEFT JOIN users i ON c.instructor_id = i.id
       JOIN tenants t ON cert.tenant_id = t.id
       WHERE cert.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Certificate not found' });
      return;
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch certificate' });
  }
});

// Issue certificate (auto or manual)
router.post('/issue', authenticate, async (req: AuthRequest, res: Response) => {
  const { student_id, course_id } = req.body;
  const sid = student_id || req.user!.id;

  try {
    // Check enrollment is completed
    const enrollment = await pool.query(
      "SELECT * FROM enrollments WHERE student_id = $1 AND course_id = $2 AND status = 'completed'",
      [sid, course_id]
    );
    if (enrollment.rows.length === 0) {
      res.status(400).json({ error: 'Course not completed yet' });
      return;
    }

    // Get grade if exists
    const grade = await pool.query(
      'SELECT grade_value, grade_letter FROM grades WHERE student_id = $1 AND course_id = $2',
      [sid, course_id]
    );

    const certNumber = `ACMX-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const result = await pool.query(
      `INSERT INTO certificates (tenant_id, student_id, course_id, certificate_number, grade_value, grade_letter)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (student_id, course_id) DO UPDATE SET
       certificate_number = certificates.certificate_number
       RETURNING *`,
      [req.user!.tenant_id, sid, course_id,
       certNumber,
       grade.rows[0]?.grade_value || null,
       grade.rows[0]?.grade_letter || null]
    );

    // Award XP
    await pool.query('UPDATE users SET xp = xp + 100 WHERE id = $1', [sid]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to issue certificate' });
  }
});

export default router;
