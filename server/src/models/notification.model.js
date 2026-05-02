import pool from '../config/db.js';

export const createNotification = async (userId, type, refType, refId, message) => {
  const result = await pool.query(
    `INSERT INTO notifications (user_id, type, ref_type, ref_id, message)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, user_id, type, ref_type, ref_id, message, read, created_at`,
    [userId, type, refType, refId, message]
  );
  return result.rows[0];
};

export const getNotifications = async (userId, unreadOnly = false) => {
  let query = `SELECT id, type, ref_type, ref_id, message, read, created_at
               FROM notifications WHERE user_id = $1`;

  const params = [userId];

  if (unreadOnly) {
    query += ` AND read = FALSE`;
  }

  query += ` ORDER BY created_at DESC LIMIT 50`;

  const result = await pool.query(query, params);
  return result.rows;
};

export const markNotificationAsRead = async (notificationId) => {
  const result = await pool.query(
    `UPDATE notifications SET read = TRUE WHERE id = $1
     RETURNING id, read`,
    [notificationId]
  );
  return result.rows[0];
};

export const markAllNotificationsAsRead = async (userId) => {
  await pool.query(
    `UPDATE notifications SET read = TRUE WHERE user_id = $1 AND read = FALSE`,
    [userId]
  );
};

export const deleteNotification = async (notificationId) => {
  await pool.query('DELETE FROM notifications WHERE id = $1', [notificationId]);
};

export const getUnreadCount = async (userId) => {
  const result = await pool.query(
    `SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND read = FALSE`,
    [userId]
  );
  return parseInt(result.rows[0].count);
};
