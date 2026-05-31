import { Request, Response } from 'express';
import pool from '../config/database';
import bcrypt from 'bcryptjs';

export const getUsers = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    const [users, count] = await Promise.all([
      pool.query(
        'SELECT id, email, name, role, is_active, preferred_language, created_at FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2',
        [Number(limit), offset]
      ),
      pool.query('SELECT COUNT(*) FROM users')
    ]);

    res.json({ users: users.rows, total: parseInt(count.rows[0].count) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, role, is_active } = req.body;

    const result = await pool.query(
      'UPDATE users SET name=$1, role=$2, is_active=$3, updated_at=NOW() WHERE id=$4 RETURNING id, email, name, role, is_active',
      [name, role, is_active, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user' });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
};

export const getServices = async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM services ORDER BY order_index');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch services' });
  }
};

export const updateService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title_en, title_ja, description_en, description_ja, icon, order_index, is_active } = req.body;

    const result = await pool.query(
      `UPDATE services SET title_en=$1, title_ja=$2, description_en=$3, description_ja=$4,
       icon=$5, order_index=$6, is_active=$7, updated_at=NOW() WHERE id=$8 RETURNING *`,
      [title_en, title_ja, description_en, description_ja, icon, order_index, is_active, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update service' });
  }
};
