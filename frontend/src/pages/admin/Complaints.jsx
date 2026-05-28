import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [dpdpRequests, setDpdpRequests] = useState([]);
  const [activeSubTab, setActiveSubTab] = useState('grievances'); // grievances, dpdp
  const [loading, setLoading] = useState(true);
  const [updatingNotes, setUpdatingNotes] = useState({ id: null, type: '', notes: '', status: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [compRes, dpdpRes] = await Promise.all([
        api.get('/admin/feedback'),
        api.get('/admin/dpdp')
      ]);
      setComplaints(compRes.data.data || []);
      setDpdpRequests(dpdpRes.data.data || []);
    } catch (err) {
      console.error('Error fetching complaints/DPDP', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateComplaint = async (e) => {
    e.preventDefault();
    const { id, status, notes } = updatingNotes;
    try {
      await api.put(`/admin/feedback/${id}`, { status, adminNotes: notes });
      setUpdatingNotes({ id: null, type: '', notes: '', status: '' });
      await loadData();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to update grievance status');
    }
  };

  const handleUpdateDpdp = async (e) => {
    e.preventDefault();
    const { id, status, notes } = updatingNotes;
    try {
      await api.put(`/admin/dpdp/${id}`, { status, adminNotes: notes });
      setUpdatingNotes({ id: null, type: '', notes: '', status: '' });
      await loadData();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to update DPDP request status');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'left' }} className="animate-fade-in">
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', color: '#0F172A', fontWeight: '800', fontFamily: 'var(--font-display)', margin: 0 }}>
            Grievances & Compliance (DPDP)
          </h2>
          <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Resolve patron disputes or audit legally-mandated erasure tickets under Section 12.</span>
        </div>

        {/* Filters tab switcher */}
        <div style={{ display: 'flex', gap: '0.25rem', background: '#E9D5FF', padding: '4px', borderRadius: '10px' }}>
          {[
            { id: 'grievances', label: 'Grievance Tickets' },
            { id: 'dpdp', label: 'DPDP Erasures' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: 'none',
                background: activeSubTab === tab.id ? '#7C3AED' : 'transparent',
                color: activeSubTab === tab.id ? '#fff' : '#64748B',
                fontSize: '0.75rem',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <span style={{ color: '#64748B' }}>Loading compliance records...</span>
      ) : activeSubTab === 'grievances' ? (
        
        /* Grievances List */
        <div style={{
          background: '#ffffff',
          borderRadius: '24px',
          padding: '2rem',
          border: '1px solid #E9D5FF',
          boxShadow: 'var(--shadow-premium)'
        }}>
          <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.25rem', color: '#0F172A' }}>Grievance Redressal Registry</h3>
          
          {complaints.length === 0 ? (
            <p style={{ color: '#64748B' }}>No customer complaints or suggestions filed in logs.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {complaints.map(c => (
                <div key={c.feedbackId} style={{
                  background: 'rgba(124, 58, 237, 0.03)',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  border: '1px solid #E9D5FF'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E9D5FF', paddingBottom: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <h4 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0F172A', margin: 0 }}>
                        {c.title}
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '20px',
                          fontSize: '0.6rem',
                          fontWeight: '800',
                          background: c.type === 'complaint' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                          color: c.type === 'complaint' ? '#EF4444' : '#10B981'
                        }}>
                          {c.type}
                        </span>
                      </h4>
                      <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Filer: @{c.user?.username} ({c.user?.email})</span>
                    </div>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '20px',
                      fontSize: '0.65rem',
                      fontWeight: '700',
                      background: c.status === 'resolved' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                      color: c.status === 'resolved' ? '#10B981' : '#F59E0B'
                    }}>
                      {c.status}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.9rem', color: '#334155', marginBottom: '1rem', whiteSpace: 'pre-wrap' }}>{c.description}</p>
                  
                  {c.adminNotes && (
                    <div style={{ background: '#F9F8FF', border: '1px solid #E9D5FF', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.8rem', color: '#475569' }}>
                      <strong>Staff Notes:</strong> {c.adminNotes}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button 
                      style={{ padding: '0.35rem 0.85rem', borderRadius: '8px', fontSize: '0.75rem', border: '1px solid #E9D5FF', background: '#F5F3FF', color: '#7C3AED', fontWeight: 'bold', cursor: 'pointer' }}
                      onClick={() => setUpdatingNotes({ id: c.feedbackId, type: 'complaint', notes: c.adminNotes || '', status: c.status })}
                    >
                      🛠️ Manage Grievance
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      ) : (
        
        /* DPDP Registry */
        <div style={{
          background: '#ffffff',
          borderRadius: '24px',
          padding: '2rem',
          border: '1px solid #E9D5FF',
          boxShadow: 'var(--shadow-premium)'
        }}>
          <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.25rem', color: '#0F172A' }}>🛡️ Compliance Cell (DPDP Registry)</h3>
          
          {dpdpRequests.length === 0 ? (
            <p style={{ color: '#64748B' }}>No personal data erasure claims filed under Section 12.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {dpdpRequests.map(r => (
                <div key={r.requestId} style={{
                  background: 'rgba(124, 58, 237, 0.03)',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  border: '1px solid #E9D5FF'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E9D5FF', paddingBottom: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <h4 style={{ fontSize: '1.1rem', color: '#0F172A', margin: 0 }}>
                        Data Removal Claim Ticket #DPDP-{r.requestId.substring(0, 4).toUpperCase()}
                      </h4>
                      <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Claimant: @{r.user?.username} ({r.user?.email})</span>
                    </div>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '20px',
                      fontSize: '0.65rem',
                      fontWeight: '700',
                      background: r.status === 'completed' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                      color: r.status === 'completed' ? '#10B981' : '#F59E0B'
                    }}>
                      {r.status}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.9rem', color: '#334155', marginBottom: '1rem' }}>
                    <strong>Legal Reason for Claim:</strong><br />
                    <span style={{ display: 'block', padding: '0.5rem', background: '#F9F8FF', border: '1px solid #E9D5FF', borderRadius: '6px', marginTop: '0.25rem', color: '#64748B' }}>{r.reason || 'None provided.'}</span>
                  </p>
                  
                  {r.completedAt && (
                    <p style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: '0.5rem' }}>
                      ✓ Erasure Process Completed At: {new Date(r.completedAt).toLocaleString()}
                    </p>
                  )}

                  {r.adminNotes && (
                    <div style={{ background: '#F9F8FF', border: '1px solid #E9D5FF', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.8rem', color: '#475569' }}>
                      <strong>DPDP Audit Log Notes:</strong> {r.adminNotes}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                    {r.status !== 'completed' && (
                      <button 
                        style={{ padding: '0.35rem 0.85rem', borderRadius: '8px', fontSize: '0.75rem', background: '#EF4444', color: '#fff', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
                        onClick={() => setUpdatingNotes({ id: r.requestId, type: 'dpdp', notes: r.adminNotes || '', status: 'completed' })}
                      >
                        ✓ Erase & Deactivate User
                      </button>
                    )}
                    <button 
                      style={{ padding: '0.35rem 0.85rem', borderRadius: '8px', fontSize: '0.75rem', border: '1px solid #E9D5FF', background: '#F5F3FF', color: '#7C3AED', fontWeight: 'bold', cursor: 'pointer' }}
                      onClick={() => setUpdatingNotes({ id: r.requestId, type: 'dpdp', notes: r.adminNotes || '', status: r.status })}
                    >
                      Update Audit Notes
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Note Updating Modal Overlay */}
      {updatingNotes.id && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 10000 }}>
          <div className="glass-card animate-fade-in" style={{ maxWidth: '450px', width: '90%', padding: '2rem', background: '#ffffff', border: '1px solid #E9D5FF', borderRadius: '24px', boxShadow: 'var(--shadow-premium)' }}>
            <h2 style={{ marginBottom: '1.25rem', fontSize: '1.25rem', color: '#0F172A', margin: 0, fontWeight: '800' }}>
              {updatingNotes.type === 'dpdp' ? 'Update DPDP Compliance Log' : 'Manage Grievance Issue'}
            </h2>
            
            <form onSubmit={updatingNotes.type === 'dpdp' ? handleUpdateDpdp : handleUpdateComplaint} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.25rem' }}>
              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ color: '#475569', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.35rem' }}>Workflow Status</label>
                <select 
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    background: '#ffffff',
                    border: '1px solid #CBD5E1',
                    color: '#0F172A',
                    borderRadius: '8px',
                    outline: 'none',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                  value={updatingNotes.status}
                  onChange={(e) => setUpdatingNotes({ ...updatingNotes, status: e.target.value })}
                >
                  {updatingNotes.type === 'dpdp' ? (
                    <>
                      <option value="pending">Pending Audit</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                      <option value="completed">Completed (Deactivate User)</option>
                    </>
                  ) : (
                    <>
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="dismissed">Dismissed</option>
                    </>
                  )}
                </select>
              </div>

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ color: '#475569', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.35rem' }}>Staff Log Notes</label>
                <textarea 
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    background: '#ffffff',
                    border: '1px solid #CBD5E1',
                    color: '#0F172A',
                    borderRadius: '8px',
                    outline: 'none',
                    fontSize: '0.8rem',
                    resize: 'none'
                  }}
                  rows="4"
                  value={updatingNotes.notes}
                  onChange={(e) => setUpdatingNotes({ ...updatingNotes, notes: e.target.value })}
                  placeholder="Enter notes for this action..."
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  style={{ flex: 1, padding: '0.55rem', fontSize: '0.8rem', background: '#F1F5F9', border: '1px solid #E2E8F0', color: '#475569', borderRadius: '8px', cursor: 'pointer' }}
                  onClick={() => setUpdatingNotes({ id: null, type: '', notes: '', status: '' })}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 1, padding: '0.55rem', fontSize: '0.8rem', background: '#7C3AED', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
