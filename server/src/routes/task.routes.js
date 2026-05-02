import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import {
  createTaskHandler,
  listTasks,
  getTask,
  updateTaskHandler,
  deleteTaskHandler,
  updateStatus,
  reorderHandler,
  getComments,
  addComment,
  deleteComment,
  uploadAttachment,
  getAttachments,
  deleteAttachment
} from '../controllers/task.controller.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', listTasks);
router.post('/', createTaskHandler);
router.get('/:id', getTask);
router.put('/:id', updateTaskHandler);
router.delete('/:id', deleteTaskHandler);

router.put('/:id/status', updateStatus);
router.put('/reorder', reorderHandler);

router.get('/:taskId/comments', getComments);
router.post('/:taskId/comments', addComment);
router.delete('/:taskId/comments/:commentId', deleteComment);

router.post('/:taskId/attachments', upload.single('file'), uploadAttachment);
router.get('/:taskId/attachments', getAttachments);
router.delete('/:taskId/attachments/:attachmentId', deleteAttachment);

export default router;
