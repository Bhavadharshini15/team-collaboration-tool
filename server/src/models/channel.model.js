import pool from '../config/db.js';

export const createChannel = async (projectId, name, description, isDirect = false) => {
  const result = await pool.query(
    `INSERT INTO channels (project_id, name, description, is_direct)
     VALUES ($1, $2, $3, $4)
     RETURNING id, project_id, name, description, is_direct, created_at`,
    [projectId, name, description || '', isDirect]
  );
  return result.rows[0];
};

export const getChannelsByProject = async (projectId) => {
  const result = await pool.query(
    `SELECT id, project_id, name, description, is_direct, created_at
     FROM channels WHERE project_id = $1
     ORDER BY name`,
    [projectId]
  );
  return result.rows;
};

export const getChannelById = async (id) => {
  const result = await pool.query(
    `SELECT id, project_id, name, description, is_direct, created_at
     FROM channels WHERE id = $1`,
    [id]
  );
  return result.rows[0];
};

export const updateChannel = async (id, name, description) => {
  const result = await pool.query(
    `UPDATE channels SET name = $1, description = $2
     WHERE id = $3
     RETURNING id, name, description, created_at`,
    [name, description, id]
  );
  return result.rows[0];
};

export const deleteChannel = async (id) => {
  await pool.query('DELETE FROM channels WHERE id = $1', [id]);
};

export const addChannelMember = async (channelId, userId) => {
  const result = await pool.query(
    `INSERT INTO channel_members (channel_id, user_id)
     VALUES ($1, $2)
     ON CONFLICT (channel_id, user_id) DO NOTHING
     RETURNING id, channel_id, user_id`,
    [channelId, userId]
  );
  return result.rows[0];
};

export const removeChannelMember = async (channelId, userId) => {
  await pool.query(
    `DELETE FROM channel_members WHERE channel_id = $1 AND user_id = $2`,
    [channelId, userId]
  );
};

export const getChannelMembers = async (channelId) => {
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, u.avatar_url, u.availability_status, cm.last_read_at
     FROM users u
     JOIN channel_members cm ON u.id = cm.user_id
     WHERE cm.channel_id = $1
     ORDER BY u.name`,
    [channelId]
  );
  return result.rows;
};

export const checkChannelMembership = async (channelId, userId) => {
  const result = await pool.query(
    `SELECT id FROM channel_members WHERE channel_id = $1 AND user_id = $2`,
    [channelId, userId]
  );
  return result.rows.length > 0;
};

export const updateLastRead = async (channelId, userId) => {
  await pool.query(
    `UPDATE channel_members SET last_read_at = CURRENT_TIMESTAMP
     WHERE channel_id = $1 AND user_id = $2`,
    [channelId, userId]
  );
};
