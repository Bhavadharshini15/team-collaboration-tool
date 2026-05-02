import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  listChannels,
  createChannelHandler,
  getChannel,
  updateChannelHandler,
  deleteChannelHandler,
  getMembers,
  addMember,
  removeMember
} from '../controllers/channel.controller.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', listChannels);
router.post('/', createChannelHandler);
router.get('/:id', getChannel);
router.put('/:id', updateChannelHandler);
router.delete('/:id', deleteChannelHandler);

router.get('/:id/members', getMembers);
router.post('/:id/members', addMember);
router.delete('/:id/members/:userId', removeMember);

export default router;
