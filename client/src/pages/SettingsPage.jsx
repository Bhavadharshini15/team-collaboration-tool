import TopBar from '../components/layout/TopBar';
import { Settings } from 'lucide-react';
export default function SettingsPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TopBar title="Settings" subtitle="Manage your account and workspace" />
      <div className="empty-state" style={{ flex: 1 }}>
        <Settings size={48} className="icon" />
        <h3 style={{ fontSize: 18, fontWeight: 700 }}>Settings</h3>
        <p>Account settings coming in Phase 5</p>
      </div>
    </div>
  );
}
