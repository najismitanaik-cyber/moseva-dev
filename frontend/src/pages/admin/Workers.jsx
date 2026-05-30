import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function AdminWorkers() {
  const [workers, setWorkers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchWorkers = async () => {
    setLoading(true);
    try {
      const params = { role: 'service_partner' };
      if (search) params.search = search;
      const res = await api.get('/admin/users', { params });
      let workerList = res.data.data.users || [];
      
      // Filter locally for status if selected
      if (statusFilter === 'pending') {
        workerList = workerList.filter(w => !w.isVerified && w.isActive);
      } else if (statusFilter === 'verified') {
        workerList = workerList.filter(w => w.isVerified && w.isActive);
      } else if (statusFilter === 'suspended') {
        workerList = workerList.filter(w => !w.isActive);
      }
      
      setWorkers(workerList);
    } catch (err) {
      console.error('Error fetching workers', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchWorkers();
  }, [statusFilter]);

  const handleToggleVerify = async (userId, currentVerified) => {
    try {
      await api.put(`/admin/users/${userId}/toggle-verify`);
      alert(`Worker verification status successfully updated!`);
      await fetchWorkers();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to toggle verification');
    }
  };

  const handleToggleActive = async (userId, currentActive) => {
    try {
      await api.put(`/admin/users/${userId}/toggle-active`);
      alert(`Worker status successfully updated!`);
      await fetchWorkers();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to toggle active status');
    }
  };

  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '24px',
      padding: '2rem',
      border: '1px solid #E9D5FF',
      boxShadow: 'var(--shadow-premium)',
      textAlign: 'left'
    }} className="animate-fade-in">
      
      {/* Header section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.45rem', color: '#0F172A', fontFamily: 'var(--font-display)', fontWeight: 800 }}>
            💼 Worker Onboarding approvals
          </h2>
          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Audit registered service partners, review ID proofs, and manage work authorization</span>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            style={{
              padding: '0.5rem 0.85rem',
              borderRadius: '8px',
              background: '#ffffff',
              border: '1px solid #CBD5E1',
              color: '#0F172A',
              fontSize: '0.8rem',
              outline: 'none',
              width: '220px'
            }}
            placeholder="Search workers by name/email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchWorkers()}
          />
          <select 
            style={{
              padding: '0.5rem 0.85rem',
              borderRadius: '8px',
              background: '#ffffff',
              border: '1px solid #CBD5E1',
              color: '#475569',
              fontSize: '0.8rem',
              outline: 'none',
              cursor: 'pointer',
              fontWeight: '600'
            }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Workers</option>
            <option value="pending">Pending Approval</option>
            <option value="verified">Verified / Approved</option>
            <option value="suspended">Suspended / Inactive</option>
          </select>
          <button 
            style={{ padding: '0.5rem 1.25rem', fontSize: '0.8rem', background: '#7C3AED', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }} 
            onClick={fetchWorkers}
          >
            Search
          </button>
        </div>
      </div>

      {loading ? (
        <span style={{ color: '#64748B' }}>Loading worker registry...</span>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {workers.length === 0 ? (
            <div style={{ padding: '3rem 1rem', textAlign: 'center', color: '#64748B', background: '#F8FAFC', borderRadius: '16px' }}>
              No service partners found matching the filter query.
            </div>
          ) : (
            workers.map(w => (
              <div 
                key={w.userId} 
                className="glass-card" 
                style={{
                  padding: '1.75rem',
                  borderRadius: '20px',
                  border: '1px solid #E9D5FF',
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr auto',
                  gap: '1.5rem',
                  alignItems: 'center',
                  background: !w.isActive ? '#FEF2F2' : !w.isVerified ? '#FFFBEB' : '#FFFFFF'
                }}
              >
                {/* Photo & Category indicator */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <img 
                    src={w.avatarUrl || 'https://images.unsplash.com/photo-1521791136368-1a8beb06a131?auto=format&fit=crop&w=100&q=80'} 
                    alt="avatar" 
                    style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #E2E8F0' }} 
                  />
                  <span style={{ background: '#7C3AED', color: '#ffffff', fontSize: '0.65rem', padding: '2px 8px', borderRadius: '10px', fontWeight: '800', textAlign: 'center', maxWidth: '100px' }}>
                    {w.serviceCategory || 'Uncategorised'}
                  </span>
                </div>

                {/* Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, color: '#0F172A' }}>
                      {w.firstName} {w.lastName}
                    </h3>
                    <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '500' }}>
                      @{w.username}
                    </span>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      padding: '2px 8px',
                      borderRadius: '20px',
                      fontSize: '0.65rem',
                      fontWeight: '700',
                      background: !w.isActive ? 'rgba(239, 68, 68, 0.1)' : w.isVerified ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                      color: !w.isActive ? '#EF4444' : w.isVerified ? '#10B981' : '#F59E0B'
                    }}>
                      {!w.isActive ? '⚠️ Suspended' : w.isVerified ? '✓ Approved' : '⏳ Pending Review'}
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.8rem', color: '#475569', marginTop: '0.25rem' }}>
                    <div>📧 <strong>Email:</strong> {w.email}</div>
                    <div>📞 <strong>Phone:</strong> {w.phone || 'N/A'}</div>
                    <div>🛠️ <strong>Skills:</strong> {w.skills || 'Not declared'}</div>
                    <div>⏳ <strong>Experience:</strong> {w.experience || 'Not declared'}</div>
                  </div>

                  <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.25rem' }}>
                    📍 <strong>Operational Address:</strong> {w.address || 'Not declared'}
                  </div>

                  {w.idProofUrl && (
                    <div style={{ marginTop: '0.5rem' }}>
                      <a 
                        href={w.idProofUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        style={{ fontSize: '0.75rem', fontWeight: '700', color: '#7C3AED', background: '#F5F3FF', padding: '4px 8px', borderRadius: '6px', border: '1px solid #E9D5FF' }}
                      >
                        📄 View Government ID Proof
                      </a>
                    </div>
                  )}
                </div>

                {/* Audit Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'center' }}>
                  {!w.isVerified ? (
                    <button 
                      style={{ padding: '0.5rem 1rem', background: '#10B981', color: '#ffffff', border: 'none', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 10px rgba(16,185,129,0.2)' }}
                      onClick={() => handleToggleVerify(w.userId, w.isVerified)}
                    >
                      ✓ Approve Partner
                    </button>
                  ) : (
                    <button 
                      style={{ padding: '0.5rem 1rem', background: 'rgba(245, 158, 11, 0.1)', color: '#EA580C', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
                      onClick={() => handleToggleVerify(w.userId, w.isVerified)}
                    >
                      ✕ Revoke Approval
                    </button>
                  )}

                  {w.isActive ? (
                    <button 
                      style={{ padding: '0.5rem 1rem', background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: 'none', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
                      onClick={() => handleToggleActive(w.userId, w.isActive)}
                    >
                      ⚠️ Suspend Worker
                    </button>
                  ) : (
                    <button 
                      style={{ padding: '0.5rem 1rem', background: '#7C3AED', color: '#ffffff', border: 'none', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
                      onClick={() => handleToggleActive(w.userId, w.isActive)}
                    >
                      ✓ Lift Suspension
                    </button>
                  )}
                </div>

              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
}
