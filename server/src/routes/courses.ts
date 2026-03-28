import { Router, Response } from 'express';
import pool from '../config/database';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = Router();

// Get all courses for tenant
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { category, search, instructor_id } = req.query;
    let query = `
      SELECT c.*, u.first_name as instructor_first_name, u.last_name as instructor_last_name,
             (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) as enrollment_count
      FROM courses c
      LEFT JOIN users u ON c.instructor_id = u.id
      WHERE c.tenant_id = $1
    `;
    const params: any[] = [req.user!.tenant_id];
    let paramIndex = 2;

    if (req.user!.role === 'student') {
      query += ` AND c.is_published = true`;
    }

    if (category) {
      query += ` AND c.category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }

    if (search) {
      query += ` AND (c.title ILIKE $${paramIndex} OR c.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (instructor_id) {
      query += ` AND c.instructor_id = $${paramIndex}`;
      params.push(instructor_id);
      paramIndex++;
    }

    query += ` ORDER BY c.created_at DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

// Get student's enrolled courses — must be before /:id
router.get('/enrolled/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT c.*, e.progress, e.status as enrollment_status, e.enrolled_at,
              u.first_name as instructor_first_name, u.last_name as instructor_last_name
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       LEFT JOIN users u ON c.instructor_id = u.id
       WHERE e.student_id = $1 AND e.tenant_id = $2
       ORDER BY e.enrolled_at DESC`,
      [req.user!.id, req.user!.tenant_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch enrolled courses' });
  }
});

// Get single course with lessons
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const courseResult = await pool.query(
      `SELECT c.*, u.first_name as instructor_first_name, u.last_name as instructor_last_name,
              (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) as enrollment_count
       FROM courses c
       LEFT JOIN users u ON c.instructor_id = u.id
       WHERE c.id = $1 AND c.tenant_id = $2`,
      [req.params.id, req.user!.tenant_id]
    );

    if (courseResult.rows.length === 0) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }

    const lessonsResult = await pool.query(
      `SELECT * FROM lessons WHERE course_id = $1 AND tenant_id = $2 ORDER BY order_index`,
      [req.params.id, req.user!.tenant_id]
    );

    const assignmentsResult = await pool.query(
      `SELECT * FROM assignments WHERE course_id = $1 AND tenant_id = $2 ORDER BY due_date`,
      [req.params.id, req.user!.tenant_id]
    );

    let enrollment = null;
    let lessonProgress: any[] = [];
    if (req.user!.role === 'student') {
      const enrollmentResult = await pool.query(
        `SELECT * FROM enrollments WHERE student_id = $1 AND course_id = $2`,
        [req.user!.id, req.params.id]
      );
      enrollment = enrollmentResult.rows[0] || null;

      const progressResult = await pool.query(
        `SELECT * FROM lesson_progress WHERE student_id = $1 AND lesson_id = ANY(
          SELECT id FROM lessons WHERE course_id = $2
        )`,
        [req.user!.id, req.params.id]
      );
      lessonProgress = progressResult.rows;
    }

    res.json({
      ...courseResult.rows[0],
      lessons: lessonsResult.rows,
      assignments: assignmentsResult.rows,
      enrollment,
      lesson_progress: lessonProgress,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch course' });
  }
});

// Create course
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  const { title, description, category, thumbnail_url, duration_hours, max_enrollment, price, tags } = req.body;
  const instructor_id = req.user!.role === 'instructor' ? req.user!.id : (req.body.instructor_id || req.user!.id);

  try {
    const result = await pool.query(
      `INSERT INTO courses (tenant_id, instructor_id, title, description, category, thumbnail_url, duration_hours, max_enrollment, price, tags)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [req.user!.tenant_id, instructor_id, title, description, category, thumbnail_url, duration_hours || 0, max_enrollment || 100, price || 0, tags || []]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create course' });
  }
});

// Update course
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  const { title, description, category, thumbnail_url, duration_hours, max_enrollment, is_published, price, tags } = req.body;

  try {
    const result = await pool.query(
      `UPDATE courses SET title = COALESCE($1, title), description = COALESCE($2, description),
       category = COALESCE($3, category), thumbnail_url = COALESCE($4, thumbnail_url),
       duration_hours = COALESCE($5, duration_hours), max_enrollment = COALESCE($6, max_enrollment),
       is_published = COALESCE($7, is_published), price = COALESCE($8, price), tags = COALESCE($9, tags),
       updated_at = NOW()
       WHERE id = $10 AND tenant_id = $11 RETURNING *`,
      [title, description, category, thumbnail_url, duration_hours, max_enrollment, is_published, price, tags, req.params.id, req.user!.tenant_id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update course' });
  }
});

// Delete course
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      'DELETE FROM courses WHERE id = $1 AND tenant_id = $2 RETURNING id',
      [req.params.id, req.user!.tenant_id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete course' });
  }
});

// Enroll student
router.post('/:id/enroll', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `INSERT INTO enrollments (student_id, course_id, tenant_id)
       VALUES ($1, $2, $3) RETURNING *`,
      [req.user!.id, req.params.id, req.user!.tenant_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === '23505') {
      res.status(400).json({ error: 'Already enrolled' });
      return;
    }
    res.status(500).json({ error: 'Failed to enroll' });
  }
});

export default router;
