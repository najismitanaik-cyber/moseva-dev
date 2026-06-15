import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchBookings, acceptBooking } from '../../store/slices/bookingSlice';
import { createConversation, selectConversation } from '../../store/slices/chatSlice';
import { submitRating } from '../../store/slices/ratingSlice';

export default function CustomerBookings() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { bookings, loading: bookingsLoading } = useSelector((state) => state.bookings);
  const { user } = useSelector((state) => state.auth);

  // States
  const [filter, setFilter] = useState('all'); // all, pending, accepted, completed
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedBookingForReview, setSelectedBookingForReview] = useState(null);
  const [ratingVal, setRatingVal] = useState(5);
  const [reviewText, setReviewText] = useState('');

  useEffect(() => {
    dispatch(fetchBookings());
  }, [dispatch]);

  const handleChat = async (booking) => {
    const recipientId = user?.role === 'patron' ? booking.servicePartnerId : booking.patronId;
    if (!recipientId) return;
    try {
      const resultAction = await dispatch(createConversation({ 
        participant2Id: recipientId, 
        bookingId: booking.bookingId 
      }));
      if (createConversation.fulfilled.match(resultAction)) {
        const conversation = resultAction.payload;
        dispatch(selectConversation(conversation.conversationId));
        navigate('/chat');
      }
    } catch (err) {
      console.error('Failed to start chat', err);
    }
  };

  const handleAcceptProposal = (bookingId) => {
    dispatch(acceptBooking(bookingId)).then(() => {
      dispatch(fetchBookings());
      alert("Booking accepted! Track progress locally.");
    });
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!selectedBookingForReview) return;
    
    dispatch(submitRating({
      bookingId: selectedBookingForReview.bookingId,
      patronRating: ratingVal,
      patronComment: reviewText
    }))
      .unwrap()
      .then(() => {
        dispatch(fetchBookings());
        alert(`Thank you for your rating of ${ratingVal} stars! Review submitted successfully.`);
        setShowReviewModal(false);
        setReviewText('');
      })
      .catch((err) => {
        alert(`Failed to submit review: ${err}`);
      });
  };

  const filteredBookings = bookings.filter(b => {
    if (filter === 'all') return true;
    if (filter === 'pending') return b.status === 'pending';
    if (filter === 'accepted') return b.status === 'accepted';
    if (filter === 'completed') return b.status === 'completed';
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1.5rem', textAlign: 'left' }} className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.35rem', color: '#0F172A', fontWeight: '800', fontFamily: 'var(--font-display)', margin: 0 }}>
          My Scheduled Appointments
        </h3>
        
        {/* Simple inline tabs */}
        <div style={{ display: 'flex', gap: '0.25rem', background: '#E2E8F0', padding: '4px', borderRadius: '10px' }}>
          {['all', 'pending', 'accepted', 'completed'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: 'none',
                background: filter === tab ? '#ffffff' : 'transparent',
                color: filter === tab ? '#2563EB' : '#475569',
                fontSize: '0.75rem',
                fontWeight: '700',
                cursor: 'pointer',
                textTransform: 'capitalize',
                transition: 'all 0.2s'
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
      
      {bookingsLoading ? (
        <span>Loading bookings...</span>
      ) : filteredBookings.length === 0 ? (
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '20px', padding: '3rem', textAlign: 'center' }}>
          <span style={{ fontSize: '3rem' }}>📅</span>
          <h4 style={{ margin: '1rem 0 0.5rem 0' }}>No Appointments Found</h4>
          <p style={{ fontSize: '0.9rem', color: '#64748B' }}>Get household service experts to your location instantly.</p>
          <button 
            className="btn btn-primary" 
            style={{ marginTop: '1.25rem', background: '#2563EB', color: '#fff' }} 
            onClick={() => navigate('/customer/dashboard')}
          >
            Book A Service
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.25rem' }} className="customer-bookings-grid">
          {filteredBookings.map((b) => (
            <div key={b.bookingId} style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '20px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span style={{ fontSize: '0.95rem', fontWeight: '800', color: '#0F172A', display: 'block' }}>{b.job?.title || 'Cleaning Service'}</span>
                  <span style={{ fontSize: '0.7rem', color: '#64748B' }}>Booking ID: #{b.bookingId.substring(0, 8).toUpperCase()}</span>
                </div>
                <span style={{
                  background: b.status === 'accepted' ? '#E6F4EA' : b.status === 'pending' ? '#FEF3C7' : '#EFF6FF',
                  color: b.status === 'accepted' ? '#137333' : b.status === 'pending' ? '#D97706' : '#2563EB',
                  fontSize: '0.7rem',
                  fontWeight: '700',
                  padding: '4px 10px',
                  borderRadius: '8px',
                  textTransform: 'capitalize'
                }}>
                  {b.status}
                </span>
              </div>

              <div style={{ background: '#F8FAFC', padding: '0.85rem', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div><strong>Appointment Date:</strong> {b.job?.deadline || 'May 25, 2026'}{(() => {
                  const desc = b.job?.description || '';
                  const match = desc.match(/Time Slot:\s*([^.]+)/i);
                  return match ? ` • ${match[1].trim()}` : '';
                })()}</div>
                <div><strong>Service Address:</strong> {b.job?.location || 'Sector 15, Noida'}</div>
                <div><strong>Amount Paid:</strong> ₹{b.proposedPrice} (Flat estimated)</div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignSelf: 'flex-end' }}>
                <button className="btn btn-secondary" style={{ padding: '0.45rem 1rem', fontSize: '0.75rem' }} onClick={() => handleChat(b)}>
                  💬 Chat Partner
                </button>
                
                {b.status === 'accepted' && (
                  <button 
                    className="btn btn-primary" 
                    style={{ padding: '0.45rem 1rem', fontSize: '0.75rem', background: '#2563EB', color: '#fff' }} 
                    onClick={() => navigate('/customer/dashboard', { state: { trackingBooking: b } })}
                  >
                    🛵 Track Live
                  </button>
                )}

                {b.status === 'pending' && (
                  <button className="btn btn-primary" style={{ padding: '0.45rem 1rem', fontSize: '0.75rem', background: '#10B981', color: '#fff' }} onClick={() => handleAcceptProposal(b.bookingId)}>
                    Appoint Worker
                  </button>
                )}

                {b.status === 'completed' && (
                  <button 
                    className="btn btn-primary" 
                    style={{ padding: '0.45rem 1rem', fontSize: '0.75rem', background: '#2563EB', color: '#fff', border: 'none' }} 
                    onClick={() => { setSelectedBookingForReview(b); setShowReviewModal(true); }}
                  >
                    ⭐ Review Partner
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review & Ratings Modal overlay */}
      {showReviewModal && selectedBookingForReview && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(8px)', zIndex: 1001, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="glass-card animate-fade-in" style={{ maxWidth: '440px', width: '90%', background: '#ffffff', border: '1px solid #E2E8F0', padding: '2.5rem', borderRadius: '28px', color: '#0F172A', position: 'relative' }}>
            <button style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748B' }} onClick={() => setShowReviewModal(false)}>×</button>
            
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#0F172A', marginBottom: '0.5rem' }}>Rate Service Partner</h3>
            <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '1.5rem' }}>
              Your feedback helps keep the MoSeva marketplace reliable and safe.
            </p>

            <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', fontSize: '2rem', cursor: 'pointer', margin: '0.5rem 0' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <span 
                    key={star} 
                    onClick={() => setRatingVal(star)} 
                    style={{ color: star <= ratingVal ? '#F59E0B' : '#CBD5E1', transition: 'color 0.15s' }}
                  >
                    ★
                  </span>
                ))}
              </div>

              <div className="form-group" style={{ textAlign: 'left' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.35rem' }}>Write your feedback</label>
                <textarea 
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', outline: 'none', resize: 'none' }} 
                  rows="3" 
                  value={reviewText} 
                  onChange={(e) => setReviewText(e.target.value)} 
                  placeholder="Share details about the quality, timeliness, and behavior of the service partner..." 
                  required
                />
              </div>

              <button type="submit" style={{ width: '100%', padding: '0.85rem', borderRadius: '12px', border: 'none', background: '#2563EB', color: '#fff', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer' }}>
                Submit Ratings
              </button>
            </form>
          </div>
        </div>
      )}
      
    </div>
  );
}
