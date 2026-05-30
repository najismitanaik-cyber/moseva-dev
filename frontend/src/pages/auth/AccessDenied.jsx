import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../../store/slices/authSlice';

export default function AccessDenied() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const dispatch = useDispatch();

  const handleGoBack = () => {
    if (user?.role === 'service_partner' && !user?.isVerified) {
      dispatch(logoutUser()).then(() => {
        navigate('/login', { replace: true });
      });
    } else if (user) {
      navigate('/dashboard', { replace: true });
    } else {
      navigate('/login', { replace: true });
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '85vh',
      padding: '2rem',
      background: 'radial-gradient(circle at 50% 50%, rgba(239, 68, 68, 0.05) 0%, transparent 60%)',
      fontFamily: 'var(--font-sans)',
      textAlign: 'center'
    }}>
      <div style={{
        maxWidth: '460px',
        width: '100%',
        background: '#ffffff',
        border: '1px solid #FCA5A5',
        borderRadius: '24px',
        padding: '3rem 2rem',
        boxShadow: '0 15px 30px -10px rgba(239, 68, 68, 0.08), 0 10px 20px -8px rgba(0, 0, 0, 0.02)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.5rem'
      }}>
        {/* Animated Warning Icon with soft glow */}
        <div style={{
          position: 'relative',
          width: '72px',
          height: '72px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2.5rem',
          borderRadius: '50%',
          background: '#FEF2F2',
          border: '2px solid #EF4444',
          color: '#EF4444',
          animation: 'pulseGlow 2s infinite ease-in-out'
        }}>
          ⚠️
        </div>

        <h1 style={{
          fontSize: '1.8rem',
          fontWeight: '900',
          color: '#1E293B',
          letterSpacing: '-0.02em',
          margin: 0
        }}>
          Access Denied
        </h1>

        <p style={{
          fontSize: '0.95rem',
          color: '#64748B',
          lineHeight: '1.5',
          margin: 0
        }}>
          {user?.role === 'service_partner' && !user?.isVerified ? 
            'Your Service Partner application is currently undergoing manual Steward review. Only approved professionals can access the Worker Workspace and active jobs.' :
            'You do not have the required permissions to view this workspace. Each workspace is securely restricted to its respective platform role.'}
        </p>

        {user && (
          <div style={{
            fontSize: '0.8rem',
            background: '#F1F5F9',
            padding: '8px 16px',
            borderRadius: '8px',
            fontWeight: '600',
            color: '#475569',
            marginTop: '0.5rem'
          }}>
            Logged in as: <span style={{ textTransform: 'capitalize', color: '#0F172A' }}>{user.role === 'patron' ? 'Customer' : user.role === 'service_partner' ? 'Worker' : 'Admin'}</span>
          </div>
        )}

        <button
          onClick={handleGoBack}
          style={{
            width: '100%',
            background: '#1E293B',
            color: '#ffffff',
            border: 'none',
            borderRadius: '12px',
            padding: '0.8rem 1.5rem',
            fontSize: '0.95rem',
            fontWeight: '700',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
            transition: 'all 0.2s ease',
            marginTop: '1rem',
            minHeight: '48px'
          }}
        >
          {user?.role === 'service_partner' && !user?.isVerified ? 'Logout Session' : 'Return to My Workspace'}
        </button>
      </div>

      <style>{`
        @keyframes pulseGlow {
          0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
          100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
      `}</style>
    </div>
  );
}
