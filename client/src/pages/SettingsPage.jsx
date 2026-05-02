import { useState } from 'react';
import { Settings, Save, AlertCircle, Check } from 'lucide-react';
import TopBar from '../components/layout/TopBar';
import useAuthStore from '../store/authStore';
import Avatar from '../components/ui/Avatar';

export default function SettingsPage() {
  const { user, logout } = useAuthStore();
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    role: user?.role || 'member'
  });
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    taskReminders: true,
    messageNotifications: true,
    theme: 'dark'
  });
  const [password, setPassword] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const handleProfileSave = async () => {
    try {
      // API call would go here
      console.log('Profile saved:', profile);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error('Failed to save profile:', err);
    }
  };

  const handlePasswordChange = async () => {
    if (password.new !== password.confirm) {
      alert('New passwords do not match');
      return;
    }
    try {
      // API call would go here
      console.log('Password changed');
      setPassword({ current: '', new: '', confirm: '' });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error('Failed to change password:', err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TopBar title="Settings" subtitle="Manage your account and workspace" />

      <div style={{ flex: 1, overflowY: 'auto', padding: '32px', maxWidth: 800, margin: '0 auto', width: '100%' }}>
        {/* Success Message */}
        {saved && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: 16, marginBottom: 24,
            background: 'var(--accent-green)', color: '#fff', borderRadius: 'var(--radius)',
            fontSize: '0.9375rem'
          }}>
            <Check size={18} />
            Changes saved successfully
          </div>
        )}

        {/* Profile Section */}
        <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
            <Settings size={20} /> Profile Settings
          </h2>

          <div style={{ marginBottom: 24, textAlign: 'center' }}>
            <Avatar user={user} size={80} />
            <button className="btn btn-secondary btn-sm" style={{ marginTop: 12 }}>
              Change Avatar
            </button>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, fontSize: '0.875rem' }}>
              Full Name
            </label>
            <input
              type="text"
              className="input-field"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, fontSize: '0.875rem' }}>
              Email Address
            </label>
            <input
              type="email"
              className="input-field"
              value={profile.email}
              disabled
              style={{ opacity: 0.6, cursor: 'not-allowed' }}
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Email cannot be changed
            </p>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, fontSize: '0.875rem' }}>
              Role
            </label>
            <div style={{
              padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius)',
              color: 'var(--text-secondary)', textTransform: 'capitalize'
            }}>
              {profile.role}
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Contact workspace admin to change role
            </p>
          </div>

          <button className="btn btn-primary" onClick={handleProfileSave}>
            <Save size={16} /> Save Changes
          </button>
        </div>

        {/* Preferences Section */}
        <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 24 }}>Notification Preferences</h2>

          <div style={{ marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={preferences.emailNotifications}
                onChange={(e) => setPreferences({ ...preferences, emailNotifications: e.target.checked })}
                style={{ width: 18, height: 18, cursor: 'pointer' }}
              />
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.9375rem' }}>Email Notifications</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Receive email for important updates</p>
              </div>
            </label>
          </div>

          <div style={{ marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={preferences.taskReminders}
                onChange={(e) => setPreferences({ ...preferences, taskReminders: e.target.checked })}
                style={{ width: 18, height: 18, cursor: 'pointer' }}
              />
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.9375rem' }}>Task Reminders</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Get reminded about upcoming deadlines</p>
              </div>
            </label>
          </div>

          <div style={{ marginBottom: 24, paddingBottom: 0, borderBottom: 'none' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={preferences.messageNotifications}
                onChange={(e) => setPreferences({ ...preferences, messageNotifications: e.target.checked })}
                style={{ width: 18, height: 18, cursor: 'pointer' }}
              />
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.9375rem' }}>Message Notifications</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Get notified of new messages</p>
              </div>
            </label>
          </div>
        </div>

        {/* Security Section */}
        <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 24 }}>Change Password</h2>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, fontSize: '0.875rem' }}>
              Current Password
            </label>
            <input
              type="password"
              className="input-field"
              placeholder="Enter current password"
              value={password.current}
              onChange={(e) => setPassword({ ...password, current: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, fontSize: '0.875rem' }}>
              New Password
            </label>
            <input
              type="password"
              className="input-field"
              placeholder="Enter new password"
              value={password.new}
              onChange={(e) => setPassword({ ...password, new: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, fontSize: '0.875rem' }}>
              Confirm Password
            </label>
            <input
              type="password"
              className="input-field"
              placeholder="Confirm new password"
              value={password.confirm}
              onChange={(e) => setPassword({ ...password, confirm: e.target.value })}
            />
          </div>

          <button className="btn btn-primary" onClick={handlePasswordChange}>
            Update Password
          </button>
        </div>

        {/* Danger Zone */}
        <div className="glass-card" style={{ padding: 24, borderColor: 'var(--accent-red)', borderLeft: '4px solid var(--accent-red)' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 16, color: 'var(--accent-red)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={20} /> Danger Zone
          </h2>
          <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', marginBottom: 24 }}>
            Once you logout, you'll need to log in again to access your account.
          </p>
          <button className="btn" style={{ background: 'var(--accent-red)', color: '#fff' }} onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
