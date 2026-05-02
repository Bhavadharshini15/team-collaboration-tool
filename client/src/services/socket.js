import { io } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
let socket = null;

export const connectSocket = (token) => {
  if (socket) return socket;

  socket = io(API_URL, {
    auth: { token },
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinChannel = (channelId) => {
  if (socket) socket.emit('join_channel', { channelId });
};

export const leaveChannel = (channelId) => {
  if (socket) socket.emit('leave_channel', { channelId });
};

export const joinProject = (projectId) => {
  if (socket) socket.emit('join_project', { projectId });
};

export const leaveProject = (projectId) => {
  if (socket) socket.emit('leave_project', { projectId });
};

export const sendTypingIndicator = (channelId, isTyping) => {
  if (socket) {
    socket.emit(isTyping ? 'typing_start' : 'typing_stop', { channelId });
  }
};

export const updateUserStatus = (status) => {
  if (socket) socket.emit('update_status', { status });
};
