import React from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import DashboardSidebar from '../components/DashboardSidebar';

export default function CustomerLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { id: 'home', label: 'Home', icon: '🏠', path: '/customer/dashboard' },
    { id: 'bookings', label: 'Bookings', icon: '📅', path: '/customer/bookings' },
    { id: 'support', label: 'Support', icon: '💬', path: '/customer/support' },
    { id: 'notifications', label: 'Notifications', icon: '🔔', path: '/customer/notifications' },
    { id: 'profile', label: 'Profile', icon: '👤', path: '/customer/profile' }
  ];

  // Match current path or fallback to home
  const activeTab = navItems.find(item => location.pathname === item.path || location.pathname.startsWith(item.path))?.id || 'home';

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
      
      {/* Desktop Left Sidebar (will be hidden on mobile screen widths via CSS class) */}
      <DashboardSidebar activeTab={activeTab} />

      {/* Content Area */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        minWidth: 0,
        boxSizing: 'border-box'
      }}>
        {/* Top Banner Accent */}
        <div style={{
          height: '6px',
          background: 'linear-gradient(90deg, #2563EB 0%, #3B82F6 100%)',
          width: '100%'
        }} />

        {/* Scrollable Main View */}
        <main style={{ 
          flex: 1, 
          overflowY: 'auto',
          boxSizing: 'border-box'
        }}>
          {children || <Outlet />}
        </main>
      </div>

      {/* Touch-Optimized Fixed Bottom Tab Navigation (Only visible on mobile) */}
      <div 
        className="bottom-nav-mobile-only"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: '72px',
          background: '#ffffff',
          borderTop: '1px solid #E2E8F0',
          boxShadow: '0 -8px 25px -5px rgba(15, 23, 42, 0.05)',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          zIndex: 999,
          padding: '0 1rem'
        }}
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                navigate(item.path);
              }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                gap: '4px',
                padding: '8px',
                minWidth: '60px',
                minHeight: '48px', // Premium tap target
                color: isActive ? '#2563EB' : '#64748B',
                transition: 'all 0.2s ease',
                transform: isActive ? 'scale(1.05)' : 'scale(1)'
              }}
            >
              <span style={{ 
                fontSize: '1.4rem',
                filter: isActive ? 'none' : 'grayscale(30%)'
              }}>{item.icon}</span>
              <span style={{ 
                fontSize: '0.75rem', 
                fontWeight: isActive ? '700' : '500',
                color: isActive ? '#2563EB' : '#64748B'
              }}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
