import {
  createProject,
  getProjectsByUser,
  getProjectById,
  updateProject,
  deleteProject,
  addProjectMember,
  removeProjectMember,
  getProjectMembers,
  checkProjectMembership,
  getProjectActivity
} from '../models/project.model.js';

export const listProjects = async (req, res, next) => {
  try {
    const projects = await getProjectsByUser(req.user.userId);
    res.json(projects);
  } catch (error) {
    next(error);
  }
};

export const getProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const project = await getProjectById(id);

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const membership = await checkProjectMembership(id, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
};

export const createProjectHandler = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Project name is required' });
    }

    const project = await createProject(name, description || '', req.user.userId);
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

export const updateProjectHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, color } = req.body;

    const project = await getProjectById(id);

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const membership = await checkProjectMembership(id, req.user.userId);

    if (!membership || (membership.role !== 'admin' && membership.role !== 'lead')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updated = await updateProject(
      id,
      name || project.name,
      description !== undefined ? description : project.description,
      color || project.color
    );

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteProjectHandler = async (req, res, next) => {
  try {
    const { id } = req.params;

    const project = await getProjectById(id);

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const membership = await checkProjectMembership(id, req.user.userId);

    if (!membership || membership.role !== 'admin') {
      return res.status(403).json({ error: 'Only admin can delete project' });
    }

    await deleteProject(id);
    res.json({ message: 'Project deleted' });
  } catch (error) {
    next(error);
  }
};

export const getMembers = async (req, res, next) => {
  try {
    const { id } = req.params;

    const membership = await checkProjectMembership(id, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const members = await getProjectMembers(id);
    res.json(members);
  } catch (error) {
    next(error);
  }
};

export const addMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userId, role } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const membership = await checkProjectMembership(id, req.user.userId);

    if (!membership || (membership.role !== 'admin' && membership.role !== 'lead')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const member = await addProjectMember(id, userId, role || 'member');
    res.status(201).json(member);
  } catch (error) {
    next(error);
  }
};

export const removeMember = async (req, res, next) => {
  try {
    const { id, userId } = req.params;

    const membership = await checkProjectMembership(id, req.user.userId);

    if (!membership || (membership.role !== 'admin' && membership.role !== 'lead')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await removeProjectMember(id, userId);
    res.json({ message: 'Member removed' });
  } catch (error) {
    next(error);
  }
};

export const getActivity = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { limit } = req.query;

    const membership = await checkProjectMembership(id, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const activity = await getProjectActivity(id, limit || 50);
    res.json(activity);
  } catch (error) {
    next(error);
  }
};
