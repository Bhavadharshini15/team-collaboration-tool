import { create } from 'zustand';
import api from '../lib/api';

const useProjectStore = create((set, get) => ({
  projects: [],
  activeProject: null,
  loading: false,

  fetchProjects: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get('/projects');
      set({ projects: data, loading: false });
    } catch { set({ loading: false }); }
  },

  setActiveProject: (project) => set({ activeProject: project }),

  createProject: async (name, description) => {
    const { data } = await api.post('/projects', { name, description });
    set((s) => ({ projects: [data, ...s.projects] }));
    return data;
  },

  updateProject: async (id, updates) => {
    const { data } = await api.put(`/projects/${id}`, updates);
    set((s) => ({
      projects: s.projects.map((p) => (p.id === id ? data : p)),
      activeProject: s.activeProject?.id === id ? data : s.activeProject,
    }));
    return data;
  },

  deleteProject: async (id) => {
    await api.delete(`/projects/${id}`);
    set((s) => ({
      projects: s.projects.filter((p) => p.id !== id),
      activeProject: s.activeProject?.id === id ? null : s.activeProject,
    }));
  },
}));

export default useProjectStore;
