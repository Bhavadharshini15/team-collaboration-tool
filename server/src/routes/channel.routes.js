import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  listChannels,
  getChannel,
  createChannelHandler,
  updateChannelHandler,
  deleteChannelHandler,
  listChannelMembers,
  addMemberHandler,
  removeMemberHandler,
  markChannelRead,
  createOrGetDM,
} from '../controllers/channel.controller.js';

const router = express.Router();

router.use(authenticateToken);

// DM — must come before /:id to avoid param collision
router.post('/dm', createOrGetDM);

// Channels by project
router.get('/project/:projectId', listChannels);

// Channel CRUD
router.post('/', createChannelHandler);
router.get('/:id', getChannel);
router.put('/:id', updateChannelHandler);
router.delete('/:id', deleteChannelHandler);

// Member management
router.get('/:id/members', listChannelMembers);
router.post('/:id/members', addMemberHandler);
router.delete('/:id/members/:userId', removeMemberHandler);

// Mark as read
router.post('/:id/read', markChannelRead);

export default router;
