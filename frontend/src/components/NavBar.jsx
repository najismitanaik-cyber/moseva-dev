import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../store/slices/authSlice';
import { markNotificationAsRead, markAllNotificationsAsRead } from '../store/slices/notificationSlice';

export default function NavBar() {
  const location = useLocation();
  const isDashboardShell = 
    ['/dashboard', '/admin', '/chat', '/bookings', '/booking-confirmation'].includes(location.pathname) ||
    location.pathname.startsWith('/customer') ||
    location.pathname.startsWith('/worker') ||
    location.pathname.startsWith('/admin');

  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { notifications } = useSelector((state) => state.notifications);
  const { conversations } = useSelector((state) => state.chat);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/login');
  };

  if (isDashboardShell) {
    return null;
  }

  const handleMarkAsRead = (id) => {
    dispatch(markNotificationAsRead(id));
  };

  const handleMarkAllAsRead = (e) => {
    e.stopPropagation();
    dispatch(markAllNotificationsAsRead());
  };

  // Count unread notifications
  const unreadNotificationsCount = notifications.filter(n => !n.isRead).length;

  // Count unread conversations (simplistic summation)
  const unreadConversationsCount = conversations.reduce((acc, conv) => {
    const unread = user?.userId === conv.participant1Id ? conv.unreadCount1 : conv.unreadCount2;
    return acc + (unread || 0);
  }, 0);

  return (
    <nav className="navbar animate-fade-in" style={{
      position: 'sticky',
      top: 0,
      background: 'rgba(255, 255, 255, 0.85)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-glass)',
      padding: '1rem 2rem',
      margin: '0 -1.5rem 1.5rem -1.5rem',
      zIndex: 1000,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <Link to="/" className="navbar-logo" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', textDecoration: 'none' }}>
        <img 
          src="/logo.png" 
          alt="logo" 
          style={{ width: '38px', height: '38px', borderRadius: '8px', objectFit: 'contain' }} 
        />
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
      </Link>
      <div className="navbar-links">
        <Link to="/welcome">Home</Link>
        <Link to="/about">About Us</Link>
        <Link to="/services">Services</Link>
        <Link to="/become-worker">Become a Worker</Link>
        <Link to="/contact">Contact Us</Link>
        <Link to="/marketplace">Explore Jobs</Link>
        {isAuthenticated ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            {(user?.role === 'admin' || user?.role === 'superadmin') && (
              <Link to="/admin" style={{ color: 'hsl(var(--primary))', fontWeight: 'bold' }}>Admin Panel</Link>
            )}
            
            <Link to="/chat" style={{ position: 'relative' }}>
              Messages
              {unreadConversationsCount > 0 && (
                <span className="badge badge-error" style={{ position: 'absolute', top: '-10px', right: '-12px', fontSize: '0.65rem', padding: '0.1rem 0.35rem' }}>
                  {unreadConversationsCount}
                </span>
              )}
            </Link>

            {/* Live Notifications Dropdown */}
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: 'inherit', 
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: 'inherit',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  position: 'relative',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '6px',
                  transition: 'background 0.2s'
                }}
                className="hover-brighten"
              >
                🔔 Notifications
                {unreadNotificationsCount > 0 && (
                  <span className="badge badge-error" style={{ position: 'absolute', top: '-10px', right: '-8px', fontSize: '0.65rem', padding: '0.1rem 0.35rem' }}>
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="glass-card animate-fade-in" style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '0.75rem',
                  width: '340px',
                  maxHeight: '420px',
                  overflowY: 'auto',
                  zIndex: 2000,
                  padding: '1rem',
                  backgroundColor: 'hsl(var(--bg-surface))',
                  border: '1px solid var(--border-glass)',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
                  transform: 'none'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Recent Alerts</span>
                    {unreadNotificationsCount > 0 && (
                      <button 
                        onClick={handleMarkAllAsRead}
                        style={{ background: 'none', border: 'none', color: 'hsl(var(--primary))', fontSize: '0.75rem', cursor: 'pointer', fontWeight: '600' }}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'hsl(var(--text-muted))', padding: '1.5rem 0' }}>
                      No notifications yet
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {notifications.map(n => (
                        <div 
                          key={n.notificationId} 
                          onClick={() => handleMarkAsRead(n.notificationId)}
                          style={{
                            padding: '0.65rem',
                            borderRadius: '8px',
                            backgroundColor: n.isRead ? 'rgba(255,255,255,0.01)' : 'rgba(227, 114, 34, 0.06)',
                            borderLeft: n.isRead ? '2px solid transparent' : '2px solid hsl(var(--primary))',
                            cursor: 'pointer',
                            transition: 'var(--transition-smooth)',
                            fontSize: '0.8rem',
                            textAlign: 'left'
                          }}
                        >
                          <div style={{ fontWeight: n.isRead ? '500' : '700', color: 'hsl(var(--text-primary))', marginBottom: '0.15rem' }}>
                            {n.title}
                          </div>
                          <div style={{ color: 'hsl(var(--text-secondary))', marginBottom: '0.25rem', fontSize: '0.75rem', lineHeight: '1.3' }}>
                            {n.message}
                          </div>
                          <div style={{ fontSize: '0.65rem', color: 'hsl(var(--text-muted))' }}>
                            {new Date(n.createdAt).toLocaleDateString()} at {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <span className="badge badge-success" style={{ textTransform: 'capitalize', fontSize: '0.75rem' }}>
              {user?.role?.replace('_', ' ')}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {user?.avatarUrl ? (
                <img 
                  src={user.avatarUrl} 
                  alt="avatar" 
                  style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-glass)' }} 
                />
              ) : (
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>
                  {user?.username?.substring(0, 2).toUpperCase()}
                </div>
              )}
              <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{user?.username}</span>
            </div>
            <button className="btn btn-secondary" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }} onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}>
              Login
            </Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}>
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
