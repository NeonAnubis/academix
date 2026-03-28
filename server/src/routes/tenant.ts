import { Router, Response } from 'express';
import pool from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Get tenant settings
router.get('/settings', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT t.*, s.plan_name, s.price, s.status as subscription_status, s.current_period_end,
        (SELECT COUNT(*) FROM users WHERE tenant_id = t.id AND role = 'student') as student_count,
        (SELECT COUNT(*) FROM users WHERE tenant_id = t.id AND role = 'instructor') as instructor_count,
        (SELECT COUNT(*) FROM courses WHERE tenant_id = t.id) as course_count
       FROM tenants t
       LEFT JOIN subscriptions s ON t.id = s.tenant_id AND s.status = 'active'
       WHERE t.id = $1`,
      [req.user!.tenant_id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// Update tenant settings
router.put('/settings', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Only admins can update settings' });
    return;
  }

  const { name, domain, logo_url, primary_color, settings } = req.body;

  try {
    const result = await pool.query(
      `UPDATE tenants SET
        name = COALESCE($1, name),
        domain = COALESCE($2, domain),
        logo_url = COALESCE($3, logo_url),
        primary_color = COALESCE($4, primary_color),
        settings = COALESCE($5, settings),
        updated_at = NOW()
       WHERE id = $6 RETURNING *`,
      [name, domain, logo_url, primary_color, settings ? JSON.stringify(settings) : null, req.user!.tenant_id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;
