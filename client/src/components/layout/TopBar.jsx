import { Bell, Search, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useNotificationStore from '../../store/notificationStore';
import { useUIStore } from '../../store/uiStore';

export default function TopBar({ title, subtitle, actions }) {
  const { unreadCount } = useNotificationStore();
  const { toggleSidebar } = useUIStore();
  const navigate = useNavigate();

  return (
    <header className="topbar glass-panel" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px 32px',
      borderBottom: '1px solid var(--border)',
      borderTop: 'none', borderLeft: 'none', borderRight: 'none',
      flexShrink: 0,
      position: 'sticky', top: 0, zIndex: 10,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button
          className="btn btn-ghost btn-icon topbar-mobile-btn hidden"
          onClick={toggleSidebar}
          style={{ padding: 6, marginLeft: -8 }}
        >
          <Menu size={22} />
        </button>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-display)', lineHeight: 1.1 }}>
            {title}
          </h1>
          {subtitle && (
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: 4 }}>{subtitle}</p>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {actions}
        <button
          className="btn btn-ghost btn-icon"
          onClick={() => navigate('/search')}
          title="Search"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
        >
          <Search size={18} />
        </button>
        <button
          className="btn btn-ghost btn-icon"
          onClick={() => navigate('/notifications')}
          title="Notifications"
          style={{ position: 'relative', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute', top: -2, right: -2,
              width: 10, height: 10, borderRadius: '50%',
              background: 'var(--accent-red)',
              border: '2px solid var(--bg-secondary)',
              boxShadow: '0 0 8px var(--accent-red)',
            }} />
          )}
        </button>
      </div>
    </header>
  );
}
