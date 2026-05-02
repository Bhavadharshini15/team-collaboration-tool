import { Server } from 'socket.io';
import { verifyAccessToken } from '../config/jwt.js';

let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true
    }
  });

  // Middleware to authenticate socket connection
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication failed'));
    }

    try {
      const decoded = verifyAccessToken(token);
      socket.userId = decoded.userId;
      socket.email = decoded.email;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User ${socket.userId} connected: ${socket.id}`);

    // Join project
    socket.on('join_project', ({ projectId }) => {
      socket.join(`project:${projectId}`);
      console.log(`User ${socket.userId} joined project ${projectId}`);
    });

    // Leave project
    socket.on('leave_project', ({ projectId }) => {
      socket.leave(`project:${projectId}`);
    });

    // Join channel
    socket.on('join_channel', ({ channelId }) => {
      socket.join(`channel:${channelId}`);
      console.log(`User ${socket.userId} joined channel ${channelId}`);
    });

    // Leave channel
    socket.on('leave_channel', ({ channelId }) => {
      socket.leave(`channel:${channelId}`);
    });

    // Typing indicator
    socket.on('typing_start', ({ channelId }) => {
      socket.to(`channel:${channelId}`).emit('user_typing', {
        userId: socket.userId,
        channelId
      });
    });

    socket.on('typing_stop', ({ channelId }) => {
      socket.to(`channel:${channelId}`).emit('user_stopped_typing', {
        userId: socket.userId,
        channelId
      });
    });

    // User status update - only broadcast to shared rooms
    socket.on('update_status', ({ status }) => {
      socket.broadcast.emit('user_status_changed', {
        userId: socket.userId,
        status
      });
    });

    // Cleanup on disconnect
    socket.on('disconnect', () => {
      console.log(`User ${socket.userId} disconnected: ${socket.id}`);
      socket.leaveAll();
    });
  });

  return io;
};

export const getIO = () => io;

export const emitToUser = (userId, event, data) => {
  if (!io) return;
  io.to(`user:${userId}`).emit(event, data);
};

export const emitToChannel = (channelId, event, data) => {
  if (!io) return;
  io.to(`channel:${channelId}`).emit(event, data);
};

export const emitToProject = (projectId, event, data) => {
  if (!io) return;
  io.to(`project:${projectId}`).emit(event, data);
};
