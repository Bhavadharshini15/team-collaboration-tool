import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  getUnreadCount
} from '../models/notification.model.js';

export const listNotifications = async (req, res, next) => {
  try {
    const { unreadOnly } = req.query;
    const notifications = await getNotifications(
      req.user.userId,
      unreadOnly === 'true'
    );
    res.json(notifications);
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notification = await markNotificationAsRead(id);
    res.json(notification);
  } catch (error) {
    next(error);
  }
};

export const markAllAsRead = async (req, res, next) => {
  try {
    await markAllNotificationsAsRead(req.user.userId);
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

export const deleteNotificationHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    await deleteNotification(id);
    res.json({ message: 'Notification deleted' });
  } catch (error) {
    next(error);
  }
};

export const getUnreadCountHandler = async (req, res, next) => {
  try {
    const count = await getUnreadCount(req.user.userId);
    res.json({ unreadCount: count });
  } catch (error) {
    next(error);
  }
};
