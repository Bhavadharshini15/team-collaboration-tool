import TopBar from '../components/layout/TopBar';
import { MessageSquare } from 'lucide-react';
export default function MessagesPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TopBar title="Messages" subtitle="Team channels and direct messages" />
      <div className="empty-state" style={{ flex: 1 }}>
        <MessageSquare size={48} className="icon" />
        <h3 style={{ fontSize: 18, fontWeight: 700 }}>Messaging</h3>
        <p>Full messaging UI coming in Phase 5</p>
      </div>
    </div>
  );
}
