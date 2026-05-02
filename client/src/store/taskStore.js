import { create } from 'zustand';
import api from '../lib/api';

const useTaskStore = create((set, get) => ({
  tasks: [],
  loading: false,

  fetchTasks: async (projectId = null) => {
    set({ loading: true });
    try {
      const params = projectId ? { projectId } : {};
      const { data } = await api.get('/tasks', { params });
      set({ tasks: data, loading: false });
    } catch { set({ loading: false }); }
  },

  createTask: async (taskData) => {
    const { data } = await api.post('/tasks', taskData);
    set((s) => ({ tasks: [data, ...s.tasks] }));
    return data;
  },

  updateTaskStatus: async (taskId, newStatus) => {
    // Optimistic update
    const previousTasks = get().tasks;
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)),
    }));

    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
    } catch (err) {
      // Revert on error
      set({ tasks: previousTasks });
      throw err;
    }
  },

  updateTask: async (taskId, updates) => {
    const { data } = await api.put(`/tasks/${taskId}`, updates);
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === taskId ? data : t)),
    }));
    return data;
  },

  deleteTask: async (taskId) => {
    await api.delete(`/tasks/${taskId}`);
    set((s) => ({
      tasks: s.tasks.filter((t) => t.id !== taskId),
    }));
  },
}));

export default useTaskStore;
