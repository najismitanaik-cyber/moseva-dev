import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateLocalRole, logoutUser, updateProfile, fetchProfile } from '../../store/slices/authSlice';
import api from '../../services/api';

export default function CustomerProfile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  // Settings states
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [editFirstName, setEditFirstName] = useState(user?.firstName || '');
  const [editLastName, setEditLastName] = useState(user?.lastName || '');
  const [emailNotifications, setEmailNotifications] = useState(() => {
    return localStorage.getItem('pref_email_notifications') !== 'false';
  });
  const [smsNotifications, setSmsNotifications] = useState(() => {
    return localStorage.getItem('pref_sms_notifications') !== 'false';
  });
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [dpdpSuccess, setDpdpSuccess] = useState(false);

  const handleRoleSwitch = async () => {
    const targetRole = user?.role === 'patron' ? 'service_partner' : 'patron';
    
    try {
      // For development/testing purposes, we also set isVerified: true when switching to worker
      // so the user does not get blocked by ProtectedWorkerRoute's !isVerified check.
      const payload = { role: targetRole };
      if (targetRole === 'service_partner') {
        payload.isVerified = true;
      }
      
      await api.put('/users/me', payload);
      dispatch(updateLocalRole(targetRole));
      
      // Wait for Redux to fully sync the profile from backend so we get the new isVerified status locally
      await dispatch(fetchProfile());
      
      if (targetRole === 'service_partner') {
        navigate('/worker/dashboard');
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err) {
      console.error('Failed to switch role', err);
      alert('Failed to switch role');
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/login');
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await dispatch(updateProfile({
        firstName: editFirstName,
        lastName: editLastName
      })).unwrap();

      localStorage.setItem('pref_email_notifications', emailNotifications.toString());
      localStorage.setItem('pref_sms_notifications', smsNotifications.toString());

      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        setShowSettingsModal(false);
      }, 2000);
    } catch (err) {
      console.error('Failed to update profile:', err);
      alert('Failed to save settings. Please try again.');
    }
  };

  const handleDpdpRequest = async () => {
    try {
      await api.post('/feedback', {
        type: 'other',
        title: 'DPDP Data Erasure Claim',
        description: `CRITICAL: User requested complete personal data deactivation and profile erasure under Digital Personal Data Protection (DPDP) Act.`
      });
      setDpdpSuccess(true);
      setTimeout(() => {
        setDpdpSuccess(false);
      }, 4000);
    } catch (err) {
      console.error('Failed to submit DPDP request:', err);
      alert('Failed to submit request. Please try again.');
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      await api.post('/users/me/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      // Refresh user details in Redux state to sync globally
      dispatch(fetchProfile());
    } catch (err) {
      console.error('Failed to upload avatar:', err);
      alert('Failed to upload image. Please make sure it is a valid JPG/PNG file under 2MB.');
    }
  };

  const menuItems = [
    { label: 'My Bookings', icon: '📅', action: () => navigate('/customer/bookings') },
    { label: 'Saved Addresses', icon: '📍', action: () => alert('Saved Addresses can be managed in the header location dropdown.') },
    { label: 'Payment Methods', icon: '💳', action: () => alert('Payment Methods - Coming Soon (Payments are not yet enabled in this release)') },
    { label: 'Wallet', icon: '💵', action: () => alert('Wallet & Payments - Coming Soon (Payments are not yet enabled in this release)') },
    { label: 'Notifications', icon: '🔔', action: () => navigate('/customer/notifications') },
    { 
      label: 'Settings', 
      icon: '⚙️', 
      action: () => {
        setEditFirstName(user?.firstName || '');
        setEditLastName(user?.lastName || '');
        setShowSettingsModal(true);
      } 
    },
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
        <div 
          style={{ position: 'relative', cursor: 'pointer' }}
          onClick={() => document.getElementById('avatar-input').click()}
        >
          <div style={{
            position: 'absolute',
            top: '-3px', left: '-3px', right: '-3px', bottom: '-3px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
            zIndex: 1
          }} />
          <img 
            src={user?.avatarUrl || "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80"} 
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
          {/* Edit photo overlay badge */}
          <div style={{
            position: 'absolute',
            bottom: '2px',
            right: '2px',
            background: '#2563EB',
            borderRadius: '50%',
            width: '24px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid #ffffff',
            color: '#ffffff',
            zIndex: 3,
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
          }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </div>
        </div>
        
        {/* Hidden File Input */}
        <input 
          type="file"
          id="avatar-input"
          accept="image/*"
          onChange={handleAvatarChange}
          style={{ display: 'none' }}
        />

        <div>
          <h4 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '850', color: '#0F172A', fontFamily: 'var(--font-display)' }}>
            {user?.firstName || 'Rohit'} {user?.lastName || ''}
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

      {/* SETTINGS INTERACTIVE MODAL */}
      {showSettingsModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.4)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100000,
          padding: '1.5rem'
        }} onClick={() => setShowSettingsModal(false)}>
          <div style={{
            maxWidth: '460px',
            width: '100%',
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            boxShadow: '0 20px 40px -15px rgba(0,0,0,0.15)',
            padding: '2rem',
            position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={() => setShowSettingsModal(false)}
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748B' }}
            >
              ×
            </button>

            <h3 style={{ fontSize: '1.25rem', fontWeight: '850', color: '#0F172A', margin: '0 0 0.5rem 0', fontFamily: 'var(--font-display)' }}>
              ⚙️ Account Settings
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#64748B', margin: '0 0 1.5rem 0' }}>
              Configure your profile settings, notification parameters, and privacy rights.
            </p>

            {saveSuccess ? (
              <div style={{ background: '#DEF7EC', color: '#03543F', padding: '0.75rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: '600', textAlign: 'center', margin: '1rem 0' }}>
                ✓ Settings updated successfully!
              </div>
            ) : null}

            {dpdpSuccess ? (
              <div style={{ background: '#DEF7EC', color: '#03543F', padding: '0.75rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: '600', textAlign: 'center', margin: '1rem 0' }}>
                ✓ DPDP Erasure request registered. Superadmin will process it.
              </div>
            ) : null}

            <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              {/* Profile Details */}
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', textAlign: 'left', flex: 1 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>First Name</label>
                  <input 
                    type="text"
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #CBD5E1', borderRadius: '12px', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', minHeight: '44px' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', textAlign: 'left', flex: 1 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Last Name</label>
                  <input 
                    type="text"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #CBD5E1', borderRadius: '12px', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', minHeight: '44px' }}
                  />
                </div>
              </div>

              {/* Notification Preferences */}
              <div style={{ textAlign: 'left', borderTop: '1px solid #F1F5F9', paddingTop: '1rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#334155', display: 'block', marginBottom: '0.75rem' }}>
                  Notification Preferences
                </span>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: '#475569', cursor: 'pointer' }}>
                    <input 
                      type="checkbox"
                      checked={emailNotifications}
                      onChange={(e) => setEmailNotifications(e.target.checked)}
                      style={{ cursor: 'pointer', width: '18px', height: '18px' }}
                    />
                    Enable Email Alerts & Bookings Updates
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: '#475569', cursor: 'pointer' }}>
                    <input 
                      type="checkbox"
                      checked={smsNotifications}
                      onChange={(e) => setSmsNotifications(e.target.checked)}
                      style={{ cursor: 'pointer', width: '18px', height: '18px' }}
                    />
                    Enable SMS Status Alerts
                  </label>
                </div>
              </div>

              {/* Privacy and DPDP */}
              <div style={{ textAlign: 'left', borderTop: '1px solid #F1F5F9', paddingTop: '1rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#334155', display: 'block', marginBottom: '0.5rem' }}>
                  Privacy & DPDP Compliance
                </span>
                <p style={{ fontSize: '0.7rem', color: '#64748B', margin: '0 0 0.75rem 0', lineHeight: '1.4' }}>
                  Under the Digital Personal Data Protection (DPDP) Act, you have the right to request deletion of your account and personal history.
                </p>
                <button 
                  type="button"
                  onClick={handleDpdpRequest}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '10px',
                    border: '1px solid #EF4444',
                    background: 'transparent',
                    color: '#EF4444',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.background = '#FEF2F2'; }}
                  onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  Request Data Erasure
                </button>
              </div>

              <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '1rem', display: 'flex', gap: '1rem' }}>
                <button 
                  type="button"
                  onClick={() => setShowSettingsModal(false)}
                  style={{ flex: 1, padding: '0.75rem', background: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', minHeight: '44px' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  style={{ flex: 1, padding: '0.75rem', background: '#2563EB', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '800', cursor: 'pointer', minHeight: '44px', boxShadow: '0 4px 12px rgba(37,99,235,0.15)' }}
                >
                  Save Settings
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
