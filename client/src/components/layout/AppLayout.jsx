import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import useAuthStore from '../../store/authStore';
import useProjectStore from '../../store/projectStore';
import useNotificationStore from '../../store/notificationStore';
import { getSocket } from '../../lib/socket';
import { PageLoader } from '../ui/Spinner';
import toast from 'react-hot-toast';

export default function AppLayout() {
  const { user, loading } = useAuthStore();
  const { fetchProjects } = useProjectStore();
  const { fetchNotifications, addNotification } = useNotificationStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchProjects();
      fetchNotifications();
    }
  }, [user]);

  // Wire up global socket listeners
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onNotification = (notif) => {
      addNotification(notif);
      toast(notif.message, {
        icon: '🔔',
        style: {
          background: 'var(--bg-elevated)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
        },
      });
    };

    socket.on('new_notification', onNotification);
    return () => socket.off('new_notification', onNotification);
  }, []);

  if (loading) return <PageLoader />;
  if (!user) return null;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
