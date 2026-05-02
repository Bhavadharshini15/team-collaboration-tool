import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CheckSquare, MessageSquare, Calendar,
  Search, Bell, ChevronDown, Plus, Settings, LogOut,
  Layers, Users, FolderKanban,
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useProjectStore from '../../store/projectStore';
import useNotificationStore from '../../store/notificationStore';
import Avatar from '../ui/Avatar';
import CreateProjectModal from '../project/CreateProjectModal';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/kanban', icon: FolderKanban, label: 'Kanban' },
  { to: '/messages', icon: MessageSquare, label: 'Messages' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/search', icon: Search, label: 'Search' },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const { projects, activeProject, setActiveProject } = useProjectStore();
  const { unreadCount } = useNotificationStore();
  const [showProjects, setShowProjects] = useState(true);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      <aside className="sidebar">
        {/* Logo */}
        <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34,
              background: 'linear-gradient(135deg, var(--accent), var(--accent-purple))',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, fontSize: 16, color: '#fff',
              fontFamily: 'var(--font-display)',
              flexShrink: 0,
            }}>T</div>
            <span style={{ fontWeight: 800, fontSize: 17, fontFamily: 'var(--font-display)' }}>TeamSync</span>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ padding: '10px 10px 0', flex: 1, overflowY: 'auto' }}>
          <div style={{ marginBottom: 8 }}>
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `sidebar-nav-item ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={17} />
                <span>{label}</span>
                {label === 'Messages' && unreadCount > 0 && (
                  <span className="nav-badge">{unreadCount}</span>
                )}
              </NavLink>
            ))}
          </div>

          {/* Projects section */}
          <div style={{ marginTop: 16 }}>
            <div
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '4px 8px 6px',
              }}
            >
              <button
                onClick={() => setShowProjects((s) => !s)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  color: 'var(--text-muted)', fontSize: 11, fontWeight: 600,
                  letterSpacing: '0.6px', textTransform: 'uppercase',
                  transition: 'color var(--transition)',
                }}
              >
                <ChevronDown
                  size={13}
                  style={{ transform: showProjects ? 'rotate(0)' : 'rotate(-90deg)', transition: 'transform 0.2s' }}
                />
                Projects
              </button>
              <button
                className="btn btn-ghost btn-icon"
                onClick={() => setShowCreateProject(true)}
                title="New Project"
                style={{ padding: 3, color: 'var(--text-muted)' }}
              >
                <Plus size={14} />
              </button>
            </div>

            {showProjects && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {projects.map((project) => (
                  <button
                    key={project.id}
                    className={`sidebar-project-item ${activeProject?.id === project.id ? 'active' : ''}`}
                    onClick={() => { setActiveProject(project); navigate(`/projects/${project.id}`); }}
                  >
                    <span
                      style={{
                        width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                        background: project.color || 'var(--accent)',
                      }}
                    />
                    <span className="truncate" style={{ fontSize: 13 }}>{project.name}</span>
                  </button>
                ))}
                {projects.length === 0 && (
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', padding: '4px 8px' }}>
                    No projects yet
                  </p>
                )}
              </div>
            )}
          </div>
        </nav>

        {/* User footer */}
        <div style={{
          padding: '12px 10px',
          borderTop: '1px solid var(--border)',
          position: 'relative',
        }}>
          <button
            className="sidebar-user-btn"
            onClick={() => setShowUserMenu((s) => !s)}
          >
            <Avatar user={user} size={30} showStatus />
            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
              <p style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }} className="truncate">
                {user?.name}
              </p>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.3 }} className="truncate">
                {user?.role}
              </p>
            </div>
            <ChevronDown size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          </button>

          {showUserMenu && (
            <div className="dropdown" style={{ bottom: 'calc(100% + 4px)', top: 'auto', left: 10, right: 10, minWidth: 'auto' }}>
              <div className="dropdown-item" onClick={() => { navigate('/settings'); setShowUserMenu(false); }}>
                <Settings size={14} /> Settings
              </div>
              <div className="dropdown-item danger" onClick={handleLogout}>
                <LogOut size={14} /> Sign out
              </div>
            </div>
          )}
        </div>
      </aside>

      <CreateProjectModal
        isOpen={showCreateProject}
        onClose={() => setShowCreateProject(false)}
      />
    </>
  );
}
