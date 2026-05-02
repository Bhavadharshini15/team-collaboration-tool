import { Server } from 'socket.io';
import { socketAuth } from './socketAuth.js';
import {
  createMessage,
  getMessageById,
  updateMessage,
  deleteMessage,
  addReaction,
  removeReaction,
  getReactions,
  addMention,
} from '../models/message.model.js';
import { checkChannelMembership, updateLastRead } from '../models/channel.model.js';
import { updateUserStatus, getUserById } from '../models/user.model.js';
import { createNotification } from '../models/notification.model.js';
import pool from '../config/db.js';

/** io singleton — set once in initSocket */
let io = null;

/**
 * Map of userId (string) → Set<socketId>
 * Enables targeted delivery to a specific user across multiple tabs/devices.
 */
const userSocketMap = new Map();

/**
 * Register a socket for a user.
 */
function addUserSocket(userId, socketId) {
  if (!userSocketMap.has(userId)) {
    userSocketMap.set(userId, new Set());
  }
  userSocketMap.get(userId).add(socketId);
}

/**
 * Remove a socket for a user (on disconnect).
 */
function removeUserSocket(userId, socketId) {
  const sockets = userSocketMap.get(userId);
  if (sockets) {
    sockets.delete(socketId);
    if (sockets.size === 0) {
      userSocketMap.delete(userId);
    }
  }
}

/**
 * Emit an event to all sockets belonging to a specific userId.
 */
function emitToUser(userId, event, data) {
  const sockets = userSocketMap.get(String(userId));
  if (sockets && io) {
    sockets.forEach((socketId) => {
      io.to(socketId).emit(event, data);
    });
  }
}

/**
 * Returns the io instance (after initSocket is called).
 */
export function getIO() {
  return io;
}

/**
 * Expose emitToUser so REST controllers can push to specific users.
 */
export { emitToUser };

/**
 * Parse @mentions from a message string.
 * Returns an array of lowercase names.
 */
function extractMentions(content) {
  const regex = /@(\w+)/g;
  const mentions = [];
  let match;
  while ((match = regex.exec(content)) !== null) {
    mentions.push(match[1].toLowerCase());
  }
  return mentions;
}

/**
 * Fetch mention targets by name and create mention records + notifications.
 */
async function processMentions(content, messageId, senderId, channelId) {
  const names = extractMentions(content);
  if (names.length === 0) return;

  for (const name of names) {
    try {
      const result = await pool.query(
        `SELECT id, name FROM users WHERE LOWER(name) = $1 LIMIT 1`,
        [name]
      );
      if (result.rows.length > 0) {
        const mentionedUser = result.rows[0];
        if (mentionedUser.id === senderId) continue; // skip self-mentions

        // Persist mention
        await addMention(messageId, mentionedUser.id);

        // Create notification
        const sender = await getUserById(senderId);
        await createNotification(
          mentionedUser.id,
          'mention',
          'message',
          messageId,
          `${sender.name} mentioned you in a message`
        );

        // Push real-time notification
        emitToUser(mentionedUser.id, 'new_notification', {
          type: 'mention',
          refType: 'message',
          refId: messageId,
          message: `${sender.name} mentioned you in a message`,
          channelId,
        });
      }
    } catch (err) {
      console.error('[Socket] mention processing error:', err.message);
    }
  }
}

/**
 * Fetch a message with enriched sender info and current reactions.
 */
async function getEnrichedMessage(messageId) {
  const msg = await getMessageById(messageId);
  if (!msg) return null;
  const reactions = await getReactions(messageId);
  return { ...msg, reactions };
}

/**
 * Initialize Socket.io on the given HTTP server.
 * Should be called once from server.js after creating the http server.
 */
export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Apply JWT authentication middleware
  io.use(socketAuth);

  io.on('connection', (socket) => {
    const userId = String(socket.user.userId);
    const userEmail = socket.user.email;

    console.log(`[Socket] Connected: ${userEmail} (socket: ${socket.id})`);

    // Track user→socket mapping
    addUserSocket(userId, socket.id);

    // ──────────────────────────────────────────────
    // Room management
    // ──────────────────────────────────────────────

    socket.on('join_channel', async ({ channelId }) => {
      if (!channelId) return;
      const isMember = await checkChannelMembership(channelId, socket.user.userId).catch(() => false);
      if (isMember) {
        socket.join(`channel:${channelId}`);
        console.log(`[Socket] ${userEmail} joined channel:${channelId}`);
      }
    });

    socket.on('leave_channel', ({ channelId }) => {
      if (!channelId) return;
      socket.leave(`channel:${channelId}`);
      console.log(`[Socket] ${userEmail} left channel:${channelId}`);
    });

    // ──────────────────────────────────────────────
    // Messaging
    // ──────────────────────────────────────────────

    socket.on('send_message', async ({ channelId, content, threadParentId }) => {
      if (!channelId || !content?.trim()) return;

      try {
        const isMember = await checkChannelMembership(channelId, socket.user.userId);
        if (!isMember) return socket.emit('error', { message: 'Not a member of this channel' });

        const message = await createMessage(channelId, socket.user.userId, content.trim(), threadParentId || null);
        const enriched = await getEnrichedMessage(message.id);

        // Broadcast to all members in the channel room
        io.to(`channel:${channelId}`).emit('new_message', enriched);

        // Process @mentions
        await processMentions(content, message.id, socket.user.userId, channelId);

        // Update last_read for sender
        await updateLastRead(channelId, socket.user.userId).catch(() => {});
      } catch (err) {
        console.error('[Socket] send_message error:', err.message);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('edit_message', async ({ messageId, content }) => {
      if (!messageId || !content?.trim()) return;

      try {
        const message = await getMessageById(messageId);
        if (!message) return socket.emit('error', { message: 'Message not found' });
        if (message.sender_id !== socket.user.userId) {
          return socket.emit('error', { message: 'Can only edit own messages' });
        }

        const updated = await updateMessage(messageId, content.trim());
        io.to(`channel:${message.channel_id}`).emit('message_updated', {
          messageId,
          channelId: message.channel_id,
          content: updated.content,
          editedAt: updated.edited_at,
        });
      } catch (err) {
        console.error('[Socket] edit_message error:', err.message);
        socket.emit('error', { message: 'Failed to edit message' });
      }
    });

    socket.on('delete_message', async ({ messageId }) => {
      if (!messageId) return;

      try {
        const message = await getMessageById(messageId);
        if (!message) return;
        if (message.sender_id !== socket.user.userId) {
          return socket.emit('error', { message: 'Can only delete own messages' });
        }

        await deleteMessage(messageId);
        io.to(`channel:${message.channel_id}`).emit('message_deleted', {
          messageId,
          channelId: message.channel_id,
        });
      } catch (err) {
        console.error('[Socket] delete_message error:', err.message);
        socket.emit('error', { message: 'Failed to delete message' });
      }
    });

    // ──────────────────────────────────────────────
    // Reactions
    // ──────────────────────────────────────────────

    socket.on('add_reaction', async ({ messageId, emoji }) => {
      if (!messageId || !emoji) return;

      try {
        const message = await getMessageById(messageId);
        if (!message) return;
        const isMember = await checkChannelMembership(message.channel_id, socket.user.userId);
        if (!isMember) return;

        await addReaction(messageId, socket.user.userId, emoji);
        const reactions = await getReactions(messageId);

        io.to(`channel:${message.channel_id}`).emit('reaction_updated', {
          messageId,
          channelId: message.channel_id,
          reactions,
        });
      } catch (err) {
        console.error('[Socket] add_reaction error:', err.message);
      }
    });

    socket.on('remove_reaction', async ({ messageId, emoji }) => {
      if (!messageId || !emoji) return;

      try {
        const message = await getMessageById(messageId);
        if (!message) return;

        await removeReaction(messageId, socket.user.userId, emoji);
        const reactions = await getReactions(messageId);

        io.to(`channel:${message.channel_id}`).emit('reaction_updated', {
          messageId,
          channelId: message.channel_id,
          reactions,
        });
      } catch (err) {
        console.error('[Socket] remove_reaction error:', err.message);
      }
    });

    // ──────────────────────────────────────────────
    // Typing indicators
    // ──────────────────────────────────────────────

    socket.on('typing_start', async ({ channelId }) => {
      if (!channelId) return;
      const isMember = await checkChannelMembership(channelId, socket.user.userId).catch(() => false);
      if (!isMember) return;

      socket.to(`channel:${channelId}`).emit('user_typing', {
        channelId,
        userId: socket.user.userId,
        name: socket.user.name || socket.user.email,
      });
    });

    socket.on('typing_stop', ({ channelId }) => {
      if (!channelId) return;
      socket.to(`channel:${channelId}`).emit('user_stopped_typing', {
        channelId,
        userId: socket.user.userId,
      });
    });

    // ──────────────────────────────────────────────
    // User presence / status
    // ──────────────────────────────────────────────

    socket.on('update_status', async ({ status }) => {
      const allowed = ['online', 'away', 'busy', 'offline'];
      if (!allowed.includes(status)) return;

      try {
        await updateUserStatus(socket.user.userId, status);
        // Broadcast to everyone — clients filter what they care about
        io.emit('user_status_changed', { userId: socket.user.userId, status });
      } catch (err) {
        console.error('[Socket] update_status error:', err.message);
      }
    });

    // ──────────────────────────────────────────────
    // Disconnect
    // ──────────────────────────────────────────────

    socket.on('disconnect', async (reason) => {
      console.log(`[Socket] Disconnected: ${userEmail} — reason: ${reason}`);
      removeUserSocket(userId, socket.id);

      // Only set offline if the user has no more active sockets
      if (!userSocketMap.has(userId)) {
        try {
          await updateUserStatus(socket.user.userId, 'offline');
          io.emit('user_status_changed', { userId: socket.user.userId, status: 'offline' });
        } catch (err) {
          console.error('[Socket] offline status update error:', err.message);
        }
      }
    });
  });

  console.log('[Socket] Socket.io initialized');
  return io;
}
