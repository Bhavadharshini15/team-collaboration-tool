import {
  createMessage,
  getMessages,
  getMessagesWithReactions,
  getThreadMessages,
  getMessageById,
  updateMessage,
  deleteMessage,
  addReaction,
  removeReaction,
  getReactions,
  addMention,
  searchMessages
} from '../models/message.model.js';
import { checkChannelMembership } from '../models/channel.model.js';
import { getUserById } from '../models/user.model.js';
import { createNotification } from '../models/notification.model.js';
import { getIO, emitToUser } from '../socket/index.js';
import pool from '../config/db.js';

// ────────────────────────────────────────────────
// Helper: process @mentions
// ────────────────────────────────────────────────
async function processMentions(content, messageId, senderId, channelId) {
  const regex = /@(\w+)/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    const name = match[1].toLowerCase();
    try {
      const result = await pool.query(
        `SELECT id, name FROM users WHERE LOWER(name) = $1 LIMIT 1`,
        [name]
      );
      if (result.rows.length > 0) {
        const mentioned = result.rows[0];
        if (mentioned.id === senderId) continue;
        await addMention(messageId, mentioned.id);
        const sender = await getUserById(senderId);
        const notif = await createNotification(
          mentioned.id,
          'mention',
          'message',
          messageId,
          `${sender.name} mentioned you in a message`
        );
        emitToUser(mentioned.id, 'new_notification', {
          ...notif,
          channelId,
        });
      }
    } catch (err) {
      console.error('[message controller] mention error:', err.message);
    }
  }
}

export const getChannelMessages = async (req, res, next) => {
  try {
    const { channelId } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const isMember = await checkChannelMembership(channelId, req.user.userId);

    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const messages = await getMessagesWithReactions(channelId, parseInt(limit), parseInt(offset));
    res.json(messages);
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const { channelId } = req.params;
    const { content, threadParentId } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    const isMember = await checkChannelMembership(channelId, req.user.userId);

    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const message = await createMessage(channelId, req.user.userId, content, threadParentId || null);

    // Fetch full message with sender info
    const enriched = await getMessageById(message.id);
    const reactions = await getReactions(message.id);
    const fullMessage = { ...enriched, reactions };

    // Broadcast via Socket.io if available
    const io = getIO();
    if (io) {
      io.to(`channel:${channelId}`).emit('new_message', fullMessage);
    }

    // Process @mentions asynchronously
    processMentions(content, message.id, req.user.userId, channelId).catch(() => {});

    res.status(201).json(fullMessage);
  } catch (error) {
    next(error);
  }
};

export const getThreadMessagesHandler = async (req, res, next) => {
  try {
    const { messageId } = req.params;

    const parentMessage = await getMessageById(messageId);

    if (!parentMessage) {
      return res.status(404).json({ error: 'Message not found' });
    }

    const isMember = await checkChannelMembership(parentMessage.channel_id, req.user.userId);

    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const threadMessages = await getThreadMessages(messageId);
    res.json(threadMessages);
  } catch (error) {
    next(error);
  }
};

export const editMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    const message = await getMessageById(messageId);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    if (message.sender_id !== req.user.userId) {
      return res.status(403).json({ error: 'Can only edit own messages' });
    }

    const updated = await updateMessage(messageId, content);

    // Broadcast update via Socket.io
    const io = getIO();
    if (io) {
      io.to(`channel:${message.channel_id}`).emit('message_updated', {
        messageId,
        channelId: message.channel_id,
        content: updated.content,
        editedAt: updated.edited_at,
      });
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteMessageHandler = async (req, res, next) => {
  try {
    const { messageId } = req.params;

    const message = await getMessageById(messageId);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    if (message.sender_id !== req.user.userId) {
      return res.status(403).json({ error: 'Can only delete own messages' });
    }

    const channelId = message.channel_id;
    await deleteMessage(messageId);

    // Broadcast deletion via Socket.io
    const io = getIO();
    if (io) {
      io.to(`channel:${channelId}`).emit('message_deleted', { messageId, channelId });
    }

    res.json({ message: 'Message deleted' });
  } catch (error) {
    next(error);
  }
};

export const addReactionHandler = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;

    if (!emoji) {
      return res.status(400).json({ error: 'Emoji is required' });
    }

    const message = await getMessageById(messageId);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    const isMember = await checkChannelMembership(message.channel_id, req.user.userId);

    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await addReaction(messageId, req.user.userId, emoji);
    const reactions = await getReactions(messageId);

    // Broadcast reaction update
    const io = getIO();
    if (io) {
      io.to(`channel:${message.channel_id}`).emit('reaction_updated', {
        messageId,
        channelId: message.channel_id,
        reactions,
      });
    }

    res.status(201).json({ reactions });
  } catch (error) {
    next(error);
  }
};

export const removeReactionHandler = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;

    if (!emoji) {
      return res.status(400).json({ error: 'Emoji is required' });
    }

    const message = await getMessageById(messageId);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    await removeReaction(messageId, req.user.userId, emoji);
    const reactions = await getReactions(messageId);

    // Broadcast reaction update
    const io = getIO();
    if (io) {
      io.to(`channel:${message.channel_id}`).emit('reaction_updated', {
        messageId,
        channelId: message.channel_id,
        reactions,
      });
    }

    res.json({ reactions });
  } catch (error) {
    next(error);
  }
};

export const searchMessagesHandler = async (req, res, next) => {
  try {
    const { channelId } = req.params;
    const { q, limit = 20 } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const isMember = await checkChannelMembership(channelId, req.user.userId);

    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const messages = await searchMessages(channelId, q, parseInt(limit));
    res.json(messages);
  } catch (error) {
    next(error);
  }
};
