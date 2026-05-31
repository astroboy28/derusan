import { Request, Response } from 'express';
import pool from '../config/database';

export const submitContact = async (req: Request, res: Response) => {
  try {
    const { name, email, subject, message } = req.body;
    const ip = req.ip;

    const result = await pool.query(
      `INSERT INTO contact_messages (name, email, subject, message, ip_address)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, created_at`,
      [name, email, subject, message, ip]
    );

    res.status(201).json({
      message: 'Message sent successfully',
      id: result.rows[0].id
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send message' });
  }
};

export const getMessages = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    let whereClause = '';
    let params: any[] = [Number(limit), offset];
    
    if (status) {
      whereClause = 'WHERE status = $3';
      params.push(status);
    }

    const countParams = status ? [status] : [];
    const countWhere = status ? 'WHERE status = $1' : '';
    const [messages, count] = await Promise.all([
      pool.query(`SELECT * FROM contact_messages ${whereClause} ORDER BY created_at DESC LIMIT $1 OFFSET $2`, params),
      pool.query(`SELECT COUNT(*) FROM contact_messages ${countWhere}`, countParams)
    ]);

    res.json({ messages: messages.rows, total: parseInt(count.rows[0].count), page: Number(page) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

export const updateMessageStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    await pool.query(
      'UPDATE contact_messages SET status = $1, replied_at = CASE WHEN $1 = \'replied\' THEN NOW() ELSE replied_at END WHERE id = $2',
      [status, id]
    );
    res.json({ message: 'Status updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status' });
  }
};

export const subscribe = async (req: Request, res: Response) => {
  try {
    const { email, name, preferred_language = 'en' } = req.body;
    const { v4: uuidv4 } = require('uuid');
    const token = uuidv4();

    const result = await pool.query(
      `INSERT INTO newsletter_subscribers (email, name, preferred_language, unsubscribe_token)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO UPDATE SET is_active = true, name = $2
       RETURNING id`,
      [email, name, preferred_language, token]
    );

    res.status(201).json({ message: 'Subscribed successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Subscription failed' });
  }
};

export const unsubscribe = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    await pool.query(
      'UPDATE newsletter_subscribers SET is_active = false, unsubscribed_at = NOW() WHERE unsubscribe_token = $1',
      [token]
    );
    res.json({ message: 'Unsubscribed successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Unsubscription failed' });
  }
};

export const getSubscribers = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    const [subs, count] = await Promise.all([
      pool.query('SELECT id, email, name, preferred_language, is_active, subscribed_at FROM newsletter_subscribers ORDER BY subscribed_at DESC LIMIT $1 OFFSET $2', [Number(limit), offset]),
      pool.query('SELECT COUNT(*) FROM newsletter_subscribers')
    ]);

    res.json({ subscribers: subs.rows, total: parseInt(count.rows[0].count) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch subscribers' });
  }
};

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const [posts, contacts, subscribers, users] = await Promise.all([
      pool.query('SELECT COUNT(*) as total, COUNT(CASE WHEN status=\'published\' THEN 1 END) as published FROM blog_posts'),
      pool.query('SELECT COUNT(*) as total, COUNT(CASE WHEN status=\'unread\' THEN 1 END) as unread FROM contact_messages'),
      pool.query('SELECT COUNT(*) as total FROM newsletter_subscribers WHERE is_active=true'),
      pool.query('SELECT COUNT(*) as total FROM users')
    ]);

    res.json({
      posts: posts.rows[0],
      contacts: contacts.rows[0],
      subscribers: subscribers.rows[0],
      users: users.rows[0]
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};
