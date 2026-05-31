import { Request, Response } from 'express';
import pool from '../config/database';

export const getPosts = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, category, status = 'published', lang = 'en', featured } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let whereConditions = ['p.status = $1'];
    let params: any[] = [status];
    let paramIndex = 2;

    if (category) {
      whereConditions.push(`c.slug = $${paramIndex}`);
      params.push(category);
      paramIndex++;
    }
    if (featured === 'true') {
      whereConditions.push(`p.featured = true`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const query = `
      SELECT p.id, p.title_en, p.title_ja, p.slug, p.excerpt_en, p.excerpt_ja,
             p.cover_image, p.tags, p.views, p.featured, p.published_at, p.created_at,
             c.name_en as category_name_en, c.name_ja as category_name_ja, c.slug as category_slug,
             u.name as author_name, u.avatar_url as author_avatar
      FROM blog_posts p
      LEFT JOIN blog_categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.author_id = u.id
      ${whereClause}
      ORDER BY p.published_at DESC NULLS LAST, p.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    params.push(Number(limit), offset);

    const countQuery = `SELECT COUNT(*) FROM blog_posts p LEFT JOIN blog_categories c ON p.category_id = c.id ${whereClause}`;
    const [posts, count] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, params.slice(0, -2))
    ]);

    res.json({
      posts: posts.rows,
      total: parseInt(count.rows[0].count),
      page: Number(page),
      totalPages: Math.ceil(parseInt(count.rows[0].count) / Number(limit))
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
};

export const getPost = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    
    await pool.query('UPDATE blog_posts SET views = views + 1 WHERE slug = $1', [slug]);
    
    const result = await pool.query(`
      SELECT p.*, c.name_en as category_name_en, c.name_ja as category_name_ja,
             c.slug as category_slug, u.name as author_name, u.avatar_url as author_avatar
      FROM blog_posts p
      LEFT JOIN blog_categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.author_id = u.id
      WHERE p.slug = $1 AND p.status = 'published'
    `, [slug]);

    if (!result.rows[0]) return res.status(404).json({ error: 'Post not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch post' });
  }
};

export const createPost = async (req: any, res: Response) => {
  try {
    const { title_en, title_ja, slug, content_en, content_ja, excerpt_en, excerpt_ja,
            cover_image, category_id, status, tags, featured } = req.body;

    const result = await pool.query(`
      INSERT INTO blog_posts (title_en, title_ja, slug, content_en, content_ja, excerpt_en, excerpt_ja,
        cover_image, category_id, author_id, status, tags, featured, published_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `, [title_en, title_ja, slug, content_en, content_ja, excerpt_en, excerpt_ja,
        cover_image, category_id, req.user.id, status, tags, featured || false,
        status === 'published' ? new Date() : null]);

    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    if (err.code === '23505') return res.status(409).json({ error: 'Slug already exists' });
    res.status(500).json({ error: 'Failed to create post' });
  }
};

export const updatePost = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const { title_en, title_ja, slug, content_en, content_ja, excerpt_en, excerpt_ja,
            cover_image, category_id, status, tags, featured } = req.body;

    const result = await pool.query(`
      UPDATE blog_posts SET title_en=$1, title_ja=$2, slug=$3, content_en=$4, content_ja=$5,
        excerpt_en=$6, excerpt_ja=$7, cover_image=$8, category_id=$9, status=$10, tags=$11,
        featured=$12, updated_at=NOW(),
        published_at = CASE WHEN $10 = 'published' AND published_at IS NULL THEN NOW() ELSE published_at END
      WHERE id = $13 RETURNING *
    `, [title_en, title_ja, slug, content_en, content_ja, excerpt_en, excerpt_ja,
        cover_image, category_id, status, tags, featured || false, id]);

    if (!result.rows[0]) return res.status(404).json({ error: 'Post not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update post' });
  }
};

export const deletePost = async (req: Request, res: Response) => {
  try {
    await pool.query('DELETE FROM blog_posts WHERE id = $1', [req.params.id]);
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete post' });
  }
};

export const getCategories = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT c.*, COUNT(p.id) as post_count
      FROM blog_categories c
      LEFT JOIN blog_posts p ON p.category_id = c.id AND p.status = 'published'
      GROUP BY c.id ORDER BY c.name_en
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

export const getAllPostsAdmin = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    const [posts, count] = await Promise.all([
      pool.query(`
        SELECT p.id, p.title_en, p.title_ja, p.slug, p.status, p.views, p.featured,
               p.published_at, p.created_at, c.name_en as category_name_en, u.name as author_name
        FROM blog_posts p
        LEFT JOIN blog_categories c ON p.category_id = c.id
        LEFT JOIN users u ON p.author_id = u.id
        ORDER BY p.created_at DESC LIMIT $1 OFFSET $2
      `, [Number(limit), offset]),
      pool.query('SELECT COUNT(*) FROM blog_posts')
    ]);

    res.json({ posts: posts.rows, total: parseInt(count.rows[0].count), page: Number(page) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
};
