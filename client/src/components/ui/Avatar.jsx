export default function Avatar({ user, size = 32, showStatus = false }) {
  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  const statusClass = {
    online: 'status-online',
    away: 'status-away',
    busy: 'status-busy',
    offline: 'status-offline',
  }[user?.availability_status] || 'status-offline';

  return (
    <div style={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
      {user?.avatar_url ? (
        <img
          src={user.avatar_url}
          alt={user.name}
          className="avatar"
          style={{ width: size, height: size }}
        />
      ) : (
        <div
          className="avatar-placeholder"
          style={{ width: size, height: size, fontSize: size * 0.38 }}
        >
          {initials}
        </div>
      )}
      {showStatus && (
        <span
          className={`status-dot ${statusClass}`}
          style={{
            position: 'absolute',
            bottom: -1,
            right: -1,
            width: size * 0.3,
            height: size * 0.3,
          }}
        />
      )}
    </div>
  );
}
