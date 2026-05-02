import pool from '../config/db.js';
import bcrypt from 'bcryptjs';

export const createUser = async (email, password, name) => {
  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (email, password_hash, name, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, email, name, role, availability_status, created_at`,
    [email, hashedPassword, name, 'member']
  );
  return result.rows[0];
};

export const getUserByEmail = async (email) => {
  const result = await pool.query(
    `SELECT id, email, password_hash, name, role, availability_status, avatar_url, last_seen, created_at
     FROM users WHERE email = $1`,
    [email]
  );
  return result.rows[0];
};

export const getUserById = async (id) => {
  const result = await pool.query(
    `SELECT id, email, name, role, availability_status, avatar_url, last_seen, created_at
     FROM users WHERE id = $1`,
    [id]
  );
  return result.rows[0];
};

export const updateUserProfile = async (userId, name, avatarUrl) => {
  const result = await pool.query(
    `UPDATE users SET name = $1, avatar_url = $2 WHERE id = $3
     RETURNING id, email, name, role, availability_status, avatar_url, created_at`,
    [name, avatarUrl, userId]
  );
  return result.rows[0];
};

export const updateUserStatus = async (userId, status) => {
  const result = await pool.query(
    `UPDATE users SET availability_status = $1, last_seen = CURRENT_TIMESTAMP WHERE id = $2
     RETURNING id, email, name, availability_status, last_seen`,
    [status, userId]
  );
  return result.rows[0];
};

export const verifyPassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

export const searchUsers = async (query) => {
  const result = await pool.query(
    `SELECT id, email, name, avatar_url, availability_status
     FROM users WHERE name ILIKE $1 OR email ILIKE $1
     LIMIT 20`,
    [`%${query}%`]
  );
  return result.rows;
};
