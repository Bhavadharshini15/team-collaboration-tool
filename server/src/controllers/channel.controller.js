import {
  createChannel,
  getChannelsByProject,
  getChannelById,
  updateChannel,
  deleteChannel,
  addChannelMember,
  removeChannelMember,
  getChannelMembers,
  checkChannelMembership
} from '../models/channel.model.js';
import { checkProjectMembership } from '../models/project.model.js';

export const listChannels = async (req, res, next) => {
  try {
    const { projectId } = req.query;

    if (projectId) {
      const membership = await checkProjectMembership(projectId, req.user.userId);
      if (!membership) {
        return res.status(403).json({ error: 'Access denied' });
      }
      const channels = await getChannelsByProject(projectId);
      return res.json(channels);
    }

    const pool = (await import('../config/db.js')).default;
    const result = await pool.query(`
      SELECT DISTINCT c.* FROM channels c
      JOIN channel_members cm ON c.id = cm.channel_id
      WHERE cm.user_id = $1
      ORDER BY c.created_at DESC
    `, [req.user.userId]);

    res.json(result.rows || []);
  } catch (error) {
    next(error);
  }
};

export const createChannelHandler = async (req, res, next) => {
  try {
    const { projectId, name, description, isDirect } = req.body;

    if (!projectId || !name) {
      return res.status(400).json({ error: 'Project ID and channel name are required' });
    }

    const membership = await checkProjectMembership(projectId, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const channel = await createChannel(projectId, name, description || '', isDirect || false);

    // Add creator as member
    await addChannelMember(channel.id, req.user.userId);

    res.status(201).json(channel);
  } catch (error) {
    next(error);
  }
};

export const getChannel = async (req, res, next) => {
  try {
    const { id } = req.params;

    const channel = await getChannelById(id);

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    const isMember = await checkChannelMembership(id, req.user.userId);

    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(channel);
  } catch (error) {
    next(error);
  }
};

export const updateChannelHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const channel = await getChannelById(id);

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    const isMember = await checkChannelMembership(id, req.user.userId);

    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updated = await updateChannel(id, name || channel.name, description !== undefined ? description : channel.description);
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteChannelHandler = async (req, res, next) => {
  try {
    const { id } = req.params;

    const channel = await getChannelById(id);

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    const membership = await checkProjectMembership(channel.project_id, req.user.userId);

    if (!membership || (membership.role !== 'admin' && membership.role !== 'lead')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await deleteChannel(id);
    res.json({ message: 'Channel deleted' });
  } catch (error) {
    next(error);
  }
};

export const getMembers = async (req, res, next) => {
  try {
    const { id } = req.params;

    const isMember = await checkChannelMembership(id, req.user.userId);

    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const members = await getChannelMembers(id);
    res.json(members);
  } catch (error) {
    next(error);
  }
};

export const addMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const isMember = await checkChannelMembership(id, req.user.userId);

    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await addChannelMember(id, userId);
    res.status(201).json({ message: 'Member added' });
  } catch (error) {
    next(error);
  }
};

export const removeMember = async (req, res, next) => {
  try {
    const { id, userId } = req.params;

    const isMember = await checkChannelMembership(id, req.user.userId);

    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await removeChannelMember(id, userId);
    res.json({ message: 'Member removed' });
  } catch (error) {
    next(error);
  }
};
