import pool from '../config/database';

const migrate = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Discussion Forums
    await client.query(`
      CREATE TABLE IF NOT EXISTS discussions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
        course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
        author_id UUID REFERENCES users(id) ON DELETE SET NULL,
        parent_id UUID REFERENCES discussions(id) ON DELETE CASCADE,
        title VARCHAR(500),
        content TEXT NOT NULL,
        is_pinned BOOLEAN DEFAULT false,
        likes INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Certificates
    await client.query(`
      CREATE TABLE IF NOT EXISTS certificates (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
        student_id UUID REFERENCES users(id) ON DELETE CASCADE,
        course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
        certificate_number VARCHAR(50) UNIQUE NOT NULL,
        issued_at TIMESTAMP DEFAULT NOW(),
        grade_value DECIMAL(5,2),
        grade_letter VARCHAR(2),
        UNIQUE(student_id, course_id)
      );
    `);

    // Badges
    await client.query(`
      CREATE TABLE IF NOT EXISTS badges (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        description TEXT,
        icon VARCHAR(50) NOT NULL,
        color VARCHAR(20) DEFAULT 'primary',
        criteria_type VARCHAR(50) NOT NULL,
        criteria_value INT DEFAULT 1,
        xp_reward INT DEFAULT 10,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // User Badges
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_badges (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        badge_id UUID REFERENCES badges(id) ON DELETE CASCADE,
        tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
        earned_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, badge_id)
      );
    `);

    // Events / Calendar
    await client.query(`
      CREATE TABLE IF NOT EXISTS events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
        course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
        created_by UUID REFERENCES users(id) ON DELETE SET NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        event_type VARCHAR(50) DEFAULT 'event',
        start_time TIMESTAMP NOT NULL,
        end_time TIMESTAMP,
        location TEXT,
        is_online BOOLEAN DEFAULT false,
        meeting_url TEXT,
        color VARCHAR(20) DEFAULT '#38BDF8',
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Resources / Files
    await client.query(`
      CREATE TABLE IF NOT EXISTS resources (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
        course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
        uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        file_url TEXT,
        file_type VARCHAR(50),
        file_size INT DEFAULT 0,
        download_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Add XP and streak columns to users
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS xp INT DEFAULT 0,
      ADD COLUMN IF NOT EXISTS streak_days INT DEFAULT 0,
      ADD COLUMN IF NOT EXISTS streak_last_date DATE,
      ADD COLUMN IF NOT EXISTS total_time_minutes INT DEFAULT 0;
    `);

    // Discussion likes tracking
    await client.query(`
      CREATE TABLE IF NOT EXISTS discussion_likes (
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        discussion_id UUID REFERENCES discussions(id) ON DELETE CASCADE,
        PRIMARY KEY (user_id, discussion_id)
      );
    `);

    // Seed default badges
    await client.query(`
      INSERT INTO badges (name, description, icon, color, criteria_type, criteria_value, xp_reward) VALUES
        ('First Steps', 'Complete your first lesson', 'star', 'yellow', 'lessons_completed', 1, 10),
        ('Quick Learner', 'Complete 10 lessons', 'zap', 'blue', 'lessons_completed', 10, 50),
        ('Knowledge Seeker', 'Complete 50 lessons', 'book', 'purple', 'lessons_completed', 50, 200),
        ('Course Champion', 'Complete your first course', 'trophy', 'gold', 'courses_completed', 1, 100),
        ('Scholar', 'Complete 3 courses', 'award', 'primary', 'courses_completed', 3, 300),
        ('Straight A', 'Achieve an A grade in any course', 'target', 'green', 'grade_a', 1, 150),
        ('On Fire', 'Maintain a 7-day learning streak', 'flame', 'orange', 'streak_days', 7, 75),
        ('Unstoppable', 'Maintain a 30-day learning streak', 'flame', 'red', 'streak_days', 30, 500),
        ('Helping Hand', 'Post 10 discussion replies', 'heart', 'pink', 'discussions_posted', 10, 50),
        ('Community Star', 'Receive 25 likes on discussions', 'star', 'gold', 'discussion_likes', 25, 100),
        ('Enrolled Explorer', 'Enroll in 5 different courses', 'compass', 'teal', 'courses_enrolled', 5, 75),
        ('Perfect Score', 'Score 100% on any assignment', 'check-circle', 'green', 'perfect_score', 1, 200)
      ON CONFLICT DO NOTHING;
    `);

    await client.query('COMMIT');
    console.log('Migration completed successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

migrate();
