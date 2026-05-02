export default function Badge({ children, variant = 'default', className = '' }) {
  const classes = {
    default: 'badge',
    todo: 'badge badge-todo',
    progress: 'badge badge-progress',
    done: 'badge badge-done',
    high: 'badge badge-high',
    medium: 'badge badge-medium',
    low: 'badge badge-low',
  };
  return <span className={`${classes[variant] || 'badge'} ${className}`}>{children}</span>;
}

export function StatusBadge({ status }) {
  const map = {
    todo: { label: 'To Do', variant: 'todo' },
    in_progress: { label: 'In Progress', variant: 'progress' },
    done: { label: 'Done', variant: 'done' },
  };
  const { label, variant } = map[status] || { label: status, variant: 'default' };
  return <Badge variant={variant}>{label}</Badge>;
}

export function PriorityBadge({ priority }) {
  const map = {
    high: { label: '↑ High', variant: 'high' },
    medium: { label: '→ Medium', variant: 'medium' },
    low: { label: '↓ Low', variant: 'low' },
  };
  const { label, variant } = map[priority] || { label: priority, variant: 'default' };
  return <Badge variant={variant}>{label}</Badge>;
}
