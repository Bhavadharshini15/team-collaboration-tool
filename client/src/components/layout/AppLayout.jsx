import { useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import useAuthStore from '../../store/authStore';
import useProjectStore from '../../store/projectStore';
import useNotificationStore from '../../store/notificationStore';
import { useUIStore } from '../../store/uiStore';
import { getSocket } from '../../lib/socket';
import { PageLoader } from '../ui/Spinner';
import toast from 'react-hot-toast';

export default function AppLayout() {
  const { user, loading } = useAuthStore();
  const { fetchProjects } = useProjectStore();
  const { fetchNotifications, addNotification } = useNotificationStore();
  const { isSidebarOpen, closeSidebar } = useUIStore();
  const navigate = useNavigate();
  const location = useLocation();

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

  // Close sidebar on navigation on mobile
  useEffect(() => {
    closeSidebar();
  }, [location.pathname, closeSidebar]);

  // Global socket listener
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onNotification = (notif) => {
      addNotification(notif);
      toast(notif.message, {
        icon: '🔔',
      });
    };

    socket.on('new_notification', onNotification);
    return () => socket.off('new_notification', onNotification);
  }, [addNotification]);

  if (loading) return <PageLoader />;
  if (!user) return null;

  return (
    <div className="app-layout">
      {/* Mobile Overlay */}
      <div 
        className={`mobile-overlay ${isSidebarOpen ? 'open' : ''}`} 
        onClick={closeSidebar}
      />
      
      <Sidebar />
      
      <main className="main-content">
        <TopBar />
        <div style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
