import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Settings, Users, Trash2, Copy, Plus } from 'lucide-react';
import TopBar from '../components/layout/TopBar';
import useProjectStore from '../store/projectStore';
import useTaskStore from '../store/taskStore';
import Avatar from '../components/ui/Avatar';
import Modal from '../components/ui/Modal';

export default function ProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { projects, deleteProject } = useProjectStore();
  const { tasks } = useTaskStore();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);

  const project = projects.find((p) => String(p.id) === String(id));
  const projectTasks = tasks.filter(t => t.project_id === project?.id);
  const stats = {
    total: projectTasks.length,
    completed: projectTasks.filter(t => t.status === 'done').length,
    inProgress: projectTasks.filter(t => t.status === 'in_progress').length,
    todo: projectTasks.filter(t => t.status === 'todo').length,
  };

  const handleDeleteProject = async () => {
    try {
      await deleteProject(project.id);
      navigate('/dashboard');
    } catch (err) {
      console.error('Failed to delete project:', err);
    }
  };

  if (!project) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <TopBar title="Project Not Found" />
        <div className="empty-state" style={{ flex: 1 }}>
          <p>The project you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TopBar title={project.name} subtitle={project.description} />

      <div style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          {/* Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
            {[
              { label: 'Total Tasks', value: stats.total, color: 'var(--text-primary)' },
              { label: 'To Do', value: stats.todo, color: 'var(--text-muted)' },
              { label: 'In Progress', value: stats.inProgress, color: 'var(--accent)' },
              { label: 'Completed', value: stats.completed, color: 'var(--accent-green)' },
            ].map(stat => (
              <div key={stat.label} className="glass-card" style={{ padding: 20 }}>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 600 }}>
                  {stat.label}
                </p>
                <p style={{ fontSize: '2rem', fontWeight: 800, color: stat.color }}>{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Progress Bar */}
          <div className="glass-card" style={{ padding: 24, marginBottom: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontWeight: 700 }}>Project Progress</h3>
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent)' }}>{completionRate}%</span>
            </div>
            <div style={{
              width: '100%', height: 8, background: 'var(--bg-secondary)', borderRadius: 'var(--radius-xl)',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${completionRate}%`, height: '100%', background: 'var(--accent-green)',
                transition: 'width 0.3s ease'
              }} />
            </div>
          </div>

          {/* Two Column Layout */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 32, marginBottom: 32 }}>
            {/* Recent Tasks */}
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                Recent Tasks
                <button className="btn btn-primary btn-sm">
                  <Plus size={14} /> Add Task
                </button>
              </h3>
              <div>
                {projectTasks.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '32px 0' }}>
                    No tasks yet
                  </p>
                ) : (
                  projectTasks.slice(0, 5).map(task => (
                    <div key={task.id} style={{
                      padding: '12px', marginBottom: 8, background: 'var(--bg-secondary)',
                      borderRadius: 'var(--radius)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}>
                      <span style={{ fontSize: '0.9375rem' }}>{task.title}</span>
                      <span style={{
                        fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase',
                        color: task.status === 'done' ? 'var(--accent-green)' : 'var(--accent)'
                      }}>
                        {task.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Members & Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Members Card */}
              <div className="glass-card" style={{ padding: 24 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Users size={18} /> Members
                  </span>
                  <button className="btn btn-secondary btn-sm" onClick={() => setShowMembersModal(true)}>
                    <Plus size={14} />
                  </button>
                </h3>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                  {[
                    { name: 'You', initials: 'U' },
                    { name: 'Team Member', initials: 'TM' }
                  ].map((member, i) => (
                    <Avatar key={i} user={{ name: member.name }} size={32} />
                  ))}
                </div>
                <button className="btn btn-ghost btn-sm" style={{ width: '100%' }} onClick={() => setShowMembersModal(true)}>
                  View all members
                </button>
              </div>

              {/* Project Info */}
              <div className="glass-card" style={{ padding: 24 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Settings size={18} /> Project Info
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', fontWeight: 600 }}>
                      Created
                    </p>
                    <p style={{ fontSize: '0.9375rem' }}>
                      {new Date(project.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', fontWeight: 600 }}>
                      Status
                    </p>
                    <p style={{ fontSize: '0.9375rem', textTransform: 'capitalize', color: 'var(--accent)' }}>
                      Active
                    </p>
                  </div>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="glass-card" style={{ padding: 24, borderLeft: '4px solid var(--accent-red)' }}>
                <h3 style={{ fontWeight: 700, marginBottom: 16, color: 'var(--accent-red)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Trash2 size={18} /> Danger Zone
                </h3>
                <button
                  className="btn"
                  style={{ background: 'var(--accent-red)', color: '#fff', width: '100%' }}
                  onClick={() => setShowDeleteModal(true)}
                >
                  Delete Project
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Delete Project">
        <div style={{ padding: 24 }}>
          <p style={{ marginBottom: 24, color: 'var(--text-secondary)' }}>
            Are you sure you want to delete "<strong>{project.name}</strong>"? This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button className="btn btn-ghost" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </button>
            <button
              className="btn"
              style={{ background: 'var(--accent-red)', color: '#fff' }}
              onClick={handleDeleteProject}
            >
              Delete Project
            </button>
          </div>
        </div>
      </Modal>

      {/* Members Modal */}
      <Modal isOpen={showMembersModal} onClose={() => setShowMembersModal(false)} title="Project Members">
        <div style={{ padding: 24 }}>
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
              <Avatar user={{ name: 'John Doe' }} size={40} />
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600 }}>John Doe</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Admin</p>
              </div>
            </div>
          </div>
          <button className="btn btn-primary" style={{ width: '100%' }}>
            <Plus size={14} /> Invite Member
          </button>
        </div>
      </Modal>
    </div>
  );
}
