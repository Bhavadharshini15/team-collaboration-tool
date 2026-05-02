import pool from '../config/db.js';

export const createMessage = async (channelId, senderId, content, threadParentId = null) => {
  const result = await pool.query(
    `INSERT INTO messages (channel_id, sender_id, content, thread_parent_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id, channel_id, sender_id, content, thread_parent_id, created_at`,
    [channelId, senderId, content, threadParentId]
  );
  return result.rows[0];
};

export const getMessages = async (channelId, limit = 50, offset = 0) => {
  const result = await pool.query(
    `SELECT m.id, m.channel_id, m.sender_id, m.content, m.thread_parent_id, m.edited_at, m.created_at,
            u.name as sender_name, u.avatar_url as sender_avatar
     FROM messages m
     JOIN users u ON m.sender_id = u.id
     WHERE m.channel_id = $1 AND m.thread_parent_id IS NULL
     ORDER BY m.created_at DESC
     LIMIT $2 OFFSET $3`,
    [channelId, limit, offset]
  );
  return result.rows.reverse();
};

export const getThreadMessages = async (parentId) => {
  const result = await pool.query(
    `SELECT m.id, m.channel_id, m.sender_id, m.content, m.edited_at, m.created_at,
            u.name as sender_name, u.avatar_url as sender_avatar
     FROM messages m
     JOIN users u ON m.sender_id = u.id
     WHERE m.thread_parent_id = $1
     ORDER BY m.created_at ASC`,
    [parentId]
  );
  return result.rows;
};

export const getMessageById = async (id) => {
  const result = await pool.query(
    `SELECT m.id, m.channel_id, m.sender_id, m.content, m.thread_parent_id, m.edited_at, m.created_at,
            u.name as sender_name, u.avatar_url
     FROM messages m
     JOIN users u ON m.sender_id = u.id
     WHERE m.id = $1`,
    [id]
  );
  return result.rows[0];
};

export const updateMessage = async (id, content) => {
  const result = await pool.query(
    `UPDATE messages SET content = $1, edited_at = CURRENT_TIMESTAMP WHERE id = $2
     RETURNING id, content, edited_at`,
    [content, id]
  );
  return result.rows[0];
};

export const deleteMessage = async (id) => {
  await pool.query('DELETE FROM messages WHERE id = $1', [id]);
};

export const addReaction = async (messageId, userId, emoji) => {
  const result = await pool.query(
    `INSERT INTO message_reactions (message_id, user_id, emoji)
     VALUES ($1, $2, $3)
     ON CONFLICT (message_id, user_id, emoji) DO NOTHING
     RETURNING id, emoji`,
    [messageId, userId, emoji]
  );
  return result.rows[0];
};

export const removeReaction = async (messageId, userId, emoji) => {
  await pool.query(
    `DELETE FROM message_reactions WHERE message_id = $1 AND user_id = $2 AND emoji = $3`,
    [messageId, userId, emoji]
  );
};

export const getReactions = async (messageId) => {
  const result = await pool.query(
    `SELECT emoji, COUNT(*) as count, array_agg(user_id) as user_ids
     FROM message_reactions WHERE message_id = $1
     GROUP BY emoji`,
    [messageId]
  );
  return result.rows;
};

export const addMention = async (messageId, userId) => {
  const result = await pool.query(
    `INSERT INTO message_mentions (message_id, user_id)
     VALUES ($1, $2)
     ON CONFLICT (message_id, user_id) DO NOTHING
     RETURNING id`,
    [messageId, userId]
  );
  return result.rows[0];
};

export const searchMessages = async (channelId, query, limit = 20) => {
  const result = await pool.query(
    `SELECT m.id, m.channel_id, m.sender_id, m.content, m.created_at,
            u.name as sender_name, u.avatar_url
     FROM messages m
     JOIN users u ON m.sender_id = u.id
     WHERE m.channel_id = $1 AND m.content ILIKE $2
     ORDER BY m.created_at DESC
     LIMIT $3`,
    [channelId, `%${query}%`, limit]
  );
  return result.rows;
};

/**
 * Fetch messages with aggregated reactions for a channel.
 * Returns messages in ascending order with their reactions array included.
 */
export const getMessagesWithReactions = async (channelId, limit = 50, offset = 0) => {
  const result = await pool.query(
    `SELECT
       m.id, m.channel_id, m.sender_id, m.content,
       m.thread_parent_id, m.edited_at, m.created_at,
       u.name   AS sender_name,
       u.avatar_url AS sender_avatar,
       COALESCE(
         json_agg(
           json_build_object('emoji', r.emoji, 'count', r.cnt, 'user_ids', r.user_ids)
         ) FILTER (WHERE r.emoji IS NOT NULL),
         '[]'::json
       ) AS reactions
     FROM messages m
     JOIN users u ON m.sender_id = u.id
     LEFT JOIN (
       SELECT message_id, emoji,
              COUNT(*)       AS cnt,
              array_agg(user_id) AS user_ids
       FROM message_reactions
       GROUP BY message_id, emoji
     ) r ON r.message_id = m.id
     WHERE m.channel_id = $1 AND m.thread_parent_id IS NULL
     GROUP BY m.id, u.name, u.avatar_url
     ORDER BY m.created_at DESC
     LIMIT $2 OFFSET $3`,
    [channelId, limit, offset]
  );
  return result.rows.reverse();
};

