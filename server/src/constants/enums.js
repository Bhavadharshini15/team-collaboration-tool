export const TASK_STATUS = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  DONE: 'done'
};

export const USER_STATUS = {
  ONLINE: 'online',
  AWAY: 'away',
  OFFLINE: 'offline'
};

export const ROLE = {
  ADMIN: 'admin',
  LEAD: 'lead',
  MEMBER: 'member'
};

export const TASK_STATUSES = [TASK_STATUS.TODO, TASK_STATUS.IN_PROGRESS, TASK_STATUS.DONE];
export const USER_STATUSES = [USER_STATUS.ONLINE, USER_STATUS.AWAY, USER_STATUS.OFFLINE];
export const ROLES = [ROLE.ADMIN, ROLE.LEAD, ROLE.MEMBER];

export const MODERATOR_ROLES = [ROLE.ADMIN, ROLE.LEAD];
