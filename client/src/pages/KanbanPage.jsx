import TopBar from '../components/layout/TopBar';
import { FolderKanban } from 'lucide-react';
export default function KanbanPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TopBar title="Kanban Board" subtitle="Visual task tracking" />
      <div className="empty-state" style={{ flex: 1 }}>
        <FolderKanban size={48} className="icon" />
        <h3 style={{ fontSize: 18, fontWeight: 700 }}>Kanban Board</h3>
        <p>Drag-and-drop Kanban coming in Phase 5</p>
      </div>
    </div>
  );
}
