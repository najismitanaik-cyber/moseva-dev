import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';

export default function DashboardSidebar({ activeTab: propActiveTab }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { notifications } = useSelector((state) => state.notifications);

  const getSidebarRoleStyle = () => {
    const role = user?.role;
    if (role === 'superadmin' || role === 'admin' || role === 'steward') {
      return {
        background: '#F5F3FF',
        borderColor: '#E9D5FF',
        color: '#7C3AED',
        textColor: '#6D28D9',
        icon: '🛡️',
        label: 'Admin'
      };
    } else if (role === 'service_partner') {
      return {
        background: '#FFF7ED',
        borderColor: '#FFD8A8',
        color: '#FF6B00',
        textColor: '#C2410C',
        icon: '🛠️',
        label: 'Worker'
      };
    } else {
      return {
        background: '#EFF6FF',
        borderColor: '#BFDBFE',
        color: '#3B82F6',
        textColor: '#1E40AF',
        icon: '👤',
        label: 'Customer'
      };
    }
  };
  const roleStyle = getSidebarRoleStyle();

  const unreadNotificationsCount = notifications.filter(n => !n.isRead).length || 0;

  // Dynamically resolve menu items based on role to strictly separate workspaces
  const getMenuItems = () => {
    const role = user?.role;
    if (role === 'superadmin' || role === 'admin' || role === 'steward') {
      return [
        { id: 'dashboard', label: 'Dashboard Overview', icon: '📊', path: '/admin/dashboard' },
        { id: 'users', label: 'User Registry', icon: '👥', path: '/admin/users' },
        { id: 'workers', label: 'Worker Approvals', icon: '💼', path: '/admin/workers' },
        { id: 'bookings', label: 'Booking Management', icon: '📅', path: '/admin/bookings' },
        { id: 'reports', label: 'Platform Reports', icon: '📊', path: '/admin/reports' },
        { id: 'complaints', label: 'Complaints & Feedback', icon: '⚠️', path: '/admin/complaints' },
        { id: 'settings', label: 'Platform Settings', icon: '⚙️', path: '/admin/settings' }
      ];
    } else if (role === 'service_partner') {
      return [
        { id: 'home', label: 'Home Dashboard', icon: '🏠', path: '/worker/dashboard' },
        { id: 'gigs', label: 'My Assigned Jobs', icon: '🛠️', path: '/worker/gigs' },
        { id: 'earnings', label: 'Booking & Schedule', icon: '📅', path: '/worker/earnings' },
        { id: 'alerts', label: 'Notifications', icon: '🔔', path: '/worker/alerts', badge: unreadNotificationsCount },
        { id: 'profile', label: 'Profile & Shift', icon: '👤', path: '/worker/profile' }
      ];
    } else {
      // Default: Customer / Patron
      return [
        { id: 'home', label: 'Home', icon: '🏠', path: '/customer/dashboard' },
        { id: 'bookings', label: 'My Bookings', icon: '📅', path: '/customer/bookings' },
        { id: 'support', label: 'Messages & Support', icon: '💬', path: '/customer/support' },
        { id: 'notifications', label: 'Notifications', icon: '🔔', path: '/customer/notifications', badge: unreadNotificationsCount },
        { id: 'profile', label: 'Profile Settings', icon: '👤', path: '/customer/profile' }
      ];
    }
  };

  const menuItems = getMenuItems();

  // Match current path to mark active item
  const activeItem = menuItems.find(item => 
    location.pathname === item.path || 
    location.pathname.startsWith(item.path)
  )?.id || propActiveTab || 'home';

  const handleTabClick = (path) => {
    navigate(path);
  };

  return (
    <aside style={{
      width: '260px',
      background: '#ffffff',
      borderRight: '1px solid #E2E8F0',
      display: 'flex',
      flexDirection: 'column',
      padding: '1.75rem 1.25rem',
      flexShrink: 0,
      zIndex: 50,
      position: 'sticky',
      top: 0,
      height: '100vh'
    }} className="sidebar-desktop-only">
      
      {/* Logo Branding */}
      <div 
        style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '2rem', cursor: 'pointer' }}
        onClick={() => {
          if (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') {
            navigate('/admin/dashboard');
          } else if (user?.role === 'service_partner') {
            navigate('/worker/dashboard');
          } else {
            navigate('/customer/dashboard');
          }
        }}
      >
        <img src="/logo.png" alt="MoSeva" style={{ width: '38px', height: '38px', borderRadius: '8px', objectFit: 'contain' }} />
        <span style={{ 
          fontFamily: "'Poppins', sans-serif", 
          fontWeight: 800, 
          fontSize: '1.45rem', 
          letterSpacing: '-0.03em',
          display: 'flex',
          gap: '1px'
        }}>
          <span style={{ color: '#2563EB' }}>Mo</span>
          <span style={{ color: '#F97316' }}>Seva</span>
        </span>
      </div>

      {/* Role Indicator Banner */}
      <div style={{
        background: roleStyle.background,
        border: '1px solid',
        borderColor: roleStyle.borderColor,
        borderRadius: '12px',
        padding: '0.75rem 1rem',
        display: 'flex',
        alignItems: 'center',
        marginBottom: '1.5rem',
        gap: '0.5rem'
      }}>
        <span style={{ fontSize: '1rem' }}>{roleStyle.icon}</span>
        <div>
          <div style={{ fontSize: '0.85rem', fontWeight: '800', color: roleStyle.textColor }}>
            {roleStyle.label} Workspace
          </div>
          <span style={{ fontSize: '0.65rem', color: roleStyle.color, fontWeight: '600' }}>Role-Restricted Access</span>
        </div>
      </div>

      {/* Tab Navigation Menu */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
        {menuItems.map(menu => {
          const isActive = activeItem === menu.id;
          const activeBg = user?.role === 'service_partner' ? '#FF6B00' :
                           (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') ? '#7C3AED' :
                           '#2563EB';

          return (
            <button
              key={menu.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.65rem 0.85rem',
                borderRadius: '10px',
                border: 'none',
                background: isActive ? activeBg : 'transparent',
                color: isActive ? '#ffffff' : '#475569',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: '600',
                textAlign: 'left',
                transition: 'all 0.2s ease',
                position: 'relative',
                minHeight: '40px'
              }}
              onClick={() => handleTabClick(menu.path)}
              onMouseOver={(e) => { if (!isActive) e.currentTarget.style.background = '#F1F5F9'; }}
              onMouseOut={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
            >
              <span>{menu.icon}</span>
              <span style={{ flex: 1 }}>{menu.label}</span>
              {menu.badge && !isActive ? (
                <span style={{
                  background: '#EF4444',
                  color: '#ffffff',
                  fontSize: '0.65rem',
                  padding: '2px 6px',
                  borderRadius: '20px',
                  fontWeight: '700'
                }}>
                  {menu.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
