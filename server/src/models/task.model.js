import pool from '../config/db.js';

export const createTask = async (title, description, projectId, assigneeId, creatorId, priority, dueDate) => {
  const result = await pool.query(
    `INSERT INTO tasks (title, description, project_id, assignee_id, creator_id, priority, due_date, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'todo')
     RETURNING id, title, description, project_id, assignee_id, creator_id, status, priority, due_date, position, created_at, updated_at`,
    [title, description, projectId, assigneeId, creatorId, priority, dueDate]
  );
  return result.rows[0];
};

export const getTasksByProject = async (projectId, filters = {}) => {
  let query = `SELECT t.id, t.title, t.description, t.project_id, t.assignee_id, t.creator_id,
                      t.status, t.priority, t.due_date, t.position, t.created_at, t.updated_at,
                      a.name as assignee_name, a.avatar_url as assignee_avatar
               FROM tasks t
               LEFT JOIN users a ON t.assignee_id = a.id
               WHERE t.project_id = $1`;

  const params = [projectId];

  if (filters.status) {
    params.push(filters.status);
    query += ` AND t.status = $${params.length}`;
  }

  if (filters.assigneeId) {
    params.push(filters.assigneeId);
    query += ` AND t.assignee_id = $${params.length}`;
  }

  if (filters.priority) {
    params.push(filters.priority);
    query += ` AND t.priority = $${params.length}`;
  }

  query += ` ORDER BY t.position, t.created_at DESC`;

  const result = await pool.query(query, params);
  return result.rows;
};

export const getTaskById = async (id) => {
  const result = await pool.query(
    `SELECT t.id, t.title, t.description, t.project_id, t.assignee_id, t.creator_id,
            t.status, t.priority, t.due_date, t.position, t.created_at, t.updated_at,
            a.name as assignee_name, a.avatar_url as assignee_avatar,
            c.name as creator_name
     FROM tasks t
     LEFT JOIN users a ON t.assignee_id = a.id
     LEFT JOIN users c ON t.creator_id = c.id
     WHERE t.id = $1`,
    [id]
  );
  return result.rows[0];
};

export const updateTask = async (id, updates) => {
  const allowedFields = ['title', 'description', 'assignee_id', 'status', 'priority', 'due_date', 'position'];
  const fields = [];
  const values = [];
  let paramIndex = 1;

  for (const [key, value] of Object.entries(updates)) {
    if (allowedFields.includes(key)) {
      fields.push(`${key} = $${paramIndex++}`);
      values.push(value);
    }
  }

  if (fields.length === 0) {
    return await getTaskById(id);
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(id);

  const query = `UPDATE tasks SET ${fields.join(', ')} WHERE id = $${paramIndex}
                 RETURNING id, title, description, project_id, assignee_id, creator_id,
                          status, priority, due_date, position, created_at, updated_at`;

  const result = await pool.query(query, values);
  return result.rows[0];
};

export const deleteTask = async (id) => {
  await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
};

export const updateTaskStatus = async (id, status) => {
  const result = await pool.query(
    `UPDATE tasks SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2
     RETURNING id, title, status, project_id, updated_at`,
    [status, id]
  );
  return result.rows[0];
};

export const reorderTasks = async (taskOrders) => {
  const promises = taskOrders.map(({ taskId, position }) =>
    pool.query(
      `UPDATE tasks SET position = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [position, taskId]
    )
  );
  await Promise.all(promises);
};

export const getTaskComments = async (taskId) => {
  const result = await pool.query(
    `SELECT tc.id, tc.content, tc.created_at, u.id as user_id, u.name, u.avatar_url
     FROM task_comments tc
     JOIN users u ON tc.user_id = u.id
     WHERE tc.task_id = $1
     ORDER BY tc.created_at ASC`,
    [taskId]
  );
  return result.rows;
};

export const addTaskComment = async (taskId, userId, content) => {
  const result = await pool.query(
    `INSERT INTO task_comments (task_id, user_id, content)
     VALUES ($1, $2, $3)
     RETURNING id, content, created_at`,
    [taskId, userId, content]
  );
  return result.rows[0];
};

export const deleteTaskComment = async (commentId) => {
  await pool.query('DELETE FROM task_comments WHERE id = $1', [commentId]);
};

export const getTaskAttachments = async (taskId) => {
  const result = await pool.query(
    `SELECT id, filename, gcs_url, size, created_at
     FROM task_attachments WHERE task_id = $1
     ORDER BY created_at DESC`,
    [taskId]
  );
  return result.rows;
};

export const addTaskAttachment = async (taskId, userId, filename, gcsUrl, size) => {
  const result = await pool.query(
    `INSERT INTO task_attachments (task_id, user_id, filename, gcs_url, size)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, filename, gcs_url, size, created_at`,
    [taskId, userId, filename, gcsUrl, size]
  );
  return result.rows[0];
};

export const deleteTaskAttachment = async (attachmentId) => {
  const result = await pool.query(
    `DELETE FROM task_attachments WHERE id = $1 RETURNING gcs_url`,
    [attachmentId]
  );
  return result.rows[0];
};

export const getOverdueTasks = async (userId) => {
  const result = await pool.query(
    `SELECT t.id, t.title, t.project_id, t.due_date, p.name as project_name
     FROM tasks t
     JOIN projects p ON t.project_id = p.id
     WHERE t.assignee_id = $1 AND t.status != 'done' AND t.due_date < CURRENT_DATE
     ORDER BY t.due_date ASC`,
    [userId]
  );
  return result.rows;
};

export const getUpcomingTasks = async (userId, daysAhead = 7) => {
  const result = await pool.query(
    `SELECT t.id, t.title, t.project_id, t.due_date, p.name as project_name
     FROM tasks t
     JOIN projects p ON t.project_id = p.id
     WHERE t.assignee_id = $1 AND t.status != 'done'
     AND t.due_date >= CURRENT_DATE AND t.due_date <= CURRENT_DATE + INTERVAL '${daysAhead} days'
     ORDER BY t.due_date ASC`,
    [userId]
  );
  return result.rows;
};
