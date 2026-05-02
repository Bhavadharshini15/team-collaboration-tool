import { Bell, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useNotificationStore from '../../store/notificationStore';

export default function TopBar({ title, subtitle, actions }) {
  const { unreadCount } = useNotificationStore();
  const navigate = useNavigate();

  return (
    <header style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 24px',
      borderBottom: '1px solid var(--border)',
      background: 'var(--bg-primary)',
      flexShrink: 0,
    }}>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-display)', lineHeight: 1.2 }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{subtitle}</p>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {actions}
        <button
          className="btn btn-ghost btn-icon"
          onClick={() => navigate('/search')}
          title="Search"
        >
          <Search size={18} />
        </button>
        <button
          className="btn btn-ghost btn-icon"
          onClick={() => navigate('/notifications')}
          title="Notifications"
          style={{ position: 'relative' }}
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute', top: 3, right: 3,
              width: 8, height: 8, borderRadius: '50%',
              background: 'var(--accent-red)',
              border: '2px solid var(--bg-primary)',
            }} />
          )}
        </button>
      </div>
    </header>
  );
}
