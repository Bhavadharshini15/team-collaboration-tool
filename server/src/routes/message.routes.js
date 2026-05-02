import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  getChannelMessages,
  sendMessage,
  getThreadMessagesHandler,
  editMessage,
  deleteMessageHandler,
  addReactionHandler,
  removeReactionHandler,
  searchMessagesHandler,
} from '../controllers/message.controller.js';

const router = express.Router();

router.use(authenticateToken);

// Channel messages
router.get('/:channelId', getChannelMessages);
router.post('/:channelId', sendMessage);
router.get('/:channelId/search', searchMessagesHandler);

// Thread replies
router.get('/thread/:messageId', getThreadMessagesHandler);

// Message operations
router.put('/:messageId', editMessage);
router.delete('/:messageId', deleteMessageHandler);

// Reactions
router.post('/:messageId/reactions', addReactionHandler);
router.delete('/:messageId/reactions', removeReactionHandler);

export default router;
