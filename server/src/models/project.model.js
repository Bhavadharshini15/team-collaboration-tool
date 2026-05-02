import pool from '../config/db.js';

export const createProject = async (name, description, ownerId) => {
  const result = await pool.query(
    `INSERT INTO projects (name, description, owner_id)
     VALUES ($1, $2, $3)
     RETURNING id, name, description, owner_id, color, created_at`,
    [name, description, ownerId]
  );

  const project = result.rows[0];

  // Add owner as admin member
  await pool.query(
    `INSERT INTO project_members (project_id, user_id, role)
     VALUES ($1, $2, 'admin')`,
    [project.id, ownerId]
  );

  return project;
};

export const getProjectsByUser = async (userId) => {
  const result = await pool.query(
    `SELECT p.id, p.name, p.description, p.owner_id, p.color, p.created_at
     FROM projects p
     JOIN project_members pm ON p.id = pm.project_id
     WHERE pm.user_id = $1
     ORDER BY p.created_at DESC`,
    [userId]
  );
  return result.rows;
};

export const getProjectById = async (id) => {
  const result = await pool.query(
    `SELECT id, name, description, owner_id, color, created_at
     FROM projects WHERE id = $1`,
    [id]
  );
  return result.rows[0];
};

export const updateProject = async (id, name, description, color) => {
  const result = await pool.query(
    `UPDATE projects SET name = $1, description = $2, color = $3
     WHERE id = $4
     RETURNING id, name, description, owner_id, color, created_at`,
    [name, description, color, id]
  );
  return result.rows[0];
};

export const deleteProject = async (id) => {
  await pool.query('DELETE FROM projects WHERE id = $1', [id]);
};

export const addProjectMember = async (projectId, userId, role = 'member') => {
  const result = await pool.query(
    `INSERT INTO project_members (project_id, user_id, role)
     VALUES ($1, $2, $3)
     ON CONFLICT (project_id, user_id) DO UPDATE SET role = $3
     RETURNING id, project_id, user_id, role`,
    [projectId, userId, role]
  );
  return result.rows[0];
};

export const removeProjectMember = async (projectId, userId) => {
  await pool.query(
    `DELETE FROM project_members WHERE project_id = $1 AND user_id = $2`,
    [projectId, userId]
  );
};

export const getProjectMembers = async (projectId) => {
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, u.avatar_url, u.availability_status, pm.role
     FROM users u
     JOIN project_members pm ON u.id = pm.user_id
     WHERE pm.project_id = $1
     ORDER BY u.name`,
    [projectId]
  );
  return result.rows;
};

export const checkProjectMembership = async (projectId, userId) => {
  const result = await pool.query(
    `SELECT role FROM project_members WHERE project_id = $1 AND user_id = $2`,
    [projectId, userId]
  );
  return result.rows[0];
};

export const getProjectActivity = async (projectId, limit = 50) => {
  const result = await pool.query(
    `SELECT a.id, a.action, a.entity_type, a.entity_id, a.metadata, a.created_at,
            u.id as user_id, u.name, u.avatar_url
     FROM activities a
     JOIN users u ON a.user_id = u.id
     WHERE a.project_id = $1
     ORDER BY a.created_at DESC
     LIMIT $2`,
    [projectId, limit]
  );
  return result.rows;
};
