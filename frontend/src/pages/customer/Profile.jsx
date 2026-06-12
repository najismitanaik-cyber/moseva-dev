import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateLocalRole, logoutUser } from '../../store/slices/authSlice';

export default function CustomerProfile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleRoleSwitch = () => {
    const targetRole = user?.role === 'patron' ? 'service_partner' : 'patron';
    dispatch(updateLocalRole(targetRole));
    if (targetRole === 'service_partner') {
      navigate('/worker/dashboard');
    } else {
      navigate('/customer/dashboard');
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/login');
  };

  const menuItems = [
    { label: 'My Bookings', icon: '📅', action: () => navigate('/customer/bookings') },
    { label: 'Saved Addresses', icon: '📍', action: () => alert('Saved Addresses can be managed in the header location dropdown.') },
    { label: 'Payment Methods', icon: '💳', action: () => alert('Payment Methods - Coming Soon (Payments are not yet enabled in this release)') },
    { label: 'Wallet', icon: '💵', action: () => alert('Wallet & Payments - Coming Soon (Payments are not yet enabled in this release)') },
    { label: 'Notifications', icon: '🔔', action: () => navigate('/customer/notifications') },
    { label: 'Settings', icon: '⚙️', action: () => alert('Settings - Coming Soon') },
    { label: 'Help & Support', icon: '💬', action: () => navigate('/customer/support') },
    { label: 'Logout', icon: '🚪', action: handleLogout }
  ];

  return (
    <div style={{
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.75rem',
      background: '#F8FAFC',
      minHeight: '100vh',
      textAlign: 'left',
      fontFamily: 'var(--font-sans)',
      boxSizing: 'border-box'
    }} className="animate-fade-in">
      
      {/* TOP: Profile Avatar, Name, Phone Number */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #E2E8F0',
        borderRadius: '24px',
        padding: '1.75rem 1.5rem',
        boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.75rem',
        textAlign: 'center'
      }}>
        <div style={{ position: 'relative' }}>
          <div style={{
            position: 'absolute',
            top: '-3px', left: '-3px', right: '-3px', bottom: '-3px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
            zIndex: 1
          }} />
          <img 
            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80" 
            alt="Profile Avatar" 
            style={{ 
              width: '80px', 
              height: '80px', 
              borderRadius: '50%', 
              border: '3px solid #ffffff', 
              position: 'relative', 
              zIndex: 2, 
              objectFit: 'cover' 
            }}
          />
        </div>
        <div>
          <h4 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '850', color: '#0F172A', fontFamily: 'var(--font-display)' }}>
            {user?.firstName || 'Rohit'} {user?.lastName || 'Sharma'}
          </h4>
          <span style={{ fontSize: '0.8rem', color: '#64748B', display: 'block', marginTop: '3px', fontWeight: '600' }}>
            {user?.phone || '+91 98765 43210'}
          </span>
        </div>
      </div>

      {/* MENU LIST */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #E2E8F0',
        borderRadius: '24px',
        padding: '1rem',
        boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {menuItems.map((item, idx) => (
          <div 
            key={idx}
            onClick={item.action}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1rem 0.75rem',
              cursor: 'pointer',
              borderBottom: idx === menuItems.length - 1 ? 'none' : '1px solid #F1F5F9',
              transition: 'all 0.15s ease'
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = '#F8FAFC'; }}
            onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <span style={{ fontSize: '1.25rem' }}>{item.icon}</span>
              <span style={{ fontSize: '0.875rem', fontWeight: '700', color: '#334155' }}>
                {item.label}
              </span>
            </div>
            <span style={{ fontSize: '1.15rem', color: '#94A3B8', fontWeight: 'bold' }}>
              ›
            </span>
          </div>
        ))}
      </div>

      {/* Switch Workspace Role Button */}
      <div style={{
        background: '#EFF6FF',
        border: '1px dashed #BFDBFE',
        borderRadius: '20px',
        padding: '1rem 1.25rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ textAlign: 'left' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#1E40AF', display: 'block' }}>Switch Active Role</span>
          <span style={{ fontSize: '0.65rem', color: '#3B82F6', fontWeight: '600', display: 'block', marginTop: '2px' }}>Transition to Worker Telemetry Dashboard</span>
        </div>
        <button 
          onClick={handleRoleSwitch}
          style={{
            padding: '8px 16px',
            borderRadius: '12px',
            border: 'none',
            background: '#2563EB',
            color: '#ffffff',
            fontSize: '0.75rem',
            fontWeight: '800',
            cursor: 'pointer',
            boxShadow: '0 4px 10px rgba(37,99,235,0.15)',
            transition: 'background 0.2s'
          }}
        >
          Switch to Worker 🛠️
        </button>
      </div>

    </div>
  );
}
