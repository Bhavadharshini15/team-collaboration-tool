import {
  createChannel,
  getChannelsByProject,
  getChannelById,
  updateChannel,
  deleteChannel,
  addChannelMember,
  removeChannelMember,
  getChannelMembers,
  checkChannelMembership,
  updateLastRead,
} from '../models/channel.model.js';
import { checkProjectMembership } from '../models/project.model.js';
import pool from '../config/db.js';

// ────────────────────────────────────────────────
// List channels for a project
// ────────────────────────────────────────────────
export const listChannels = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const membership = await checkProjectMembership(projectId, req.user.userId);
    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const channels = await getChannelsByProject(projectId);
    res.json(channels);
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────
// Get a single channel
// ────────────────────────────────────────────────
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

// ────────────────────────────────────────────────
// Create a channel inside a project
// ────────────────────────────────────────────────
export const createChannelHandler = async (req, res, next) => {
  try {
    const { projectId, name, description } = req.body;

    if (!projectId || !name) {
      return res.status(400).json({ error: 'projectId and name are required' });
    }

    const membership = await checkProjectMembership(projectId, req.user.userId);
    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Only admin/lead can create channels
    if (membership.role !== 'admin' && membership.role !== 'lead') {
      return res.status(403).json({ error: 'Only admin or lead can create channels' });
    }

    const channel = await createChannel(projectId, name, description || '');

    // Add creator as member
    await addChannelMember(channel.id, req.user.userId);

    res.status(201).json(channel);
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────
// Update channel (name / description)
// ────────────────────────────────────────────────
export const updateChannelHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const channel = await getChannelById(id);
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    const membership = await checkProjectMembership(channel.project_id, req.user.userId);
    if (!membership || (membership.role !== 'admin' && membership.role !== 'lead')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updated = await updateChannel(id, name || channel.name, description !== undefined ? description : channel.description);
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────
// Delete a channel
// ────────────────────────────────────────────────
export const deleteChannelHandler = async (req, res, next) => {
  try {
    const { id } = req.params;

    const channel = await getChannelById(id);
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    const membership = await checkProjectMembership(channel.project_id, req.user.userId);
    if (!membership || membership.role !== 'admin') {
      return res.status(403).json({ error: 'Only admin can delete channels' });
    }

    await deleteChannel(id);
    res.json({ message: 'Channel deleted' });
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────
// Channel member management
// ────────────────────────────────────────────────
export const listChannelMembers = async (req, res, next) => {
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

export const addMemberHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const channel = await getChannelById(id);
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    const membership = await checkProjectMembership(channel.project_id, req.user.userId);
    if (!membership || (membership.role !== 'admin' && membership.role !== 'lead')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const member = await addChannelMember(id, userId);
    res.status(201).json(member || { message: 'Member already exists' });
  } catch (error) {
    next(error);
  }
};

export const removeMemberHandler = async (req, res, next) => {
  try {
    const { id, userId } = req.params;

    const channel = await getChannelById(id);
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    const membership = await checkProjectMembership(channel.project_id, req.user.userId);
    // Allow self-removal or admin/lead
    const isSelf = String(userId) === String(req.user.userId);
    if (!membership || (!isSelf && membership.role !== 'admin' && membership.role !== 'lead')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await removeChannelMember(id, userId);
    res.json({ message: 'Member removed' });
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────
// Mark channel as read
// ────────────────────────────────────────────────
export const markChannelRead = async (req, res, next) => {
  try {
    const { id } = req.params;

    const isMember = await checkChannelMembership(id, req.user.userId);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await updateLastRead(id, req.user.userId);
    res.json({ message: 'Channel marked as read' });
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────
// Create or retrieve a Direct Message channel
// ────────────────────────────────────────────────
export const createOrGetDM = async (req, res, next) => {
  try {
    const { targetUserId } = req.body;

    if (!targetUserId) {
      return res.status(400).json({ error: 'targetUserId is required' });
    }

    const myId = req.user.userId;

    if (String(targetUserId) === String(myId)) {
      return res.status(400).json({ error: 'Cannot create DM with yourself' });
    }

    // Look for an existing DM channel that includes both users
    const existing = await pool.query(
      `SELECT c.id, c.name, c.is_direct, c.created_at
       FROM channels c
       JOIN channel_members cm1 ON c.id = cm1.channel_id AND cm1.user_id = $1
       JOIN channel_members cm2 ON c.id = cm2.channel_id AND cm2.user_id = $2
       WHERE c.is_direct = TRUE
       LIMIT 1`,
      [myId, targetUserId]
    );

    if (existing.rows.length > 0) {
      return res.json({ ...existing.rows[0], existing: true });
    }

    // Create a new DM channel — project_id is nullable in DM context,
    // so we use a sentinel project (project_id = NULL via schema workaround)
    // Instead, we create the DM under a virtual "dm" project by using a
    // shared project if available, or omit. Since our schema requires project_id,
    // we use a special approach: find the first mutual project or use 0.
    // The cleanest approach: add project_id = NULL support via migration or
    // use a "DM" pseudo-project. Here we use a small migration-free workaround:
    // We store DMs in a project that BOTH users share, but mark is_direct=TRUE.
    // Alternatively, temporarily relax the FK. For now we'll pick the first
    // shared project between the two users.
    const sharedProject = await pool.query(
      `SELECT pm1.project_id
       FROM project_members pm1
       JOIN project_members pm2 ON pm1.project_id = pm2.project_id AND pm2.user_id = $2
       WHERE pm1.user_id = $1
       LIMIT 1`,
      [myId, targetUserId]
    );

    if (sharedProject.rows.length === 0) {
      return res.status(400).json({ error: 'Users must share at least one project to DM each other' });
    }

    const projectId = sharedProject.rows[0].project_id;

    // Create DM channel
    const dmChannel = await createChannel(projectId, `dm-${myId}-${targetUserId}`, '', true);

    // Add both users
    await addChannelMember(dmChannel.id, myId);
    await addChannelMember(dmChannel.id, targetUserId);

    res.status(201).json({ ...dmChannel, existing: false });
  } catch (error) {
    next(error);
  }
};
