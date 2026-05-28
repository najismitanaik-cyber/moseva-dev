import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { updateLocalRole, logoutUser } from '../store/slices/authSlice';

export default function DashboardHeader({ setActiveTab }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { notifications } = useSelector((state) => state.notifications);

  const isPatron = user?.role === 'patron';
  const isDashboardPage = location.pathname === '/dashboard';
  
  const getBadgeStyle = () => {
    if (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') {
      return {
        background: '#F5F3FF',
        color: '#7C3AED',
        borderColor: '#E9D5FF',
        label: 'Admin'
      };
    } else if (user?.role === 'service_partner') {
      return {
        background: '#FFF7ED',
        color: '#FF6B00',
        borderColor: '#FFD8A8',
        label: 'Worker'
      };
    } else {
      return {
        background: '#EFF6FF',
        color: '#2563EB',
        borderColor: '#BFDBFE',
        label: 'Customer'
      };
    }
  };
  const badgeStyle = getBadgeStyle();

  const [isOnline, setIsOnline] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);

  const unreadNotificationsCount = notifications.filter(n => !n.isRead).length || 3;

  const roleSwitcher = (targetRole) => {
    dispatch(updateLocalRole(targetRole));
    if (targetRole === 'superadmin' || targetRole === 'admin') {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  const handleHeaderAction = (tabId) => {
    if (isDashboardPage) {
      if (setActiveTab) setActiveTab(tabId);
    } else {
      navigate('/dashboard', { state: { activeTab: tabId } });
    }
  };

  // Resolve display details
  const displayName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username : (isPatron ? 'Rohit Sharma' : 'Vijay Verma');
  const displaySub = user?.phone || (isPatron ? '+91 98765 43210' : 'Vijay Partner');

  return (
    <header style={{
      height: '70px',
      background: '#ffffff',
      borderBottom: '1px solid #E2E8F0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 2rem',
      position: 'sticky',
      top: 0,
      zIndex: 40
    }}>
      
      {/* Location Selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '1rem' }}>📍</span>
        <div>
          <span style={{ fontSize: '0.65rem', color: '#64748B', display: 'block', fontWeight: '700', textTransform: 'uppercase' }}>Current Location</span>
          <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0F172A' }}>Noida, Uttar Pradesh ▾</span>
        </div>
      </div>

      {/* Search bar */}
      <div style={{ position: 'relative', width: '380px' }} className="header-search-desktop">
        <input 
          type="text" 
          placeholder="Search for household services..." 
          style={{
            width: '100%',
            padding: '0.6rem 1rem 0.6rem 2.25rem',
            border: '1px solid #CBD5E1',
            borderRadius: '12px',
            background: '#F8FAFC',
            fontSize: '0.85rem',
            outline: 'none',
            color: '#1E293B'
          }}
        />
        <span style={{ position: 'absolute', left: '10px', top: '9px', fontSize: '0.85rem', color: '#64748B' }}>🔍</span>
      </div>

      {/* Right Header Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        
        {/* Quick Switch role badge for mobile screen triggers */}
        <span 
          onClick={() => {
            if (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') {
              roleSwitcher('patron');
            } else {
              roleSwitcher(isPatron ? 'service_partner' : 'patron');
            }
          }}
          style={{
            background: badgeStyle.background,
            color: badgeStyle.color,
            border: '1px solid',
            borderColor: badgeStyle.borderColor,
            borderRadius: '8px',
            fontSize: '0.75rem',
            fontWeight: '700',
            padding: '4px 8px',
            cursor: 'pointer'
          }}
          className="quick-role-switch-badge"
        >
          Role: {badgeStyle.label}
        </span>

        {/* Shopping Cart Icon (Customer) or Online status bullet (Worker) */}
        {isPatron ? (
          <span style={{ fontSize: '1.2rem', cursor: 'pointer', position: 'relative' }}>
            🛒
          </span>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: isOnline ? '#10B981' : '#EF4444',
              display: 'inline-block'
            }}></span>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Online Mode</span>
            <input 
              type="checkbox" 
              checked={isOnline} 
              onChange={(e) => setIsOnline(e.target.checked)} 
              style={{ cursor: 'pointer', width: '28px', height: '14px' }}
            />
          </div>
        )}

        {/* Notifications */}
        <span 
          style={{ fontSize: '1.2rem', cursor: 'pointer', position: 'relative' }} 
          onClick={() => handleHeaderAction('notifications')}
        >
          🔔
          <span style={{
            position: 'absolute',
            top: '-5px',
            right: '-5px',
            background: '#EF4444',
            color: '#fff',
            fontSize: '0.55rem',
            borderRadius: '50%',
            width: '14px',
            height: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold'
          }}>
            {unreadNotificationsCount}
          </span>
        </span>

        {/* User Avatar & Dropdown - Now triggers the premium touch-optimized profile modal */}
        <div 
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} 
          onClick={() => setShowProfileModal(true)}
        >
          <img 
            src={isPatron ? "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80" : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"}
            alt="Avatar" 
            style={{ width: '36px', height: '36px', borderRadius: '50%', border: '2px solid #E2E8F0', objectFit: 'cover' }}
          />
          <div style={{ textAlign: 'left' }} className="header-username-desktop">
            <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#0F172A', display: 'block' }}>
              {displayName}
            </span>
            <span style={{ fontSize: '0.65rem', color: '#64748B', display: 'block' }}>
              {displaySub}
            </span>
          </div>
        </div>

      </div>

      {/* Glassmorphism Profile Modal Dialog */}
      {showProfileModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(12px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 99999,
          padding: '1.5rem'
        }} onClick={() => setShowProfileModal(false)}>
          
          <div style={{
            maxWidth: '480px',
            width: '100%',
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
            padding: '2.25rem',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '1.25rem',
            animation: 'fadeIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.15) forwards'
          }} onClick={(e) => e.stopPropagation()}>
            
            {/* Top Close Button */}
            <button 
              onClick={() => setShowProfileModal(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: '#F1F5F9',
                border: '1px solid #E2E8F0',
                color: '#64748B',
                fontSize: '1rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
                fontWeight: 'bold'
              }}
              onMouseOver={(e) => { e.currentTarget.style.background = '#E2E8F0'; e.currentTarget.style.color = '#0F172A'; }}
              onMouseOut={(e) => { e.currentTarget.style.background = '#F1F5F9'; e.currentTarget.style.color = '#64748B'; }}
            >
              ✕
            </button>

            {/* Glowing Large Profile Avatar */}
            <div style={{ position: 'relative', margin: '0.5rem 0 0 0' }}>
              <div style={{
                position: 'absolute',
                top: '-4px',
                left: '-4px',
                right: '-4px',
                bottom: '-4px',
                borderRadius: '50%',
                background: user?.role === 'service_partner' ? 'linear-gradient(135deg, #F97316, #FDBA74)' :
                            (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') ? 'linear-gradient(135deg, #7C3AED, #A78BFA)' :
                            'linear-gradient(135deg, #2563EB, #3B82F6)',
                zIndex: 1
              }} />
              <img 
                src={isPatron ? "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80" : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"}
                alt="Large Avatar" 
                style={{ 
                  width: '96px', 
                  height: '96px', 
                  borderRadius: '50%', 
                  border: '4px solid #ffffff', 
                  position: 'relative', 
                  zIndex: 2, 
                  objectFit: 'cover' 
                }}
              />
            </div>

            {/* Name and Role Title */}
            <div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#0F172A', marginBottom: '0.25rem', fontFamily: 'var(--font-display)' }}>
                {displayName}
              </h3>
              
              {/* Verified Shield Label */}
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: user?.role === 'service_partner' ? '#FFF7ED' :
                            (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') ? '#F5F3FF' :
                            '#EFF6FF',
                color: user?.role === 'service_partner' ? '#F97316' :
                       (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') ? '#7C3AED' :
                       '#2563EB',
                padding: '4px 12px',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: '700',
                marginTop: '0.25rem'
              }}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M6 1L1.5 3V6C1.5 8.78 3.42 10.74 6 11C8.58 10.74 10.5 8.78 10.5 6V3L6 1Z" fill="currentColor"/>
                  <path d="M4 6L5.25 7.25L8 4.5" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {user?.role === 'service_partner' ? 'Verified Specialist' :
                 (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') ? 'Platform Admin' :
                 'Verified Patron'}
              </div>
            </div>

            {/* Verified Bio Card */}
            <div style={{
              width: '100%',
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '1rem',
              textAlign: 'left'
            }}>
              <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#64748B', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
                Biography
              </span>
              <p style={{ fontSize: '0.825rem', color: '#334155', lineHeight: '1.4', margin: 0 }}>
                {user?.bio || 'Verified citizen of MoSeva, actively building a premium digital services marketplace ecosystem.'}
              </p>
            </div>

            {/* Profile Grid Details */}
            <div style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '0.75rem',
              textAlign: 'left'
            }}>
              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '0.65rem 0.85rem' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#94A3B8', display: 'block', textTransform: 'uppercase' }}>Username</span>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  @{user?.username || 'user'}
                </span>
              </div>
              
              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '0.65rem 0.85rem' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#94A3B8', display: 'block', textTransform: 'uppercase' }}>Phone</span>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A', display: 'block' }}>
                  {user?.phone || '+91 98765 43210'}
                </span>
              </div>

              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '0.65rem 0.85rem', gridColumn: 'span 2' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#94A3B8', display: 'block', textTransform: 'uppercase' }}>Verified Email</span>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.email || 'aarav@moseva.in'}
                </span>
              </div>
            </div>

            {/* Actions: Logout and Close */}
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.5rem' }}>
              <button
                onClick={() => {
                  dispatch(logoutUser());
                  setShowProfileModal(false);
                  navigate('/login');
                }}
                style={{
                  width: '100%',
                  background: 'linear-gradient(135deg, #EF4444, #DC2626)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '0.8rem 1rem',
                  fontSize: '0.9rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)',
                  transition: 'all 0.2s ease',
                  minHeight: '48px'
                }}
                onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                🚪 Logout Secure Session
              </button>
              
              <button
                onClick={() => setShowProfileModal(false)}
                style={{
                  width: '100%',
                  background: '#F1F5F9',
                  color: '#475569',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '0.75rem 1rem',
                  fontSize: '0.9rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  minHeight: '48px'
                }}
                onMouseOver={(e) => { e.currentTarget.style.background = '#E2E8F0'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = '#F1F5F9'; }}
              >
                Dismiss Profile Card
              </button>
            </div>

          </div>
        </div>
      )}

    </header>
  );
}
