import TopBar from '../components/layout/TopBar';
import { Search } from 'lucide-react';
export default function SearchPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TopBar title="Search" subtitle="Find tasks, messages and more" />
      <div className="empty-state" style={{ flex: 1 }}>
        <Search size={48} className="icon" />
        <h3 style={{ fontSize: 18, fontWeight: 700 }}>Search</h3>
        <p>Global search coming in Phase 5</p>
      </div>
    </div>
  );
}
