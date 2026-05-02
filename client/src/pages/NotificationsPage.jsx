import { Bell, CheckCheck } from 'lucide-react';
import TopBar from '../components/layout/TopBar';
import useNotificationStore from '../store/notificationStore';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationsPage() {
  const { notifications, markRead, markAllRead, unreadCount } = useNotificationStore();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TopBar title="Notifications" subtitle={`${unreadCount} unread`}
        actions={unreadCount > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={markAllRead}>
            <CheckCheck size={14} /> Mark all read
          </button>
        )} />
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px', maxWidth: 640, width: '100%', margin: '0 auto' }}>
        {notifications.length === 0 ? (
          <div className="empty-state"><Bell size={48} className="icon" /><p>No notifications yet</p></div>
        ) : notifications.map((n) => (
          <div key={n.id} onClick={() => !n.read && markRead(n.id)} style={{
            display: 'flex', gap: 12, padding: '14px 16px', marginBottom: 8,
            background: n.read ? 'var(--bg-secondary)' : 'var(--bg-elevated)',
            border: `1px solid ${n.read ? 'var(--border)' : 'var(--accent)'}22`,
            borderRadius: 'var(--radius)', cursor: n.read ? 'default' : 'pointer',
            transition: 'all var(--transition)',
          }}>
            <Bell size={16} style={{ color: 'var(--accent)', marginTop: 2, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14 }}>{n.message}</p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
              </p>
            </div>
            {!n.read && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0, marginTop: 4 }} />}
          </div>
        ))}
      </div>
    </div>
  );
}
