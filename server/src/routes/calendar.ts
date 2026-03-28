import { Router, Response } from 'express';
import pool from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Get calendar events + assignment due dates
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { start, end } = req.query;

    // Get custom events
    const events = await pool.query(
      `SELECT e.*, c.title as course_title
       FROM events e
       LEFT JOIN courses c ON e.course_id = c.id
       WHERE e.tenant_id = $1
       ${start ? 'AND e.start_time >= $2' : ''}
       ${end ? `AND e.start_time <= $${start ? 3 : 2}` : ''}
       ORDER BY e.start_time`,
      [req.user!.tenant_id, ...(start ? [start] : []), ...(end ? [end] : [])]
    );

    // Get assignment due dates as events
    let assignmentQuery = `
      SELECT a.id, a.title, a.due_date as start_time, a.due_date as end_time,
             'assignment' as event_type, c.title as course_title, c.id as course_id,
             '#EF4444' as color, a.description
      FROM assignments a
      JOIN courses c ON a.course_id = c.id
      WHERE a.tenant_id = $1 AND a.due_date IS NOT NULL
    `;
    const params: any[] = [req.user!.tenant_id];

    // Students only see assignments from enrolled courses
    if (req.user!.role === 'student') {
      assignmentQuery += ` AND c.id IN (SELECT course_id FROM enrollments WHERE student_id = $2)`;
      params.push(req.user!.id);
    }

    const assignments = await pool.query(assignmentQuery, params);

    const allEvents = [
      ...events.rows.map((e: any) => ({ ...e, source: 'event' })),
      ...assignments.rows.map((a: any) => ({ ...a, source: 'assignment' })),
    ].sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());

    res.json(allEvents);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch calendar events' });
  }
});

// Create event
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  const { course_id, title, description, event_type, start_time, end_time, location, is_online, meeting_url, color } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO events (tenant_id, course_id, created_by, title, description, event_type, start_time, end_time, location, is_online, meeting_url, color)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
      [req.user!.tenant_id, course_id || null, req.user!.id, title, description, event_type || 'event', start_time, end_time, location, is_online || false, meeting_url, color || '#38BDF8']
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Delete event
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await pool.query('DELETE FROM events WHERE id = $1 AND tenant_id = $2', [req.params.id, req.user!.tenant_id]);
    res.json({ message: 'Event deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

export default router;
