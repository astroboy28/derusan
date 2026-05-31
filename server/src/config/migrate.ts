import pool from './database';

const createTables = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('admin', 'user')),
        is_active BOOLEAN DEFAULT true,
        avatar_url TEXT,
        preferred_language VARCHAR(10) DEFAULT 'en',
        email_verified BOOLEAN DEFAULT false,
        verification_token VARCHAR(255),
        reset_token VARCHAR(255),
        reset_token_expires TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // Blog categories
    await client.query(`
      CREATE TABLE IF NOT EXISTS blog_categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name_en VARCHAR(255) NOT NULL,
        name_ja VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // Blog posts table
    await client.query(`
      CREATE TABLE IF NOT EXISTS blog_posts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title_en VARCHAR(500) NOT NULL,
        title_ja VARCHAR(500) NOT NULL,
        slug VARCHAR(500) UNIQUE NOT NULL,
        content_en TEXT NOT NULL,
        content_ja TEXT NOT NULL,
        excerpt_en TEXT,
        excerpt_ja TEXT,
        cover_image TEXT,
        category_id UUID REFERENCES blog_categories(id) ON DELETE SET NULL,
        author_id UUID REFERENCES users(id) ON DELETE SET NULL,
        status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
        tags TEXT[],
        views INTEGER DEFAULT 0,
        featured BOOLEAN DEFAULT false,
        published_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // Contact messages
    await client.query(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        subject VARCHAR(500),
        message TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied', 'archived')),
        replied_at TIMESTAMPTZ,
        ip_address VARCHAR(50),
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // Newsletter subscribers
    await client.query(`
      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255),
        is_active BOOLEAN DEFAULT true,
        preferred_language VARCHAR(10) DEFAULT 'en',
        unsubscribe_token VARCHAR(255) UNIQUE,
        subscribed_at TIMESTAMPTZ DEFAULT NOW(),
        unsubscribed_at TIMESTAMPTZ
      );
    `);

    // Newsletter campaigns
    await client.query(`
      CREATE TABLE IF NOT EXISTS newsletter_campaigns (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        subject_en VARCHAR(500) NOT NULL,
        subject_ja VARCHAR(500) NOT NULL,
        content_en TEXT NOT NULL,
        content_ja TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'scheduled')),
        sent_at TIMESTAMPTZ,
        scheduled_at TIMESTAMPTZ,
        recipients_count INTEGER DEFAULT 0,
        created_by UUID REFERENCES users(id),
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // Services table (for CMS)
    await client.query(`
      CREATE TABLE IF NOT EXISTS services (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title_en VARCHAR(255) NOT NULL,
        title_ja VARCHAR(255) NOT NULL,
        description_en TEXT NOT NULL,
        description_ja TEXT NOT NULL,
        icon VARCHAR(100),
        order_index INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // Site settings
    await client.query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        key VARCHAR(255) PRIMARY KEY,
        value TEXT,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // Blog comments
    await client.query(`
      CREATE TABLE IF NOT EXISTS blog_comments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        post_id UUID REFERENCES blog_posts(id) ON DELETE CASCADE,
        author_id UUID REFERENCES users(id) ON DELETE SET NULL,
        author_name VARCHAR(255),
        author_email VARCHAR(255),
        content TEXT NOT NULL,
        is_approved BOOLEAN DEFAULT false,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // Insert default admin user
    const bcrypt = require('bcryptjs');
    const adminPassword = await bcrypt.hash('Admin@Derusan2024!', 12);
    await client.query(`
      INSERT INTO users (email, password_hash, name, role, is_active, email_verified)
      VALUES ('admin@derusan.com', $1, 'Admin', 'admin', true, true)
      ON CONFLICT (email) DO NOTHING;
    `, [adminPassword]);

    // Insert default services
    await client.query(`
      INSERT INTO services (title_en, title_ja, description_en, description_ja, icon, order_index) VALUES
      ('Web Development', 'ウェブ開発', 'Modern, responsive web applications built with cutting-edge technologies.', '最先端技術で構築された、モダンでレスポンシブなウェブアプリケーション。', 'Code2', 1),
      ('Cloud Solutions', 'クラウドソリューション', 'Scalable cloud infrastructure and migration services for growing businesses.', '成長するビジネスのためのスケーラブルなクラウドインフラとマイグレーションサービス。', 'Cloud', 2),
      ('AI & Machine Learning', 'AIと機械学習', 'Intelligent automation and data-driven insights to transform your operations.', 'インテリジェントな自動化とデータ駆動の洞察でオペレーションを変革。', 'Brain', 3),
      ('Cybersecurity', 'サイバーセキュリティ', 'Protect your digital assets with enterprise-grade security solutions.', 'エンタープライズグレードのセキュリティソリューションでデジタル資産を保護。', 'Shield', 4),
      ('Mobile Development', 'モバイル開発', 'Native and cross-platform mobile apps for iOS and Android.', 'iOSとAndroid向けのネイティブおよびクロスプラットフォームのモバイルアプリ。', 'Smartphone', 5),
      ('Digital Strategy', 'デジタル戦略', 'Strategic consulting to accelerate your digital transformation journey.', 'デジタルトランスフォーメーションを加速するための戦略的コンサルティング。', 'TrendingUp', 6)
      ON CONFLICT DO NOTHING;
    `);

    // Insert default blog categories
    await client.query(`
      INSERT INTO blog_categories (name_en, name_ja, slug) VALUES
      ('Technology', 'テクノロジー', 'technology'),
      ('Innovation', 'イノベーション', 'innovation'),
      ('Business', 'ビジネス', 'business'),
      ('Design', 'デザイン', 'design')
      ON CONFLICT DO NOTHING;
    `);

    await client.query('COMMIT');
    console.log('✅ Database migration completed successfully');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
};

createTables();
