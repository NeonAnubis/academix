import { Router, Response } from 'express';
import pool from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

const PLANS = [
  { name: 'Free', price: 0, max_students: 50, max_instructors: 5, features: ['Basic LMS', 'Up to 50 students', '5 instructors', 'Email support'] },
  { name: 'Starter', price: 49, max_students: 200, max_instructors: 20, features: ['Full LMS', 'Up to 200 students', '20 instructors', 'Priority support', 'Analytics dashboard'] },
  { name: 'Professional', price: 149, max_students: 1000, max_instructors: 100, features: ['Full LMS', 'Up to 1000 students', '100 instructors', 'Priority support', 'Advanced analytics', 'API access', 'Custom branding'] },
  { name: 'Enterprise', price: 499, max_students: -1, max_instructors: -1, features: ['Unlimited students', 'Unlimited instructors', '24/7 support', 'Advanced analytics', 'Full API access', 'Custom branding', 'Dedicated account manager', 'SLA guarantee'] },
];

router.get('/plans', (_req, res) => {
  res.json(PLANS);
});

router.get('/subscription', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT s.*, t.name as tenant_name, t.max_students, t.max_instructors
       FROM subscriptions s
       JOIN tenants t ON s.tenant_id = t.id
       WHERE s.tenant_id = $1 AND s.status = 'active'
       ORDER BY s.created_at DESC LIMIT 1`,
      [req.user!.tenant_id]
    );
    res.json(result.rows[0] || null);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch subscription' });
  }
});

router.post('/subscribe', authenticate, async (req: AuthRequest, res: Response) => {
  if (req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
    res.status(403).json({ error: 'Only admins can manage subscriptions' });
    return;
  }

  const { plan_name } = req.body;
  const plan = PLANS.find(p => p.name === plan_name);

  if (!plan) {
    res.status(400).json({ error: 'Invalid plan' });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      "UPDATE subscriptions SET status = 'cancelled', updated_at = NOW() WHERE tenant_id = $1 AND status = 'active'",
      [req.user!.tenant_id]
    );

    const sub = await client.query(
      `INSERT INTO subscriptions (tenant_id, plan_name, price, billing_cycle, status, current_period_start, current_period_end)
       VALUES ($1, $2, $3, 'monthly', 'active', NOW(), NOW() + INTERVAL '30 days') RETURNING *`,
      [req.user!.tenant_id, plan.name, plan.price]
    );

    await client.query(
      `UPDATE tenants SET subscription_plan = $1, max_students = $2, max_instructors = $3, updated_at = NOW()
       WHERE id = $4`,
      [plan.name.toLowerCase(), plan.max_students, plan.max_instructors, req.user!.tenant_id]
    );

    if (plan.price > 0) {
      await client.query(
        `INSERT INTO payments (tenant_id, subscription_id, amount, status, payment_method, description, paid_at)
         VALUES ($1, $2, $3, 'completed', 'card', $4, NOW())`,
        [req.user!.tenant_id, sub.rows[0].id, plan.price, `${plan.name} plan subscription`]
      );
    }

    await client.query('COMMIT');
    res.json(sub.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: 'Failed to update subscription' });
  } finally {
    client.release();
  }
});

router.get('/payments', authenticate, async (req: AuthRequest, res: Response) => {
  if (req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
    res.status(403).json({ error: 'Only admins can view payments' });
    return;
  }

  try {
    const result = await pool.query(
      'SELECT * FROM payments WHERE tenant_id = $1 ORDER BY created_at DESC',
      [req.user!.tenant_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

export default router;
