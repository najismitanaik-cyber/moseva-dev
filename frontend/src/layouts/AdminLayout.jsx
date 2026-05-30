import React from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import DashboardSidebar from '../components/DashboardSidebar';

export default function AdminLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', path: '/admin/dashboard' },
    { id: 'users', label: 'Users Registry', icon: '👥', path: '/admin/users' },
    { id: 'workers', label: 'Workers Audit', icon: '💼', path: '/admin/workers' },
    { id: 'bookings', label: 'Bookings Track', icon: '📅', path: '/admin/bookings' },
    { id: 'reports', label: 'Reports', icon: '📊', path: '/admin/reports' },
    { id: 'complaints', label: 'Complaints / DPDP', icon: '⚠️', path: '/admin/complaints' },
    { id: 'settings', label: 'System Settings', icon: '⚙️', path: '/admin/settings' }
  ];

  // Match current path or fallback to dashboard
  const activeTab = sidebarItems.find(item => location.pathname === item.path || location.pathname.startsWith(item.path))?.id || 'dashboard';

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: '#F8FAFC',
      color: '#0F172A',
      width: '100%',
      fontFamily: 'var(--font-sans)',
      boxSizing: 'border-box'
    }}>
      
      {/* Unified Role-Restricted Desktop Left Sidebar */}
      <DashboardSidebar activeTab={activeTab} />

      {/* Main Content Pane */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Accent Banner */}
        <div style={{
          height: '6px',
          background: 'linear-gradient(90deg, #7C3AED 0%, #A855F7 100%)',
          width: '100%'
        }} />
        
        <main style={{ flex: 1, padding: '2.5rem', overflowY: 'auto' }}>
          {children || <Outlet />}
        </main>
      </div>

    </div>
  );
}
