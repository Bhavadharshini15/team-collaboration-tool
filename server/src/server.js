import http from 'http';
import app from './app.js';
import pool from './config/db.js';
import dotenv from 'dotenv';
import { initSocket } from './socket/index.js';

dotenv.config();

const PORT = process.env.PORT || 8080;

// Create HTTP server so Socket.io can share the same port
const httpServer = http.createServer(app);

// Initialize Socket.io
initSocket(httpServer);

// Test database connection then start listening
pool.query('SELECT NOW()', (err) => {
  if (err) {
    console.error('Database connection error:', err);
    process.exit(1);
  }

  console.log('Database connected successfully');

  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
