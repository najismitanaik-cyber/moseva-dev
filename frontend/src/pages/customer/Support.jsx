import React, { useState } from 'react';
import api from '../../services/api';

export default function CustomerSupport() {
  const [complaintTitle, setComplaintTitle] = useState('');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaintSuccess, setComplaintSuccess] = useState(false);
  
  const [dpdpReason, setDpdpReason] = useState('');
  const [dpdpSuccess, setDpdpSuccess] = useState(false);

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    if (!complaintTitle || !complaintDesc) return;
    try {
      await api.post('/feedback', {
        type: 'complaint',
        title: complaintTitle,
        description: complaintDesc
      });
      setComplaintTitle('');
      setComplaintDesc('');
      setComplaintSuccess(true);
      setTimeout(() => setComplaintSuccess(false), 5000);
    } catch (err) {
      console.error('Failed to submit complaint', err);
      alert("Failed to register grievance. Please try again.");
    }
  };

  const handleDpdpSubmit = async (e) => {
    e.preventDefault();
    if (!dpdpReason) return;
    try {
      await api.post('/dpdp/request-removal', {
        reason: dpdpReason
      });
      setDpdpReason('');
      setDpdpSuccess(true);
      setTimeout(() => setDpdpSuccess(false), 5000);
    } catch (err) {
      console.error('Failed to submit DPDP request', err);
      alert("Failed to submit erasure request. Please try again.");
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1.5rem', textAlign: 'left' }} className="animate-fade-in">
      <div>
        <h3 style={{ fontSize: '1.35rem', color: '#0F172A', fontWeight: '800', fontFamily: 'var(--font-display)', margin: 0 }}>
          Help & Support Center
        </h3>
        <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Resolve booking disputes or claim digital erasure rights.</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '2rem' }} className="customer-support-grid">
        
        {/* DPDP Erasure Request Card */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h3 style={{ fontSize: '1.15rem', color: '#B91C1C', margin: 0, fontWeight: '800' }}>🛡️ DPDP Act Data Erasure</h3>
          <p style={{ fontSize: '0.8rem', color: '#475569', margin: 0, lineHeight: '1.5' }}>
            Under Section 12 of the Digital Personal Data Protection (DPDP) Act, you have the right to request deletion of your account and personal history records.
          </p>

          {dpdpSuccess ? (
            <div style={{ background: '#DEF7EC', color: '#03543F', padding: '0.75rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: '600', marginTop: '1rem' }}>
              ✓ Account erasure request registered under ticket #DPDP-9483.
            </div>
          ) : (
            <form onSubmit={handleDpdpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <textarea 
                placeholder="Reason for profile deletion / data erasure request under DPDP Act..." 
                style={{ width: '100%', padding: '0.75rem', fontSize: '0.85rem', borderRadius: '10px', border: '1px solid #CBD5E1', minHeight: '100px', outline: 'none', resize: 'none' }}
                value={dpdpReason}
                onChange={(e) => setDpdpReason(e.target.value)}
                required
              />
              <button type="submit" style={{ width: '100%', padding: '0.75rem', background: '#EF4444', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', transition: 'background 0.2s' }}>
                Submit Erasure Request
              </button>
            </form>
          )}
        </div>

        {/* Grievance Complaint Ticket Card */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h3 style={{ fontSize: '1.15rem', color: '#0F172A', margin: 0, fontWeight: '800' }}>Grievance Redressal Ticket</h3>
          <p style={{ fontSize: '0.8rem', color: '#475569', margin: 0, lineHeight: '1.5' }}>
            Register formal service complaints, overcharging disputes, or damages for instant administrative resolution.
          </p>

          {complaintSuccess ? (
            <div style={{ background: '#DEF7EC', color: '#03543F', padding: '0.75rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: '600', marginTop: '1rem' }}>
              ✓ Grievance registered successfully! Admin team is reviewing transaction socket logs.
            </div>
          ) : (
            <form onSubmit={handleComplaintSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '1rem' }}>
              <input 
                type="text" 
                placeholder="Complaint Subject (e.g. Overcharging AC Service)"
                value={complaintTitle}
                onChange={(e) => setComplaintTitle(e.target.value)}
                style={{ width: '100%', padding: '0.75rem', fontSize: '0.85rem', borderRadius: '10px', border: '1px solid #CBD5E1', outline: 'none' }}
                required
              />
              <textarea 
                placeholder="Provide descriptive details of transactions, dates & service partners involved..." 
                value={complaintDesc}
                onChange={(e) => setComplaintDesc(e.target.value)}
                style={{ width: '100%', padding: '0.75rem', fontSize: '0.85rem', borderRadius: '10px', border: '1px solid #CBD5E1', minHeight: '100px', outline: 'none', resize: 'none' }}
                required
              />
              <button type="submit" style={{ width: '100%', padding: '0.75rem', background: '#2563EB', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', transition: 'background 0.2s' }}>
                Register Grievance
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
