import { useState } from 'react';
import { Plus, FolderKanban } from 'lucide-react';
import Modal from '../ui/Modal';
import useProjectStore from '../../store/projectStore';
import Spinner from '../ui/Spinner';
import toast from 'react-hot-toast';

const COLORS = [
  '#6366f1','#8b5cf6','#ec4899','#ef4444',
  '#f59e0b','#10b981','#3b82f6','#14b8a6',
];

export default function CreateProjectModal({ isOpen, onClose }) {
  const [form, setForm] = useState({ name: '', description: '', color: COLORS[0] });
  const [loading, setLoading] = useState(false);
  const { createProject } = useProjectStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Project name is required'); return; }
    setLoading(true);
    try {
      await createProject(form.name.trim(), form.description.trim());
      toast.success('Project created!');
      setForm({ name: '', description: '', color: COLORS[0] });
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Project">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="input-group">
          <label htmlFor="proj-name">Project name *</label>
          <input
            id="proj-name"
            className="input-field"
            placeholder="e.g. Website Redesign"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            autoFocus
            required
          />
        </div>

        <div className="input-group">
          <label htmlFor="proj-desc">Description</label>
          <textarea
            id="proj-desc"
            className="input-field"
            placeholder="What is this project about?"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            style={{ resize: 'vertical', lineHeight: 1.6 }}
          />
        </div>

        <div className="input-group">
          <label>Color</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setForm({ ...form, color })}
                style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: color,
                  border: form.color === color ? `3px solid var(--text-primary)` : '3px solid transparent',
                  outline: form.color === color ? `2px solid ${color}` : 'none',
                  transition: 'all 0.15s',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
            {loading ? <Spinner size={15} /> : <><Plus size={15} /> Create Project</>}
          </button>
        </div>
      </form>
    </Modal>
  );
}
