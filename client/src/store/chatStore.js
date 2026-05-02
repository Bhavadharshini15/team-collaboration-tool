import { create } from 'zustand';
import api from '../lib/api';

const useChatStore = create((set, get) => ({
  channels: [],
  activeChannelId: null,
  messages: [],
  loading: false,
  
  fetchChannels: async () => {
    try {
      const { data } = await api.get('/channels');
      set({ channels: data });
      if (data.length > 0 && !get().activeChannelId) {
        set({ activeChannelId: data[0].id });
        get().fetchMessages(data[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  },

  setActiveChannel: (channelId) => {
    set({ activeChannelId: channelId });
    get().fetchMessages(channelId);
  },

  fetchMessages: async (channelId) => {
    set({ loading: true });
    try {
      const { data } = await api.get(`/messages/${channelId}`);
      set({ messages: data.reverse(), loading: false }); // Reverse to get oldest first for chat view
    } catch {
      set({ loading: false });
    }
  },

  // Socket event handlers
  addMessage: (message) => {
    if (message.channel_id === get().activeChannelId) {
      set((s) => ({ messages: [...s.messages, message] }));
    }
  },
  
  updateMessage: (messageId, content) => {
    set((s) => ({
      messages: s.messages.map((m) => (m.id === messageId ? { ...m, content } : m)),
    }));
  },

  deleteMessage: (messageId) => {
    set((s) => ({
      messages: s.messages.filter((m) => m.id !== messageId),
    }));
  },
  
  updateReactions: (messageId, reactions) => {
    set((s) => ({
      messages: s.messages.map((m) => (m.id === messageId ? { ...m, reactions } : m)),
    }));
  }
}));

export default useChatStore;
