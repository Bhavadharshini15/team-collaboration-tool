import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  listProjects,
  getProject,
  createProjectHandler,
  updateProjectHandler,
  deleteProjectHandler,
  getMembers,
  addMember,
  removeMember,
  getActivity
} from '../controllers/project.controller.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', listProjects);
router.post('/', createProjectHandler);
router.get('/:id', getProject);
router.put('/:id', updateProjectHandler);
router.delete('/:id', deleteProjectHandler);

router.get('/:id/members', getMembers);
router.post('/:id/members', addMember);
router.delete('/:id/members/:userId', removeMember);

router.get('/:id/activity', getActivity);

export default router;
