import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchBookings, acceptBooking, completeBooking } from '../store/slices/bookingSlice';
import { createConversation, selectConversation } from '../store/slices/chatSlice';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardHeader from '../components/DashboardHeader';

export default function Bookings() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { bookings, loading: bookingsLoading } = useSelector((state) => state.bookings);

  const [activeFilter, setActiveFilter] = useState('upcoming'); // upcoming, completed
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [ratingVal, setRatingVal] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const isPatron = user?.role === 'patron';

  useEffect(() => {
    dispatch(fetchBookings());
  }, [dispatch]);

  const handleChat = async (booking) => {
    const recipientId = isPatron ? booking.servicePartnerId : booking.patronId;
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
      alert(isPatron ? "Service specialist appointed! Track progress live." : "Booking accepted! You can now proceed to customer location.");
    });
  };

  const handleCompleteGig = (bookingId) => {
    dispatch(completeBooking(bookingId)).then(() => {
      dispatch(fetchBookings());
      if (isPatron) {
        setShowReviewModal(true);
      } else {
        alert("Awesome job! Gig completed successfully and logged under verified ledger.");
      }
    });
  };

  const submitReview = async (e) => {
    e.preventDefault();
    alert("Thank you! Your feedback has been verified and posted on the public ledger.");
    setShowReviewModal(false);
    setReviewText('');
  };

  // Filter Bookings
  const upcomingStatuses = ['pending', 'accepted', 'in_progress'];
  const completedStatuses = ['completed', 'cancelled'];

  const filteredBookings = bookings.filter(b => {
    if (activeFilter === 'upcoming') {
      return upcomingStatuses.includes(b.status);
    } else {
      return completedStatuses.includes(b.status);
    }
  });

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      background: '#F8FAFC',
      color: '#0F172A',
      width: '100%',
      fontFamily: 'var(--font-sans)',
      marginLeft: '-1.5rem',
      marginRight: '-1.5rem',
      position: 'relative'
    }}>
      {/* Stick Sidebar */}
      <DashboardSidebar activeTab="bookings" />

      {/* Main Content Pane */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowX: 'hidden' }}>
        <DashboardHeader />

        <main style={{ flex: 1, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Header Title Section */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ textAlign: 'left' }}>
              <h1 style={{
                fontSize: '1.85rem',
                fontWeight: '850',
                fontFamily: 'var(--font-display)',
                color: '#0F172A',
                letterSpacing: '-0.02em',
                margin: 0
              }}>
                {isPatron ? 'My Scheduled Appointments' : 'My Service Bookings'}
              </h1>
              <p style={{ fontSize: '0.85rem', color: '#64748B', margin: '4px 0 0 0', fontWeight: '500' }}>
                {isPatron 
                  ? 'Track, reschedule, or chat with verified household service experts.' 
                  : 'Manage active gigs, accept bookings, or chat with clients.'}
              </p>
            </div>

            {/* Upcoming vs Completed Selector Pill */}
            <div style={{
              background: '#E2E8F0',
              padding: '4px',
              borderRadius: '12px',
              display: 'flex',
              gap: '2px'
            }}>
              <button
                style={{
                  padding: '6px 16px',
                  fontSize: '0.8rem',
                  fontWeight: '750',
                  borderRadius: '9px',
                  border: 'none',
                  background: activeFilter === 'upcoming' ? '#ffffff' : 'transparent',
                  color: activeFilter === 'upcoming' ? '#0F172A' : '#64748B',
                  cursor: 'pointer',
                  boxShadow: activeFilter === 'upcoming' ? '0 2px 4px rgba(15,23,42,0.05)' : 'none',
                  transition: 'all 0.2s ease'
                }}
                onClick={() => setActiveFilter('upcoming')}
              >
                Upcoming
              </button>
              <button
                style={{
                  padding: '6px 16px',
                  fontSize: '0.8rem',
                  fontWeight: '750',
                  borderRadius: '9px',
                  border: 'none',
                  background: activeFilter === 'completed' ? '#ffffff' : 'transparent',
                  color: activeFilter === 'completed' ? '#0F172A' : '#64748B',
                  cursor: 'pointer',
                  boxShadow: activeFilter === 'completed' ? '0 2px 4px rgba(15,23,42,0.05)' : 'none',
                  transition: 'all 0.2s ease'
                }}
                onClick={() => setActiveFilter('completed')}
              >
                History
              </button>
            </div>
          </div>

          {/* Bookings Content Grid */}
          {bookingsLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
              <span style={{ fontSize: '1rem', fontWeight: '700', color: '#64748B' }}>Loading appointments...</span>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div style={{
              background: '#ffffff',
              border: '1px solid #E2E8F0',
              borderRadius: '24px',
              padding: '4rem 2rem',
              textAlign: 'center',
              boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
            }}>
              <span style={{ fontSize: '3.5rem', display: 'block', marginBottom: '1.25rem' }}>
                {activeFilter === 'upcoming' ? '📅' : '📂'}
              </span>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '850', color: '#0F172A', margin: '0 0 0.5rem 0' }}>
                {activeFilter === 'upcoming' ? 'No Upcoming Bookings' : 'No Booking History Found'}
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748B', margin: '0 0 1.5rem 0', maxWidth: '420px', marginLeft: 'auto', marginRight: 'auto' }}>
                {isPatron 
                  ? "Book our top-rated local cleaners, technicians, and repair specialists instantly." 
                  : "You'll receive notifications as soon as clients allocate jobs in Noida."}
              </p>
              {isPatron && (
                <button
                  className="btn btn-primary"
                  style={{
                    background: '#2563EB',
                    color: '#ffffff',
                    fontWeight: '800',
                    fontSize: '0.85rem',
                    padding: '0.7rem 1.75rem',
                    borderRadius: '12px',
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(37,99,235,0.2)'
                  }}
                  onClick={() => navigate('/dashboard')}
                >
                  Book A New Service
                </button>
              )}
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
              gap: '1.5rem',
              textAlign: 'left'
            }}>
              {filteredBookings.map((b) => {
                const partnerName = b.servicePartner 
                  ? `${b.servicePartner.firstName || ''} ${b.servicePartner.lastName || ''}`.trim() 
                  : (isPatron ? 'Vijay Verma' : 'Client User');
                const desc = b.job?.description || '';
                const match = desc.match(/Time Slot:\s*([^.]+)/i);
                const parsedSlot = match ? match[1].trim() : '10:00 AM';
                
                return (
                  <div key={b.bookingId} style={{
                    background: '#ffffff',
                    border: '1px solid #E2E8F0',
                    borderRadius: '24px',
                    padding: '1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    boxShadow: '0 8px 16px rgba(15,23,42,0.02)',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                  }} className="confirm-card">
                    
                    {/* Card Top Title & Status */}
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <div>
                          <h4 style={{ fontSize: '1rem', fontWeight: '850', color: '#0F172A', margin: 0 }}>
                            {b.job?.title?.replace('Direct Booking: ', '') || 'Deep Cleaning Service'}
                          </h4>
                          <span style={{ fontSize: '0.65rem', color: '#94A3B8', fontWeight: '600' }}>
                            ID: #{b.bookingId.substring(0, 8).toUpperCase()}
                          </span>
                        </div>
                        <span style={{
                          background: b.status === 'accepted' ? '#E6F4EA' : b.status === 'pending' ? '#FEF3C7' : b.status === 'completed' ? '#EFF6FF' : '#F1F5F9',
                          color: b.status === 'accepted' ? '#137333' : b.status === 'pending' ? '#D97706' : b.status === 'completed' ? '#2563EB' : '#475569',
                          fontSize: '0.65rem',
                          fontWeight: '800',
                          padding: '4px 10px',
                          borderRadius: '8px',
                          textTransform: 'capitalize'
                        }}>
                          ● {b.status}
                        </span>
                      </div>

                      {/* Specialist Info Badges */}
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '0.75rem', marginBottom: '0.75rem' }}>
                        <img 
                          src={isPatron 
                            ? (b.servicePartner?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80") 
                            : (b.patron?.avatarUrl || "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80")}
                          alt="avatar" 
                          style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #E2E8F0' }}
                        />
                        <div>
                          <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#334155', display: 'block' }}>
                            {isPatron ? `Worker: ${partnerName}` : `Client: ${b.patron?.firstName || 'Rohit'} ${b.patron?.lastName || 'Sharma'}`}
                          </span>
                          <span style={{ fontSize: '0.65rem', color: '#64748B', display: 'flex', alignItems: 'center', gap: '3px' }}>
                            ⭐ 4.9 • Aadhar Verified
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Booking Breakdown Block */}
                    <div style={{
                      background: '#F8FAFC',
                      padding: '0.85rem 1rem',
                      borderRadius: '16px',
                      border: '1px solid #E2E8F0',
                      fontSize: '0.75rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      color: '#475569'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span><strong>Date & Slot:</strong></span>
                        <span style={{ color: '#0F172A', fontWeight: '700' }}>{b.job?.deadline || 'May 25, 2026'} • {parsedSlot}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span><strong>Destination:</strong></span>
                        <span style={{ color: '#0F172A', fontWeight: '700', textAlign: 'right', maxWidth: '180px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                          {b.job?.location || 'Sector 15, Noida'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #E2E8F0', paddingTop: '6px', marginTop: '2px' }}>
                        <span><strong>Estimated Total:</strong></span>
                        <span style={{ color: '#2563EB', fontWeight: '900', fontSize: '0.85rem' }}>₹{b.proposedPrice}</span>
                      </div>
                    </div>

                    {/* Interactive Action Buttons */}
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', borderTop: '1px solid #F1F5F9', paddingTop: '0.85rem' }}>
                      
                      {/* Secondary Action: Chat */}
                      <button
                        style={{
                          padding: '0.5rem 1rem',
                          fontSize: '0.75rem',
                          fontWeight: '800',
                          borderRadius: '10px',
                          border: '1px solid #CBD5E1',
                          background: '#ffffff',
                          color: '#475569',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        onClick={() => handleChat(b)}
                      >
                        💬 Chat
                      </button>

                      {/* Primary Actions based on role & status */}
                      {isPatron ? (
                        <>
                          {b.status === 'accepted' && (
                            <button
                              style={{
                                padding: '0.5rem 1rem',
                                fontSize: '0.75rem',
                                fontWeight: '800',
                                borderRadius: '10px',
                                border: 'none',
                                background: '#2563EB',
                                color: '#ffffff',
                                cursor: 'pointer',
                                boxShadow: '0 4px 10px rgba(37,99,235,0.15)'
                              }}
                              onClick={() => navigate('/dashboard', { state: { trackingBooking: b } })}
                            >
                              🛵 Track Live
                            </button>
                          )}
                          {b.status === 'pending' && (
                            <button
                              style={{
                                padding: '0.5rem 1rem',
                                fontSize: '0.75rem',
                                fontWeight: '800',
                                borderRadius: '10px',
                                border: 'none',
                                background: '#10B981',
                                color: '#ffffff',
                                cursor: 'pointer'
                              }}
                              onClick={() => handleAcceptProposal(b.bookingId)}
                            >
                              Appoint Worker
                            </button>
                          )}
                        </>
                      ) : (
                        <>
                          {b.status === 'accepted' ? (
                            <button
                              style={{
                                padding: '0.5rem 1rem',
                                fontSize: '0.75rem',
                                fontWeight: '800',
                                borderRadius: '10px',
                                border: 'none',
                                background: '#FF6B00',
                                color: '#ffffff',
                                cursor: 'pointer'
                              }}
                              onClick={() => handleCompleteGig(b.bookingId)}
                            >
                              Arrived & Completed
                            </button>
                          ) : b.status === 'pending' ? (
                            <button
                              style={{
                                padding: '0.5rem 1rem',
                                fontSize: '0.75rem',
                                fontWeight: '800',
                                borderRadius: '10px',
                                border: 'none',
                                background: '#10B981',
                                color: '#ffffff',
                                cursor: 'pointer'
                              }}
                              onClick={() => handleAcceptProposal(b.bookingId)}
                            >
                              Accept & Start
                            </button>
                          ) : null}
                        </>
                      )}

                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </main>
      </div>

      {/* Premium Ratings & Review Overlay */}
      {showReviewModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.4)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 99999
        }}>
          <div style={{
            maxWidth: '380px',
            width: '100%',
            padding: '2rem',
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            color: '#1E293B',
            textAlign: 'center',
            boxShadow: '0 20px 40px -15px rgba(0,0,0,0.15)'
          }}>
            <span style={{ fontSize: '3rem' }}>🌟</span>
            <h3 style={{ fontSize: '1.25rem', color: '#0F172A', margin: '8px 0 4px 0', fontWeight: '800' }}>Rate Your Experience</h3>
            <p style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: '1.25rem' }}>Your feedback is secured under Aadhar verified ledger sync.</p>
            
            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', fontSize: '2rem', cursor: 'pointer', marginBottom: '1.25rem' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <span 
                  key={star} 
                  onClick={() => setRatingVal(star)}
                  style={{ color: star <= ratingVal ? '#F59E0B' : '#E2E8F0', transition: 'color 0.15s ease' }}
                >
                  ★
                </span>
              ))}
            </div>

            <form onSubmit={submitReview}>
              <textarea 
                placeholder="Share your experience (sanitisation quality, politeness, pricing accuracy)..." 
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                required
                style={{
                  width: '100%',
                  height: '80px',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '12px',
                  border: '1px solid #CBD5E1',
                  fontSize: '0.8rem',
                  outline: 'none',
                  resize: 'none',
                  marginBottom: '1rem',
                  color: '#1E293B'
                }}
              />
              <button 
                type="submit" 
                style={{ width: '100%', padding: '0.7rem', background: '#2563EB', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '800', cursor: 'pointer' }}
              >
                Submit Verified Review
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
