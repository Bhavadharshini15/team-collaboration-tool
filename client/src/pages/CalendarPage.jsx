import TopBar from '../components/layout/TopBar';
import { Calendar } from 'lucide-react';
export default function CalendarPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TopBar title="Calendar" subtitle="Deadlines and milestones" />
      <div className="empty-state" style={{ flex: 1 }}>
        <Calendar size={48} className="icon" />
        <h3 style={{ fontSize: 18, fontWeight: 700 }}>Calendar</h3>
        <p>Calendar view coming in Phase 5</p>
      </div>
    </div>
  );
}
