import {
  createTask,
  getTasksByProject,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
  reorderTasks,
  getTaskComments,
  addTaskComment,
  deleteTaskComment,
  getTaskAttachments,
  addTaskAttachment,
  deleteTaskAttachment
} from '../models/task.model.js';
import { checkProjectMembership } from '../models/project.model.js';
import { uploadFile, isGcsConfigured } from '../config/gcs.js';

export const createTaskHandler = async (req, res, next) => {
  try {
    const { title, description, projectId, assigneeId, priority, dueDate } = req.body;

    if (!title || !projectId) {
      return res.status(400).json({ error: 'Title and project ID are required' });
    }

    const membership = await checkProjectMembership(projectId, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const task = await createTask(
      title,
      description || '',
      projectId,
      assigneeId || null,
      req.user.userId,
      priority || 'medium',
      dueDate || null
    );

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

export const listTasks = async (req, res, next) => {
  try {
    const { projectId, status, assigneeId, priority } = req.query;

    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required' });
    }

    const membership = await checkProjectMembership(projectId, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const tasks = await getTasksByProject(projectId, { status, assigneeId, priority });
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

export const getTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await getTaskById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const membership = await checkProjectMembership(task.project_id, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
};

export const updateTaskHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await getTaskById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const membership = await checkProjectMembership(task.project_id, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updated = await updateTask(id, req.body);
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteTaskHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await getTaskById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const membership = await checkProjectMembership(task.project_id, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await deleteTask(id);
    res.json({ message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};

export const updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['todo', 'in_progress', 'done'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const task = await getTaskById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const membership = await checkProjectMembership(task.project_id, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updated = await updateTaskStatus(id, status);
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const reorderHandler = async (req, res, next) => {
  try {
    const { projectId, taskOrders } = req.body;

    if (!projectId || !Array.isArray(taskOrders)) {
      return res.status(400).json({ error: 'Project ID and task orders array are required' });
    }

    const membership = await checkProjectMembership(projectId, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await reorderTasks(taskOrders);
    res.json({ message: 'Tasks reordered' });
  } catch (error) {
    next(error);
  }
};

// Task Comments
export const getComments = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const task = await getTaskById(taskId);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const membership = await checkProjectMembership(task.project_id, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const comments = await getTaskComments(taskId);
    res.json(comments);
  } catch (error) {
    next(error);
  }
};

export const addComment = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Comment content is required' });
    }

    const task = await getTaskById(taskId);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const membership = await checkProjectMembership(task.project_id, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const comment = await addTaskComment(taskId, req.user.userId, content);
    res.status(201).json(comment);
  } catch (error) {
    next(error);
  }
};

export const deleteComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;
    await deleteTaskComment(commentId);
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    next(error);
  }
};

// Task Attachments
export const uploadAttachment = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const task = await getTaskById(taskId);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const membership = await checkProjectMembership(task.project_id, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!isGcsConfigured()) {
      return res.status(503).json({ error: 'File upload service not configured' });
    }

    const { filename, url, path, size } = await uploadFile(req.file, `tasks/${taskId}`);

    const attachment = await addTaskAttachment(taskId, req.user.userId, filename, url, size);

    res.status(201).json({
      ...attachment,
      gcs_url: url,
      gcs_path: path
    });
  } catch (error) {
    next(error);
  }
};

export const getAttachments = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const task = await getTaskById(taskId);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const membership = await checkProjectMembership(task.project_id, req.user.userId);

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const attachments = await getTaskAttachments(taskId);
    res.json(attachments);
  } catch (error) {
    next(error);
  }
};

export const deleteAttachment = async (req, res, next) => {
  try {
    const { attachmentId } = req.params;
    const attachment = await deleteTaskAttachment(attachmentId);

    if (attachment && isGcsConfigured()) {
      // Note: This might fail silently if file doesn't exist in GCS
      try {
        const { deleteFile } = await import('../config/gcs.js');
        await deleteFile(attachment.gcs_url);
      } catch (error) {
        console.warn('GCS file deletion error:', error.message);
      }
    }

    res.json({ message: 'Attachment deleted' });
  } catch (error) {
    next(error);
  }
};
