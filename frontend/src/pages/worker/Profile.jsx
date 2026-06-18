import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateLocalRole, fetchProfile, logoutUser } from '../../store/slices/authSlice';
import api from '../../services/api';

import { calculateProfileCompletion } from '../../utils/profile';

export default function WorkerProfile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [completedCount, setCompletedCount] = useState(null);
  const [avgRating, setAvgRating] = useState(null);

  const completionPct = calculateProfileCompletion(user);

  useEffect(() => {
    if (user?.userId) {
      // Fetch bookings to get completed gigs count
      api.get('/bookings')
        .then(res => {
          const list = res.data.data || [];
          const count = list.filter(b => b.status === 'completed').length;
          setCompletedCount(count);
        })
        .catch(err => console.error('Failed to fetch worker bookings:', err));
      
      // Fetch ratings to get average rating
      api.get(`/ratings/partner/${user.userId}`)
        .then(res => {
          const list = res.data.data || [];
          const rated = list.filter(r => r.patronRating !== null && r.patronRating !== undefined);
          if (rated.length > 0) {
            const avg = (rated.reduce((sum, r) => sum + r.patronRating, 0) / rated.length).toFixed(1);
            setAvgRating(avg);
          } else {
            setAvgRating('—');
          }
        })
        .catch(err => console.error('Failed to fetch worker ratings:', err));
    }
  }, [user]);

  const [formData, setFormData] = useState({
    aboutMe: user?.aboutMe || '',
    profession: user?.profession || '',
    experience: user?.experience || '',
    skills: user?.skills || '',
    languagesKnown: user?.languagesKnown || '',
    serviceCharges: user?.serviceCharges || '',
    serviceArea: user?.serviceArea || ''
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSaveSettings = async () => {
    try {
      await api.put('/users/me', formData);
      dispatch(fetchProfile());
      alert("Profile updated successfully!");
    } catch (err) {
      console.error('Failed to update profile:', err);
      alert("Error updating profile");
    }
  };

  const handleRoleSwitch = async () => {
    const targetRole = user?.role === 'patron' ? 'service_partner' : 'patron';
    
    try {
      const payload = { role: targetRole };
      // For development/testing purposes, auto-verify if switching to worker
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

  const handleSubmitVerification = async () => {
    try {
      await api.post('/users/me/submit-verification');
      dispatch(fetchProfile());
      alert("Your profile has been submitted for verification successfully!");
    } catch (err) {
      console.error('Failed to submit verification:', err);
      alert(err.response?.data?.error?.message || "Error submitting profile for verification");
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/login');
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

  const handleIdProofChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('idProof', file);

    try {
      await api.post('/users/me/id-proof', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      dispatch(fetchProfile());
      alert('ID Proof uploaded successfully! It will be reviewed by our stewards.');
    } catch (err) {
      console.error('Failed to upload ID proof:', err);
      alert('Failed to upload document. Please make sure it is a valid image or PDF.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1.5rem', textAlign: 'left', maxWidth: '640px' }} className="animate-fade-in">
      <div>
        <h3 style={{ fontSize: '1.35rem', color: '#0F172A', fontWeight: '800', fontFamily: 'var(--font-display)', margin: 0 }}>
          Worker Profile Complete
        </h3>
        <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Provide details below to reach 100% completion.</span>
      </div>

      {/* Verification Status Banner */}
      {(() => {
        const status = user?.verificationStatus || 'pending';
        if (status === 'approved') {
          return (
            <div style={{
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              borderRadius: '16px',
              padding: '1rem 1.25rem',
              color: '#065F46',
              fontSize: '0.825rem',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{ fontSize: '1.25rem' }}>✅</span>
              <div>
                <strong style={{ display: 'block', fontSize: '0.9rem', color: '#047857', marginBottom: '2px' }}>Worker Verification Status: Approved</strong>
                Your worker account is fully verified. You can now accept client bookings and start working.
              </div>
            </div>
          );
        } else if (status === 'pending' && user?.idProofUrl) {
          return (
            <div style={{
              background: '#FFFBEB',
              border: '1px solid #FDE68A',
              borderRadius: '16px',
              padding: '1rem 1.25rem',
              color: '#92400E',
              fontSize: '0.825rem',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{ fontSize: '1.25rem' }}>⏳</span>
              <div>
                <strong style={{ display: 'block', fontSize: '0.9rem', color: '#D97706', marginBottom: '2px' }}>Worker Verification Status: Under Review</strong>
                Your profile has been submitted and is currently under review by system stewards.
              </div>
            </div>
          );
        } else if (status === 'rejected') {
          return (
            <div style={{
              background: '#FEF2F2',
              border: '1px solid #FCA5A5',
              borderRadius: '16px',
              padding: '1rem 1.25rem',
              color: '#991B1B',
              fontSize: '0.825rem',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{ fontSize: '1.25rem' }}>❌</span>
              <div>
                <strong style={{ display: 'block', fontSize: '0.9rem', color: '#B91C1C', marginBottom: '2px' }}>Worker Verification Status: Rejected</strong>
                Your profile verification request was rejected. 
                {user?.rejectionReason && (
                  <p style={{ margin: '4px 0 0 0', fontWeight: '800', background: '#FEE2E2', padding: '6px 10px', borderRadius: '8px', display: 'inline-block' }}>
                    Reason: {user.rejectionReason}
                  </p>
                )}
                <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem' }}>Please review your profile details or upload a valid ID proof and submit again.</p>
              </div>
            </div>
          );
        } else {
          return (
            <div style={{
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: '16px',
              padding: '1rem 1.25rem',
              color: '#1E40AF',
              fontSize: '0.825rem',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{ fontSize: '1.25rem' }}>ℹ️</span>
              <div>
                <strong style={{ display: 'block', fontSize: '0.9rem', color: '#2563EB', marginBottom: '2px' }}>Verification Status: Action Required</strong>
                Please fill in all profile fields and upload your Government ID proof to submit your profile for verification.
              </div>
            </div>
          );
        }
      })()}

      <div style={{ background: completionPct === 100 ? '#ECFDF5' : '#FFF7ED', border: '1px solid', borderColor: completionPct === 100 ? '#A7F3D0' : '#FFD8A8', borderRadius: '16px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: '800', color: completionPct === 100 ? '#059669' : '#EA580C' }}>
            {completionPct === 100 ? '🎉 Profile 100% Complete' : 'Profile Completion Status'}
          </span>
          <span style={{ fontSize: '0.85rem', fontWeight: '800', color: completionPct === 100 ? '#10B981' : '#FF6B00' }}>{completionPct}%</span>
        </div>
        <div style={{ width: '100%', height: '8px', background: completionPct === 100 ? '#D1FAE5' : '#FFD8A8', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ width: `${completionPct}%`, height: '100%', background: completionPct === 100 ? '#10B981' : '#FF6B00', borderRadius: '4px', transition: 'width 0.5s ease-in-out' }} />
        </div>
        
        {/* Submit Verification Button */}
        {completionPct === 100 && user?.verificationStatus !== 'approved' && user?.verificationStatus !== 'pending' && (
          <button
            onClick={handleSubmitVerification}
            style={{
              marginTop: '0.5rem',
              background: '#059669',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              padding: '0.65rem 1.25rem',
              fontWeight: '800',
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: '0 4px 10px rgba(5,150,105,0.2)',
              alignSelf: 'flex-start'
            }}
          >
            🚀 Submit Profile for Verification
          </button>
        )}
      </div>

      {/* Profile summary */}
      <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.5rem', display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
        
        <div 
          style={{ position: 'relative', cursor: 'pointer' }}
          onClick={() => document.getElementById('worker-avatar-input').click()}
        >
          <div style={{
            position: 'absolute',
            top: '-2px', left: '-2px', right: '-2px', bottom: '-2px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #FF6B00 0%, #FF8F3D 100%)',
            zIndex: 1
          }} />
          <img 
            src={user?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"} 
            alt="Vijay Verma" 
            style={{ 
              width: '64px', 
              height: '64px', 
              borderRadius: '50%', 
              objectFit: 'cover', 
              border: '2px solid #ffffff',
              position: 'relative',
              zIndex: 2 
            }} 
          />
          {/* Edit photo overlay badge */}
          <div style={{
            position: 'absolute',
            bottom: '0px',
            right: '0px',
            background: '#FF6B00',
            borderRadius: '50%',
            width: '22px',
            height: '22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid #ffffff',
            color: '#ffffff',
            zIndex: 3,
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
          }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </div>
        </div>

        {/* Hidden File Input */}
        <input 
          type="file"
          id="worker-avatar-input"
          accept="image/*"
          onChange={handleAvatarChange}
          style={{ display: 'none' }}
        />

        <div>
          <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '850', color: '#0F172A', fontFamily: 'var(--font-display)' }}>
            {user?.firstName || 'Vijay'} {user?.lastName || ''}
          </h4>
          <span style={{ fontSize: '0.8rem', color: '#64748B', display: 'block', marginTop: '2px', fontWeight: '600' }}>
            ★ {avgRating || '—'} ({completedCount !== null ? `${completedCount} Job${completedCount !== 1 ? 's' : ''} Completed` : 'Loading...'})
          </span>
          <span style={{ fontSize: '0.8rem', color: '#64748B', display: 'block', marginTop: '2px' }}>{user?.email || 'partner@moseva.dev'}</span>
        </div>
      </div>

      {/* Configuration Panels */}
      <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Profile Completion Form Fields */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '1.5rem' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0F172A', display: 'block', marginBottom: '0.35rem' }}>About Me</label>
            <textarea 
              name="aboutMe"
              value={formData.aboutMe}
              onChange={handleInputChange}
              rows="3"
              placeholder="Write a short bio about yourself..."
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.85rem', resize: 'vertical' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0F172A', display: 'block', marginBottom: '0.35rem' }}>Profession</label>
            <input 
              type="text" 
              name="profession"
              value={formData.profession}
              onChange={handleInputChange}
              placeholder="E.g. Professional Cleaner, Chef"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.85rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0F172A', display: 'block', marginBottom: '0.35rem' }}>Experience</label>
            <input 
              type="text" 
              name="experience"
              value={formData.experience}
              onChange={handleInputChange}
              placeholder="E.g. 5 Years"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.85rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0F172A', display: 'block', marginBottom: '0.35rem' }}>Skills</label>
            <input 
              type="text" 
              name="skills"
              value={formData.skills}
              onChange={handleInputChange}
              placeholder="E.g. Deep Cleaning, Organizing"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.85rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0F172A', display: 'block', marginBottom: '0.35rem' }}>Languages Known</label>
            <input 
              type="text" 
              name="languagesKnown"
              value={formData.languagesKnown}
              onChange={handleInputChange}
              placeholder="E.g. English, Hindi"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.85rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0F172A', display: 'block', marginBottom: '0.35rem' }}>Service Charges</label>
            <input 
              type="text" 
              name="serviceCharges"
              value={formData.serviceCharges}
              onChange={handleInputChange}
              placeholder="E.g. ₹500/hr or Fixed"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.85rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0F172A', display: 'block', marginBottom: '0.35rem' }}>Service Area (Zones)</label>
            <input 
              type="text" 
              name="serviceArea"
              value={formData.serviceArea}
              onChange={handleInputChange}
              placeholder="E.g. Sector 15, Sector 62"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.85rem' }}
            />
          </div>

          <div style={{ gridColumn: '1 / -1', marginTop: '0.5rem', borderTop: '1px dashed #E2E8F0', paddingTop: '1.25rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0F172A', display: 'block', marginBottom: '0.35rem' }}>
              Government ID Proof Upload
            </label>
            <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', marginBottom: '0.75rem' }}>
              Required for background verification. Accepted formats: JPG, PNG, PDF. Max size 5MB.
            </span>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <input 
                type="file" 
                id="worker-idproof-input"
                accept=".jpg,.jpeg,.png,.pdf"
                style={{ display: 'none' }}
                onChange={handleIdProofChange}
              />
              <button 
                type="button"
                onClick={() => document.getElementById('worker-idproof-input').click()}
                style={{ padding: '0.5rem 1.25rem', background: '#F1F5F9', color: '#0F172A', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
              >
                Choose File
              </button>
              
              {user?.idProofUrl ? (
                <a href={user.idProofUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span>✓</span> Document Uploaded
                </a>
              ) : (
                <span style={{ fontSize: '0.75rem', color: '#EF4444', fontWeight: '600' }}>No document uploaded</span>
              )}
            </div>
          </div>
        </div>

        {/* Workspace Swapper */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem' }}>
          <div>
            <strong style={{ fontSize: '0.9rem', color: '#0F172A', display: 'block' }}>Switch Workspace Space</strong>
            <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Transition from Worker to Customer view dashboard</span>
          </div>
          <button 
            type="button"
            onClick={handleRoleSwitch}
            style={{ padding: '6px 14px', borderRadius: '10px', border: 'none', background: '#FF6B00', color: '#fff', fontSize: '0.75rem', fontWeight: '800', cursor: 'pointer' }}
          >
            Switch to Customer 👤
          </button>
        </div>

        {/* Save and Logout */}
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
          <button 
            type="button"
            style={{ padding: '0.75rem 1.5rem', borderRadius: '12px', border: 'none', background: '#FF6B00', color: '#fff', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
            onClick={handleSaveSettings}
          >
            Save Profile Settings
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
