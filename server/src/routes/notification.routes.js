import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  listNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotificationHandler,
  getUnreadCountHandler
} from '../controllers/notification.controller.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', listNotifications);
router.get('/unread-count', getUnreadCountHandler);
router.put('/:id/read', markAsRead);
router.put('/read-all', markAllAsRead);
router.delete('/:id', deleteNotificationHandler);

export default router;
