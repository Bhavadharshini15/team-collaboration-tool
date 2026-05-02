import TopBar from '../components/layout/TopBar';
import { CheckSquare } from 'lucide-react';

export default function TasksPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TopBar title="Tasks" subtitle="Manage and track all your tasks" />
      <div className="empty-state" style={{ flex: 1 }}>
        <CheckSquare size={48} className="icon" />
        <h3 style={{ fontSize: 18, fontWeight: 700 }}>Tasks</h3>
        <p>Full task management coming in Phase 5</p>
      </div>
    </div>
  );
}
