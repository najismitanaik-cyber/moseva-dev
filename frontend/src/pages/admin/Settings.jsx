import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateLocalRole } from '../../store/slices/authSlice';

export default function AdminSettings() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleRoleSwitch = (targetRole) => {
    dispatch(updateLocalRole(targetRole));
    if (targetRole === 'service_partner') {
      navigate('/worker/dashboard');
    } else if (targetRole === 'patron') {
      navigate('/customer/dashboard');
    } else {
      navigate('/admin/dashboard');
    }
  };

  const handleLogout = () => {
    dispatch({ type: 'auth/logout' });
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1.5rem', textAlign: 'left', maxWidth: '640px' }} className="animate-fade-in">
      <div>
        <h3 style={{ fontSize: '1.35rem', color: '#0F172A', fontWeight: '800', fontFamily: 'var(--font-display)', margin: 0 }}>
          System Settings & Audits
        </h3>
        <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Configure global telemetry parameters and administrative workspaces.</span>
      </div>

      {/* Admin Info Card */}
      <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#F5F3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', fontWeight: '800', color: '#7C3AED', border: '1px solid rgba(124,58,237,0.15)' }}>
          {user?.firstName ? user.firstName[0].toUpperCase() : 'A'}
        </div>
        <div>
          <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>
            {user?.firstName} {user?.lastName}
          </h4>
          <span style={{ fontSize: '0.8rem', color: '#64748B', display: 'block' }}>System Role: Administrator</span>
          <span style={{ fontSize: '0.8rem', color: '#64748B', display: 'block' }}>@{user?.username} ({user?.email})</span>
        </div>
      </div>

      {/* Options Cards */}
      <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        
        {/* Toggle 1 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem' }}>
          <div>
            <strong style={{ fontSize: '0.9rem', color: '#0F172A', display: 'block' }}>Telemetry Diagnostic Logs</strong>
            <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Submit transaction socket errors instantly to Slack channels</span>
          </div>
          <input type="checkbox" defaultChecked style={{ width: '36px', height: '18px', cursor: 'pointer' }} />
        </div>

        {/* Toggle 2 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem' }}>
          <div>
            <strong style={{ fontSize: '0.9rem', color: '#0F172A', display: 'block' }}>Automatic Fraud Detection</strong>
            <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Flag IP changes and multiple registration accounts instantly</span>
          </div>
          <input type="checkbox" defaultChecked style={{ width: '36px', height: '18px', cursor: 'pointer' }} />
        </div>

        {/* Workspace Swapper */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '1.25rem' }}>
          <div>
            <strong style={{ fontSize: '0.9rem', color: '#0F172A', display: 'block' }}>Switch Administrative Spaces</strong>
            <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Jump into customer or service partner interfaces dynamically.</span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
            <button 
              type="button"
              onClick={() => handleRoleSwitch('patron')}
              style={{ padding: '6px 14px', borderRadius: '10px', border: 'none', background: '#8B5CF6', color: '#fff', fontSize: '0.75rem', fontWeight: '800', cursor: 'pointer' }}
            >
              Switch to Customer View 👤
            </button>
            <button 
              type="button"
              onClick={() => handleRoleSwitch('service_partner')}
              style={{ padding: '6px 14px', borderRadius: '10px', border: 'none', background: '#7C3AED', color: '#fff', fontSize: '0.75rem', fontWeight: '800', cursor: 'pointer' }}
            >
              Switch to Worker View 🛠️
            </button>
          </div>
        </div>

        {/* Actions Row */}
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
          <button 
            type="button"
            style={{ padding: '0.75rem 1.5rem', borderRadius: '12px', border: 'none', background: '#7C3AED', color: '#fff', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
            onClick={() => alert("Diagnostic backup archived successfully!")}
          >
            Create Telemetry Backup
          </button>
          <button 
            type="button"
            style={{ background: '#F1F5F9', color: '#EF4444', border: '1px solid #E2E8F0', borderRadius: '12px', fontWeight: '700', padding: '0.75rem 1.5rem', cursor: 'pointer', fontSize: '0.85rem' }}
            onClick={handleLogout}
          >
            🚪 Logout Secure Session
          </button>
        </div>

      </div>
    </div>
  );
}
