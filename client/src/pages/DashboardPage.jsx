import { useEffect, useState } from 'react';
import { CheckSquare, Clock, AlertCircle, TrendingUp, Plus, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import useAuthStore from '../store/authStore';
import useProjectStore from '../store/projectStore';
import api from '../lib/api';
import { StatusBadge, PriorityBadge } from '../components/ui/Badge';
import { formatDistanceToNow } from 'date-fns';

function MetricCard({ icon: Icon, label, value, color, trend }) {
  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{
          width: 42, height: 42, borderRadius: 12,
          background: `${color}18`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={20} color={color} />
        </div>
        {trend !== undefined && (
          <span style={{ fontSize: 12, color: trend >= 0 ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: 600 }}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-display)', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>{label}</div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { projects } = useProjectStore();
  const [tasks, setTasks] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tasksRes] = await Promise.all([
          api.get('/tasks', { params: { assigneeId: user?.id, limit: 10 } }),
        ]);
        setTasks(tasksRes.data || []);
      } catch {}
      setLoadingTasks(false);
    };
    if (user) fetchData();
  }, [user]);

  const todo = tasks.filter((t) => t.status === 'todo').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const overdue = tasks.filter((t) => {
    if (!t.due_date || t.status === 'done') return false;
    return new Date(t.due_date) < new Date();
  }).length;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <TopBar
        title={`${greeting()}, ${user?.name?.split(' ')[0]} 👋`}
        subtitle="Here's what's happening in your workspace"
        actions={
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/tasks')}>
            <Plus size={14} /> New Task
          </button>
        }
      />

      <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
        {/* Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
          <MetricCard icon={CheckSquare} label="Completed tasks" value={done} color="#10b981" trend={12} />
          <MetricCard icon={Clock} label="In Progress" value={inProgress} color="#6366f1" />
          <MetricCard icon={AlertCircle} label="Overdue" value={overdue} color="#ef4444" />
          <MetricCard icon={TrendingUp} label="Total tasks" value={tasks.length} color="#3b82f6" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
          {/* My tasks */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '18px 20px', borderBottom: '1px solid var(--border)',
            }}>
              <h3 style={{ fontWeight: 700, fontSize: 15 }}>My Tasks</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tasks')}
                style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                View all <ArrowRight size={13} />
              </button>
            </div>

            {loadingTasks ? (
              <div style={{ padding: 32, display: 'flex', justifyContent: 'center' }}>
                <div className="spinner" />
              </div>
            ) : tasks.length === 0 ? (
              <div className="empty-state">
                <CheckSquare size={36} className="icon" />
                <p>No tasks assigned to you yet</p>
              </div>
            ) : (
              <div>
                {tasks.slice(0, 8).map((task) => (
                  <div key={task.id} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 20px',
                    borderBottom: '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                    transition: 'background var(--transition)',
                  }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    onClick={() => navigate('/tasks')}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 14, fontWeight: 500 }} className="truncate">{task.title}</p>
                      {task.due_date && (
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          Due {new Date(task.due_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      <PriorityBadge priority={task.priority} />
                      <StatusBadge status={task.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Projects */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{
              padding: '18px 20px', borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <h3 style={{ fontWeight: 700, fontSize: 15 }}>Projects</h3>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{projects.length} active</span>
            </div>
            {projects.length === 0 ? (
              <div className="empty-state" style={{ padding: 32 }}>
                <p style={{ fontSize: 13 }}>Create your first project</p>
              </div>
            ) : (
              <div>
                {projects.map((project) => (
                  <div key={project.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 12,
                      padding: '12px 20px',
                      borderBottom: '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      transition: 'background var(--transition)',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    onClick={() => navigate(`/projects/${project.id}`)}
                  >
                    <div style={{
                      width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                      background: project.color || 'var(--accent)',
                    }} />
                    <span style={{ fontSize: 14, fontWeight: 500 }} className="truncate">{project.name}</span>
                    <ArrowRight size={14} style={{ color: 'var(--text-muted)', marginLeft: 'auto', flexShrink: 0 }} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
