import { useEffect, useState } from 'react';
import { CheckSquare, Clock, AlertCircle, TrendingUp, Plus, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useProjectStore from '../store/projectStore';
import api from '../lib/api';
import { StatusBadge, PriorityBadge } from '../components/ui/Badge';

function MetricCard({ icon: Icon, label, value, color, trend }) {
  return (
    <div className="glass-card" style={{ padding: 24 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 14,
          background: `${color}15`, border: `1px solid ${color}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `inset 0 2px 10px ${color}10`,
        }}>
          <Icon size={24} color={color} />
        </div>
        {trend !== undefined && (
          <span style={{ 
            fontSize: '0.8125rem', padding: '4px 8px', borderRadius: 20,
            background: trend >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
            color: trend >= 0 ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: 700 
          }}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div style={{ fontSize: '2.25rem', fontWeight: 800, fontFamily: 'var(--font-display)', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: 8, fontWeight: 500 }}>{label}</div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { projects } = useProjectStore();
  const [tasks, setTasks] = useState([]);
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

  const done = tasks.filter((t) => t.status === 'done').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const overdue = tasks.filter((t) => t.due_date && t.status !== 'done' && new Date(t.due_date) < new Date()).length;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div style={{ padding: '32px 32px 64px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)', lineHeight: 1.2, letterSpacing: '-0.5px' }}>
            {greeting()}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Here's what's happening in your workspace today.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/tasks')}>
          <Plus size={16} /> New Task
        </button>
      </div>

      {/* Metrics */}
      <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, marginBottom: 32 }}>
        <MetricCard icon={CheckSquare} label="Completed Tasks" value={done} color="#10b981" trend={12} />
        <MetricCard icon={Clock} label="In Progress" value={inProgress} color="#6366f1" />
        <MetricCard icon={AlertCircle} label="Overdue Tasks" value={overdue} color="#ef4444" trend={-2} />
        <MetricCard icon={TrendingUp} label="Total Tasks" value={tasks.length} color="#3b82f6" />
      </div>

      <div className="dashboard-content-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
        {/* My Tasks */}
        <div className="glass-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '20px 24px', borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)'
          }}>
            <h3 style={{ fontWeight: 700, fontSize: '1.125rem', fontFamily: 'var(--font-display)' }}>Priority Tasks</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tasks')}
              style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem' }}>
              View all <ArrowRight size={14} />
            </button>
          </div>

          {loadingTasks ? (
            <div style={{ padding: 48, display: 'flex', justifyContent: 'center' }}>
              <div className="spinner" />
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state" style={{ margin: 24 }}>
              <CheckSquare size={40} className="icon" />
              <p style={{ fontWeight: 500 }}>No tasks assigned to you right now</p>
            </div>
          ) : (
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {tasks.slice(0, 8).map((task) => (
                <div key={task.id} style={{
                  display: 'flex', alignItems: 'center', gap: 16,
                  padding: '16px 24px', borderBottom: '1px solid var(--border-subtle)',
                  cursor: 'pointer', transition: 'background var(--transition)',
                }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  onClick={() => navigate('/tasks')}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)' }} className="truncate">{task.title}</p>
                    {task.due_date && (
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                        Due {new Date(task.due_date).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Projects */}
        <div className="glass-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{
            padding: '20px 24px', borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <h3 style={{ fontWeight: 700, fontSize: '1.125rem', fontFamily: 'var(--font-display)' }}>Active Projects</h3>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600 }}>{projects.length} Total</span>
          </div>
          {projects.length === 0 ? (
            <div className="empty-state" style={{ margin: 24, padding: 32 }}>
              <p style={{ fontSize: '0.875rem' }}>Create your first project</p>
            </div>
          ) : (
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {projects.map((project) => (
                <div key={project.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '16px 24px', borderBottom: '1px solid var(--border-subtle)',
                    cursor: 'pointer', transition: 'background var(--transition)',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  onClick={() => navigate(`/projects/${project.id}`)}
                >
                  <div style={{
                    width: 12, height: 12, borderRadius: '50%', flexShrink: 0,
                    background: project.color || 'var(--accent)',
                    boxShadow: `0 0 10px ${project.color || 'var(--accent)'}`,
                  }} />
                  <span style={{ fontSize: '0.9375rem', fontWeight: 600 }} className="truncate">{project.name}</span>
                  <ArrowRight size={16} style={{ color: 'var(--text-muted)', marginLeft: 'auto', flexShrink: 0 }} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
