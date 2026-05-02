import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { getMe, updateProfile, updateStatus, getUserProfile, searchUser } from '../controllers/user.controller.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/me', getMe);
router.put('/me', updateProfile);
router.put('/me/status', updateStatus);
router.get('/search', searchUser);
router.get('/:id', getUserProfile);

export default router;
