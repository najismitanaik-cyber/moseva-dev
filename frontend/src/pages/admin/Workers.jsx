import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function AdminWorkers() {
  const [jobs, setJobs] = useState([]);
  const [jobSearch, setJobSearch] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (jobSearch) params.search = jobSearch;
      if (jobStatusFilter) params.status = jobStatusFilter;
      const res = await api.get('/admin/jobs', { params });
      setJobs(res.data.data.jobs || []);
    } catch (err) {
      console.error('Error fetching jobs', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs();
  }, [jobStatusFilter]);

  const handleJobStatusChange = async (jobId, newStatus) => {
    if (newStatus === 'rejected') {
      const reason = prompt('Please enter the reason for rejecting this gig posting:');
      if (!reason) return;
      try {
        await api.put(`/admin/jobs/${jobId}/status`, { status: 'rejected', rejectionReason: reason });
        await fetchJobs();
      } catch (err) {
        alert(err.response?.data?.error?.message || 'Failed to reject job');
      }
    } else {
      try {
        await api.put(`/admin/jobs/${jobId}/status`, { status: newStatus });
        await fetchJobs();
      } catch (err) {
        alert(err.response?.data?.error?.message || 'Failed to update job status');
      }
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
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.45rem', color: '#0F172A' }}>Service Gig Moderation</h2>
          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Verify gig compliance and prevent illegal activity</span>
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
              width: '200px'
            }}
            placeholder="Search gigs title..."
            value={jobSearch}
            onChange={(e) => setJobSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchJobs()}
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
            value={jobStatusFilter}
            onChange={(e) => setJobStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="pending">Pending Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button 
            style={{ padding: '0.5rem 1.25rem', fontSize: '0.8rem', background: '#7C3AED', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }} 
            onClick={fetchJobs}
          >
            Search
          </button>
        </div>
      </div>

      {loading ? (
        <span style={{ color: '#64748B' }}>Loading gig list...</span>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #E9D5FF', color: '#64748B' }}>
                <th style={{ padding: '1rem 0.5rem' }}>Title & Client</th>
                <th style={{ padding: '1rem 0.5rem' }}>Category</th>
                <th style={{ padding: '1rem 0.5rem' }}>Price Cap</th>
                <th style={{ padding: '1rem 0.5rem' }}>Workflow State</th>
                <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Moderation Commands</th>
              </tr>
            </thead>
            <tbody>
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '2rem 0.5rem', textAlign: 'center', color: '#64748B' }}>No jobs found matching query.</td>
                </tr>
              ) : (
                jobs.map(j => (
                  <tr key={j.jobId} style={{ borderBottom: '1px solid #F3E8FF' }}>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <div style={{ fontWeight: 'bold', color: '#0F172A' }}>{j.title}</div>
                      <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Client: @{j.patron?.username} ({j.patron?.email})</span>
                      {j.rejectionReason && (
                        <div style={{ fontSize: '0.75rem', color: '#EF4444', marginTop: '0.25rem', background: 'rgba(239,68,68,0.05)', padding: '0.25rem 0.5rem', borderRadius: '4px', border: '1px solid rgba(239,68,68,0.1)' }}>
                          <strong>Rejection Note:</strong> {j.rejectionReason}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span style={{ background: 'rgba(124, 58, 237, 0.08)', color: '#7C3AED', padding: '2px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 'bold' }}>
                        {j.category?.name}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0.5rem', fontWeight: 'bold', color: '#10B981' }}>₹{parseFloat(j.budgetMax || 0).toLocaleString()}</td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '2px 8px',
                        borderRadius: '20px',
                        fontSize: '0.65rem',
                        fontWeight: '700',
                        background: j.status === 'approved' ? 'rgba(16, 185, 129, 0.1)' : j.status === 'pending' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: j.status === 'approved' ? '#10B981' : j.status === 'pending' ? '#F59E0B' : '#EF4444'
                      }}>
                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: j.status === 'approved' ? '#10B981' : j.status === 'pending' ? '#F59E0B' : '#EF4444' }} />
                        {j.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        {j.status !== 'approved' && j.status !== 'cancelled' && (
                          <button 
                            style={{ padding: '0.35rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', background: '#10B981', color: '#fff', border: 'none', fontWeight: 'bold', cursor: 'pointer', transition: 'background 0.2s' }}
                            onClick={() => handleJobStatusChange(j.jobId, 'approved')}
                          >
                            ✓ Approve
                          </button>
                        )}
                        {j.status !== 'rejected' && j.status !== 'cancelled' && (
                          <button 
                            style={{ padding: '0.35rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: 'none', fontWeight: 'bold', cursor: 'pointer', transition: 'background 0.2s' }}
                            onClick={() => handleJobStatusChange(j.jobId, 'rejected')}
                          >
                            ✕ Reject
                          </button>
                        )}
                        {j.status !== 'cancelled' && (
                          <button 
                            style={{ padding: '0.35rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', background: 'rgba(124, 58, 237, 0.08)', color: '#7C3AED', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
                            onClick={() => handleJobStatusChange(j.jobId, 'cancelled')}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
