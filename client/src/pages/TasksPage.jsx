import { useState, useMemo } from 'react';
import TopBar from '../components/layout/TopBar';
import { CheckSquare, Plus, Filter, Calendar, Clock, X } from 'lucide-react';
import useTaskStore from '../store/taskStore';
import useProjectStore from '../store/projectStore';
import { StatusBadge, PriorityBadge } from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Spinner';
import Modal from '../components/ui/Modal';
import Avatar from '../components/ui/Avatar';

export default function TasksPage() {
  const { tasks, fetchTasks, loading, createTask } = useTaskStore();
  const { activeProject } = useProjectStore();
  const [sortBy, setSortBy] = useState('due_date');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', priority: 'medium', due_date: '' });

  const filtered = useMemo(() => {
    let result = tasks;
    if (filterStatus !== 'all') result = result.filter(t => t.status === filterStatus);
    if (filterPriority !== 'all') result = result.filter(t => t.priority === filterPriority);

    return result.sort((a, b) => {
      if (sortBy === 'due_date') {
        const aDate = a.due_date ? new Date(a.due_date) : new Date('2099-12-31');
        const bDate = b.due_date ? new Date(b.due_date) : new Date('2099-12-31');
        return aDate - bDate;
      }
      if (sortBy === 'priority') {
        const prio = { high: 3, medium: 2, low: 1 };
        return prio[b.priority] - prio[a.priority];
      }
      return b.created_at - a.created_at;
    });
  }, [tasks, filterStatus, filterPriority, sortBy]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;
    try {
      await createTask({
        title: formData.title,
        priority: formData.priority,
        due_date: formData.due_date || null,
        project_id: activeProject?.id,
      });
      setFormData({ title: '', priority: 'medium', due_date: '' });
      setShowCreateModal(false);
      fetchTasks(activeProject?.id);
    } catch (err) {
      console.error('Failed to create task:', err);
    }
  };

  if (loading && tasks.length === 0) return <PageLoader />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TopBar title="Tasks" subtitle="Manage and track all your tasks" />

      <div style={{ padding: '24px 32px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: 8 }}>
              {activeProject ? `${activeProject.name} Tasks` : 'All Tasks'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              {filtered.length} {filtered.length === 1 ? 'task' : 'tasks'}
            </p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
            <Plus size={16} /> New Task
          </button>
        </div>

        {/* Filter Bar */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-field"
            style={{ minWidth: 120 }}
          >
            <option value="all">All Status</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="input-field"
            style={{ minWidth: 120 }}
          >
            <option value="all">All Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field"
            style={{ minWidth: 120 }}
          >
            <option value="due_date">Due Date</option>
            <option value="priority">Priority</option>
            <option value="created">Recent</option>
          </select>

          {(filterStatus !== 'all' || filterPriority !== 'all') && (
            <button
              className="btn btn-ghost"
              onClick={() => { setFilterStatus('all'); setFilterPriority('all'); }}
              style={{ gap: 6 }}
            >
              <X size={14} /> Clear Filters
            </button>
          )}
        </div>

        {/* Task List */}
        {filtered.length === 0 ? (
          <div className="empty-state" style={{ flex: 1 }}>
            <CheckSquare size={48} className="icon" />
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>No tasks found</h3>
            <p>{filterStatus !== 'all' || filterPriority !== 'all' ? 'Try adjusting your filters' : 'Create your first task to get started'}</p>
          </div>
        ) : (
          <div style={{ flex: 1, overflowY: 'auto', paddingRight: 16 }}>
            {filtered.map((task) => (
              <div key={task.id} className="glass-card" style={{ padding: 16, marginBottom: 12, cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontWeight: 600, fontSize: '0.9375rem', marginBottom: 8 }}>{task.title}</h4>
                    {task.description && (
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
                        {task.description}
                      </p>
                    )}
                  </div>
                  <div style={{ marginLeft: 16 }}>
                    <StatusBadge status={task.status} />
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <PriorityBadge priority={task.priority} />

                  {task.due_date && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      <Calendar size={14} />
                      {new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      {new Date(task.due_date) < new Date() && task.status !== 'done' && (
                        <span style={{ color: 'var(--accent-red)', fontWeight: 600 }}>Overdue</span>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                    <Clock size={14} />
                    2
                  </div>

                  {task.assignee_id && (
                    <Avatar user={{ name: 'Assignee' }} size={24} />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Task Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create New Task">
        <form onSubmit={handleCreateTask} style={{ padding: '24px' }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, fontSize: '0.875rem' }}>
              Task Title
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="Enter task title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, fontSize: '0.875rem' }}>
              Priority
            </label>
            <select
              className="input-field"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, fontSize: '0.875rem' }}>
              Due Date (Optional)
            </label>
            <input
              type="date"
              className="input-field"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setShowCreateModal(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
