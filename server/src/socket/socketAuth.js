import { verifyAccessToken } from '../config/jwt.js';

/**
 * Socket.io middleware that authenticates connections via JWT.
 * Reads the token from socket.handshake.auth.token
 * Sets socket.user = { userId, email, role } on success.
 */
export const socketAuth = (socket, next) => {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error('Authentication token required'));
  }

  try {
    const decoded = verifyAccessToken(token);
    socket.user = decoded;
    next();
  } catch (err) {
    next(new Error('Invalid or expired token'));
  }
};
