import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboardBridge() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/admin/dashboard', { replace: true });
  }, [navigate]);

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '80vh',
      color: '#64748B',
      fontWeight: '700'
    }}>
      <span>Redirecting to admin operations deck...</span>
    </div>
  );
}
