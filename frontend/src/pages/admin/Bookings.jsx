import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings');
      setBookings(res.data.data || []);
    } catch (err) {
      console.error('Error fetching bookings', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    const reason = prompt('Please enter the cancellation reason (min 5 characters):');
    if (reason === null) return;
    if (reason.trim().length < 5) {
      alert('Cancellation reason must be at least 5 characters.');
      return;
    }
    try {
      await api.put(`/bookings/${bookingId}/cancel`, { cancellationReason: reason });
      alert('Booking cancelled successfully!');
      await fetchBookings();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to cancel booking');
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
          <h2 style={{ margin: 0, fontSize: '1.45rem', color: '#0F172A' }}>📅 Market Agreement Registry</h2>
          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Audit active agreements, scheduling records, and service contracts</span>
        </div>
        <button 
          style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #E9D5FF', background: '#F5F3FF', color: '#7C3AED', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 'bold' }} 
          onClick={fetchBookings}
        >
          🔄 Refresh Agreements
        </button>
      </div>

      {loading ? (
        <span style={{ color: '#64748B' }}>Loading service agreements...</span>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #E9D5FF', color: '#64748B' }}>
                <th style={{ padding: '1rem 0.5rem' }}>Booking ID</th>
                <th style={{ padding: '1rem 0.5rem' }}>Customer Name</th>
                <th style={{ padding: '1rem 0.5rem' }}>Service Partner</th>
                <th style={{ padding: '1rem 0.5rem' }}>Flat Rate</th>
                <th style={{ padding: '1rem 0.5rem' }}>Status</th>
                <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '2rem 0.5rem', textAlign: 'center', color: '#64748B' }}>No service agreements found in registry.</td>
                </tr>
              ) : (
                bookings.map(b => (
                  <tr key={b.bookingId} style={{ borderBottom: '1px solid #F3E8FF' }}>
                    <td style={{ padding: '1rem 0.5rem', fontFamily: 'monospace', fontSize: '0.75rem', fontWeight: '700', color: '#7C3AED' }}>
                      #{b.bookingId.substring(0, 8).toUpperCase()}
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <div style={{ fontWeight: 'bold', color: '#0F172A' }}>{b.patron?.firstName} {b.patron?.lastName}</div>
                      <span style={{ fontSize: '0.75rem', color: '#64748B' }}>@{b.patron?.username}</span>
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      {b.servicePartner ? (
                        <>
                          <div style={{ fontWeight: 'bold', color: '#0F172A' }}>{b.servicePartner?.firstName} {b.servicePartner?.lastName}</div>
                          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>@{b.servicePartner?.username}</span>
                        </>
                      ) : (
                        <span style={{ color: '#64748B', fontSize: '0.8rem' }}>Unassigned</span>
                      )}
                    </td>
                    <td style={{ padding: '1rem 0.5rem', fontWeight: 'bold', color: '#10B981' }}>
                      ₹{parseFloat(b.proposedPrice || 0).toLocaleString()}
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '2px 8px',
                        borderRadius: '20px',
                        fontSize: '0.65rem',
                        fontWeight: '700',
                        background: b.status === 'completed' ? 'rgba(16, 185, 129, 0.1)' : b.status === 'accepted' ? 'rgba(124, 58, 237, 0.1)' : b.status === 'pending' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: b.status === 'completed' ? '#10B981' : b.status === 'accepted' ? '#7C3AED' : b.status === 'pending' ? '#F59E0B' : '#EF4444'
                      }}>
                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: b.status === 'completed' ? '#10B981' : b.status === 'accepted' ? '#7C3AED' : b.status === 'pending' ? '#F59E0B' : '#EF4444' }} />
                        {b.status}
                      </span>
                      {b.cancellationReason && (
                        <div style={{ fontSize: '0.75rem', color: '#EF4444', marginTop: '0.25rem' }}>
                          <strong>Reason:</strong> {b.cancellationReason}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                      {['pending', 'accepted'].includes(b.status) ? (
                        <button 
                          style={{ 
                            padding: '0.35rem 0.75rem', 
                            fontSize: '0.75rem', 
                            background: 'rgba(239,68,68,0.1)',
                            color: '#EF4444',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            transition: 'background 0.2s'
                          }}
                          onClick={() => handleCancelBooking(b.bookingId)}
                        >
                          ✕ Cancel Gig
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Archived</span>
                      )}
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
