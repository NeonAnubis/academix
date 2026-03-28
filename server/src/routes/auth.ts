import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Register a new tenant + admin
router.post('/register', async (req, res) => {
  const { institution_name, slug, email, password, first_name, last_name } = req.body || {};

  if (!institution_name || !slug || !email || !password || !first_name || !last_name) {
    res.status(400).json({ error: 'All fields are required' });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existingTenant = await client.query('SELECT id FROM tenants WHERE slug = $1', [slug]);
    if (existingTenant.rows.length > 0) {
      res.status(400).json({ error: 'Institution slug already exists' });
      return;
    }

    const tenantResult = await client.query(
      `INSERT INTO tenants (name, slug) VALUES ($1, $2) RETURNING *`,
      [institution_name, slug]
    );
    const tenant = tenantResult.rows[0];

    const passwordHash = await bcrypt.hash(password, 12);
    const userResult = await client.query(
      `INSERT INTO users (tenant_id, email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5, 'admin') RETURNING id, email, role, tenant_id, first_name, last_name`,
      [tenant.id, email, passwordHash, first_name, last_name]
    );

    await client.query(
      `INSERT INTO subscriptions (tenant_id, plan_name, price, billing_cycle, status, current_period_start, current_period_end)
       VALUES ($1, 'Free', 0, 'monthly', 'active', NOW(), NOW() + INTERVAL '30 days')`,
      [tenant.id]
    );

    const user = userResult.rows[0];
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, tenant_id: user.tenant_id },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' as any }
    );

    await client.query('COMMIT');

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        tenant_id: user.tenant_id,
      },
      tenant,
    });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  } finally {
    client.release();
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password, slug } = req.body;

  try {
    const result = await pool.query(
      `SELECT u.*, t.slug as tenant_slug, t.name as tenant_name
       FROM users u
       JOIN tenants t ON u.tenant_id = t.id
       WHERE u.email = $1 AND t.slug = $2 AND u.is_active = true`,
      [email, slug]
    );

    if (result.rows.length === 0) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const user = result.rows[0];
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    await pool.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, tenant_id: user.tenant_id },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' as any }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        tenant_id: user.tenant_id,
        avatar_url: user.avatar_url,
      },
      tenant: {
        id: user.tenant_id,
        name: user.tenant_name,
        slug: user.tenant_slug,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get current user profile
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.avatar_url, u.phone, u.tenant_id,
              t.name as tenant_name, t.slug as tenant_slug, t.logo_url as tenant_logo
       FROM users u
       JOIN tenants t ON u.tenant_id = t.id
       WHERE u.id = $1`,
      [req.user!.id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Add user to tenant (admin only)
router.post('/users', authenticate, async (req: AuthRequest, res: Response) => {
  if (req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
    res.status(403).json({ error: 'Only admins can add users' });
    return;
  }

  const { email, password, first_name, last_name, role } = req.body;

  if (!['student', 'instructor'].includes(role)) {
    res.status(400).json({ error: 'Invalid role. Must be student or instructor' });
    return;
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (tenant_id, email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, email, first_name, last_name, role, tenant_id, created_at`,
      [req.user!.tenant_id, email, passwordHash, first_name, last_name, role]
    );

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === '23505') {
      res.status(400).json({ error: 'User with this email already exists in this institution' });
      return;
    }
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Get all users for tenant
router.get('/users', authenticate, async (req: AuthRequest, res: Response) => {
  if (req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  try {
    const { role } = req.query;
    let query = `SELECT id, email, first_name, last_name, role, avatar_url, is_active, last_login, created_at
                 FROM users WHERE tenant_id = $1`;
    const params: any[] = [req.user!.tenant_id];

    if (role) {
      query += ` AND role = $2`;
      params.push(role);
    }

    query += ` ORDER BY created_at DESC`;
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Update user
router.put('/users/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { first_name, last_name, phone, avatar_url, is_active } = req.body;

  if (req.user!.id !== id && req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  try {
    const result = await pool.query(
      `UPDATE users SET first_name = COALESCE($1, first_name), last_name = COALESCE($2, last_name),
       phone = COALESCE($3, phone), avatar_url = COALESCE($4, avatar_url), is_active = COALESCE($5, is_active),
       updated_at = NOW()
       WHERE id = $6 AND tenant_id = $7
       RETURNING id, email, first_name, last_name, role, avatar_url, phone, is_active`,
      [first_name, last_name, phone, avatar_url, is_active, id, req.user!.tenant_id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Change password
router.put('/change-password', authenticate, async (req: AuthRequest, res: Response) => {
  const { current_password, new_password } = req.body;

  try {
    const result = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user!.id]);
    const isValid = await bcrypt.compare(current_password, result.rows[0].password_hash);

    if (!isValid) {
      res.status(400).json({ error: 'Current password is incorrect' });
      return;
    }

    const newHash = await bcrypt.hash(new_password, 12);
    await pool.query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [newHash, req.user!.id]);

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to change password' });
  }
});

export default router;
