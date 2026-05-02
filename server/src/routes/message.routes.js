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
  searchMessagesHandler
} from '../controllers/message.controller.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/channel/:channelId', getChannelMessages);
router.post('/channel/:channelId', sendMessage);

router.get('/:messageId/thread', getThreadMessagesHandler);
router.put('/:messageId', editMessage);
router.delete('/:messageId', deleteMessageHandler);

router.post('/:messageId/reactions', addReactionHandler);
router.delete('/:messageId/reactions', removeReactionHandler);

router.get('/channel/:channelId/search', searchMessagesHandler);

export default router;
