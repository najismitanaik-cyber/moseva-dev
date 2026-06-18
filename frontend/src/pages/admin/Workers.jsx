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
        workerList = workerList.filter(w => w.verificationStatus === 'pending' || (!w.isVerified && w.isActive));
      } else if (statusFilter === 'approved') {
        workerList = workerList.filter(w => w.verificationStatus === 'approved' || w.isVerified);
      } else if (statusFilter === 'rejected') {
        workerList = workerList.filter(w => w.verificationStatus === 'rejected');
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

  const handleApprove = async (userId) => {
    try {
      await api.patch(`/users/${userId}/verify`, { status: 'approved' });
      alert("Worker verification status successfully updated to Approved!");
      await fetchWorkers();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to approve worker');
    }
  };

  const handleReject = async (userId) => {
    const reason = prompt("Please enter a reason for rejecting this worker:");
    if (reason === null) return; // cancel clicked
    if (reason.trim() === '') {
      alert("Rejection reason is required.");
      return;
    }

    try {
      await api.patch(`/users/${userId}/verify`, { status: 'rejected', rejectionReason: reason });
      alert("Worker verification status successfully updated to Rejected!");
      await fetchWorkers();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to reject worker');
    }
  };

  const handleToggleActive = async (userId, currentActive) => {
    try {
      await api.put(`/admin/users/${userId}/toggle-active`);
      alert(`Worker active status successfully updated!`);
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
            🛡️ Worker Verification Registry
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
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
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
        <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #F1F5F9', overflow: 'hidden' }}>
          {workers.length === 0 ? (
            <div style={{ padding: '3rem 1rem', textAlign: 'center', color: '#64748B', background: '#F8FAFC', borderRadius: '16px' }}>
              No service partners found matching the filter query.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '950px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #E2E8F0', background: '#F8FAFC' }}>
                    <th style={{ padding: '1rem', color: '#475569', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase' }}>Worker Name</th>
                    <th style={{ padding: '1rem', color: '#475569', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase' }}>Email</th>
                    <th style={{ padding: '1rem', color: '#475569', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase' }}>Service Category</th>
                    <th style={{ padding: '1rem', color: '#475569', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase' }}>Experience</th>
                    <th style={{ padding: '1rem', color: '#475569', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase' }}>Document Preview</th>
                    <th style={{ padding: '1rem', color: '#475569', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase' }}>Submitted Date</th>
                    <th style={{ padding: '1rem', color: '#475569', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase' }}>Status</th>
                    <th style={{ padding: '1rem', color: '#475569', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase', textAlign: 'center' }} colSpan={2}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {workers.map(w => {
                    const status = w.verificationStatus || (w.isVerified ? 'approved' : 'pending');
                    return (
                      <tr 
                        key={w.userId} 
                        style={{ borderBottom: '1px solid #E2E8F0', transition: 'background 0.2s', background: !w.isActive ? '#FEF2F2' : 'transparent' }}
                        onMouseOver={(e) => { if (w.isActive) e.currentTarget.style.backgroundColor = '#FAF5FF'; }}
                        onMouseOut={(e) => { if (w.isActive) e.currentTarget.style.backgroundColor = 'transparent'; }}
                      >
                        <td style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img 
                            src={w.avatarUrl || 'https://images.unsplash.com/photo-1521791136368-1a8beb06a131?auto=format&fit=crop&w=60&q=80'} 
                            alt="avatar" 
                            style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #E2E8F0' }} 
                          />
                          <div>
                            <div style={{ fontWeight: '800', color: '#0F172A', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {w.firstName} {w.lastName}
                              {!w.isActive && (
                                <span style={{ fontSize: '0.65rem', background: '#EF4444', color: '#fff', padding: '1px 6px', borderRadius: '4px' }}>Suspended</span>
                              )}
                            </div>
                            <span style={{ fontSize: '0.7rem', color: '#64748B' }}>@{w.username}</span>
                          </div>
                        </td>
                        <td style={{ padding: '1rem', fontSize: '0.85rem', color: '#334155' }}>{w.email}</td>
                        <td style={{ padding: '1rem', fontSize: '0.85rem' }}>
                          <span style={{ background: '#F3E8FF', color: '#7C3AED', fontSize: '0.75rem', padding: '4px 8px', borderRadius: '8px', fontWeight: '700' }}>
                            {w.serviceCategory || 'Uncategorised'}
                          </span>
                        </td>
                        <td style={{ padding: '1rem', fontSize: '0.85rem', color: '#334155', fontWeight: '600' }}>{w.experience || 'N/A'}</td>
                        <td style={{ padding: '1rem', fontSize: '0.85rem' }}>
                          {w.idProofUrl ? (
                            <a 
                              href={w.idProofUrl} 
                              target="_blank" 
                              rel="noreferrer" 
                              style={{ color: '#7C3AED', fontWeight: '800', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
                            >
                              📄 Preview ID
                            </a>
                          ) : (
                            <span style={{ color: '#94A3B8', fontSize: '0.8rem' }}>No Document</span>
                          )}
                        </td>
                        <td style={{ padding: '1rem', fontSize: '0.85rem', color: '#475569' }}>
                          {new Date(w.updatedAt || w.createdAt).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '1rem', fontSize: '0.85rem' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '4px 10px',
                            borderRadius: '20px',
                            fontSize: '0.7rem',
                            fontWeight: '800',
                            background: status === 'approved' ? '#DEF7EC' : status === 'rejected' ? '#FDE8E8' : '#FEF3C7',
                            color: status === 'approved' ? '#03543F' : status === 'rejected' ? '#9B1C1C' : '#92400E'
                          }}>
                            {status === 'approved' ? '✓ Approved' : status === 'rejected' ? '✕ Rejected' : '⏳ Pending'}
                          </span>
                          {status === 'rejected' && w.rejectionReason && (
                            <span style={{ display: 'block', fontSize: '0.65rem', color: '#EF4444', marginTop: '2px', fontStyle: 'italic' }}>
                              Reason: {w.rejectionReason}
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          {status !== 'approved' ? (
                            <button 
                              style={{ 
                                padding: '0.4rem 0.75rem', 
                                background: '#10B981', 
                                color: '#ffffff', 
                                border: 'none', 
                                borderRadius: '6px', 
                                fontSize: '0.75rem', 
                                fontWeight: '700', 
                                cursor: 'pointer',
                                transition: 'opacity 0.2s'
                              }}
                              onClick={() => handleApprove(w.userId)}
                            >
                              Approve
                            </button>
                          ) : (
                            <span style={{ color: '#94A3B8', fontSize: '0.75rem', fontWeight: '600' }}>Approved</span>
                          )}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          {status !== 'rejected' ? (
                            <button 
                              style={{ 
                                padding: '0.4rem 0.75rem', 
                                background: '#EF4444', 
                                color: '#ffffff', 
                                border: 'none', 
                                borderRadius: '6px', 
                                fontSize: '0.75rem', 
                                fontWeight: '700', 
                                cursor: 'pointer',
                                transition: 'opacity 0.2s'
                              }}
                              onClick={() => handleReject(w.userId)}
                            >
                              Reject
                            </button>
                          ) : (
                            <span style={{ color: '#94A3B8', fontSize: '0.75rem', fontWeight: '600' }}>Rejected</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
