import React from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';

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
      
      {/* Sidebar Panel (Purple & White theme) */}
      <aside style={{
        width: '260px',
        background: '#ffffff',
        borderRight: '1px solid #E2E8F0',
        padding: '2rem 1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '2.5rem',
        boxShrink: 0
      }}>
        {/* Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer' }} onClick={() => navigate('/')}>
          <img src="/logo.png" alt="MoSeva Logo" style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'contain' }} />
          <span style={{ 
            fontFamily: "'Poppins', sans-serif", 
            fontWeight: 800, 
            fontSize: '1.4rem', 
            letterSpacing: '-0.03em',
            display: 'flex',
            gap: '1px'
          }}>
            <span style={{ color: '#2563EB' }}>Mo</span>
            <span style={{ color: '#F97316' }}>Seva</span>
          </span>
        </div>

        {/* Sidebar Menu items */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {sidebarItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  border: 'none',
                  background: isActive ? 'rgba(124, 58, 237, 0.08)' : 'transparent',
                  color: isActive ? '#7C3AED' : '#475569',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? '700' : '600',
                  textAlign: 'left',
                  transition: 'all 0.2s ease',
                  minHeight: '48px'
                }}
                onMouseOver={(e) => { if (!isActive) e.currentTarget.style.background = '#F1F5F9'; }}
                onMouseOut={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ fontSize: '1.25rem' }}>{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* System Audit Badge */}
        <div style={{
          marginTop: 'auto',
          background: '#F5F3FF',
          border: '1px solid rgba(124, 58, 237, 0.15)',
          borderRadius: '16px',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}>
          <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#7C3AED', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Platform Status</span>
          <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#1E1B4B' }}>Secure Session</span>
          <span style={{ fontSize: '0.75rem', color: '#6D28D9', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }} />
            Operational
          </span>
        </div>
      </aside>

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
