import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { updateLocalRole } from '../store/slices/authSlice';

export default function DashboardSidebar({ activeTab, setActiveTab }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { notifications } = useSelector((state) => state.notifications);

  const isPatron = user?.role === 'patron';
  const isDashboardPage = location.pathname === '/dashboard';

  const getSidebarRoleStyle = () => {
    if (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') {
      return {
        background: '#F5F3FF',
        borderColor: '#E9D5FF',
        color: '#7C3AED',
        textColor: '#6D28D9',
        icon: '🛡️',
        label: 'Admin'
      };
    } else if (user?.role === 'service_partner') {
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

  const unreadNotificationsCount = notifications.filter(n => !n.isRead).length || 3;

  const roleSwitcher = (targetRole) => {
    dispatch(updateLocalRole(targetRole));
    if (targetRole === 'superadmin' || targetRole === 'admin') {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  const handleTabClick = (tabId) => {
    if (tabId === 'bookings') {
      navigate('/bookings');
    } else if (tabId === 'messages') {
      navigate('/chat');
    } else {
      if (isDashboardPage) {
        if (setActiveTab) setActiveTab(tabId);
      } else {
        navigate('/dashboard', { state: { activeTab: tabId } });
      }
    }
  };

  const menuItems = [
    { id: 'home', label: 'Home', icon: '🏠' },
    { id: 'bookings', label: 'Bookings', icon: '📅' },
    { id: 'services', label: isPatron ? 'Services' : 'Availability', icon: isPatron ? '💼' : '⚙️' },
    { id: 'wallet', label: isPatron ? 'My Wallet' : 'Earnings Overview', icon: '💳' },
    { id: 'ratings', label: 'Ratings & Reviews', icon: '⭐' },
    { id: 'messages', label: 'Messages', icon: '💬' },
    { id: 'notifications', label: 'Notifications', icon: '🔔', badge: unreadNotificationsCount },
    { id: 'support', label: 'Help & Support', icon: '❓' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ];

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
        onClick={() => navigate('/')}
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

      {/* Role Switcher */}
      <div style={{
        background: roleStyle.background,
        border: '1px solid',
        borderColor: roleStyle.borderColor,
        borderRadius: '12px',
        padding: '0.75rem 1rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem',
        cursor: 'pointer'
      }} onClick={() => {
        if (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') {
          roleSwitcher('patron');
        } else {
          roleSwitcher(isPatron ? 'service_partner' : 'patron');
        }
      }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '1rem' }}>{roleStyle.icon}</span>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: '800', color: roleStyle.textColor }}>
              {roleStyle.label}
            </div>
            <span style={{ fontSize: '0.65rem', color: roleStyle.color, fontWeight: '600' }}>Active Workspace</span>
          </div>
        </div>
        <span style={{ fontSize: '0.8rem', color: roleStyle.color }}>▾</span>
      </div>

      {/* Tab Navigation Menu */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
        {menuItems.map(menu => {
          const isActive = activeTab === menu.id;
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
                background: isActive ? (isPatron ? '#2563EB' : '#FF6B00') : 'transparent',
                color: isActive ? '#ffffff' : '#475569',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: '600',
                textAlign: 'left',
                transition: 'all 0.2s ease',
                position: 'relative'
              }}
              onClick={() => handleTabClick(menu.id)}
            >
              <span>{menu.icon}</span>
              <span style={{ flex: 1 }}>{menu.label}</span>
              {menu.badge && !isActive && (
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
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
