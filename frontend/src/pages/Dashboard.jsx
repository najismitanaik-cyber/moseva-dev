import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    const r = user.role;
    if (r === 'patron') {
      navigate('/customer/dashboard', { replace: true });
    } else if (r === 'service_partner') {
      navigate('/worker/dashboard', { replace: true });
    } else if (r === 'superadmin' || r === 'admin' || r === 'steward') {
      navigate('/admin/dashboard', { replace: true });
    } else {
      // Fallback
      navigate('/welcome', { replace: true });
    }
  }, [user, navigate]);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '80vh',
      color: '#64748B',
      gap: '1rem'
    }}>
      <span style={{ fontSize: '1.8rem', animation: 'spin 1.5s linear infinite' }}>🔄</span>
      <span style={{ fontSize: '0.95rem', fontWeight: '700', letterSpacing: '0.02em' }}>
        Configuring active telemetry workspace...
      </span>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
