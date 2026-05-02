import { useParams } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import useProjectStore from '../store/projectStore';
export default function ProjectPage() {
  const { id } = useParams();
  const { projects } = useProjectStore();
  const project = projects.find((p) => String(p.id) === String(id));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TopBar title={project?.name || 'Project'} subtitle={project?.description} />
      <div className="empty-state" style={{ flex: 1 }}>
        <p>Project detail view coming in Phase 5</p>
      </div>
    </div>
  );
}
