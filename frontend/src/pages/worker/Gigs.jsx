import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchBookings, acceptBooking, completeBooking } from '../../store/slices/bookingSlice';
import { createConversation, selectConversation } from '../../store/slices/chatSlice';

export default function WorkerGigs() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { bookings, loading: bookingsLoading } = useSelector((state) => state.bookings);

  // States
  const [filter, setFilter] = useState('all'); // all, pending, accepted, completed
  const [selectedGig, setSelectedGig] = useState(null);
  const [serviceStatus, setServiceStatus] = useState('upcoming'); // upcoming, on_my_way, arrived, in_progress, completed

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
      alert("Gig request accepted! Coordinate with client via chat.");
    });
  };

  const handleCompleteGig = (bookingId) => {
    dispatch(completeBooking(bookingId)).then(() => {
      dispatch(fetchBookings());
      setServiceStatus('completed');
      alert("Excellent work! Gig marked as completed successfully.");
    });
  };

  const filteredBookings = bookings.filter(b => {
    if (filter === 'all') return true;
    if (filter === 'pending') return b.status === 'pending';
    if (filter === 'accepted') return b.status === 'accepted';
    if (filter === 'completed') return b.status === 'completed';
    return true;
  });

  // If a gig is selected, render the high fidelity mockup "Booking Details" screen
  if (selectedGig) {
    const b = selectedGig;
    const clientName = b.patron?.firstName ? `${b.patron.firstName} ${b.patron.lastName || ''}`.trim() : `@${b.patron?.username || 'client'}`;
    const clientPhone = b.patron?.phone || "Not declared";
    const clientNote = b.proposalText || "No special requests specified.";
    const clientLocation = b.job?.location || "Onsite Destination";
    const serviceTitle = b.job?.title || "Household Service";
    const estPrice = b.proposedPrice || 299;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1.5rem', textAlign: 'left', maxWidth: '540px' }} className="animate-fade-in">
        
        {/* Top bar header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button 
            onClick={() => setSelectedGig(null)}
            style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#ffffff', border: '1px solid #E2E8F0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 'bold' }}
          >
            ←
          </button>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '900', color: '#0F172A', fontFamily: 'var(--font-display)', margin: 0 }}>
              Booking Details
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '600' }}>
              {new Date(b.job?.deadline || b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>

        {/* Customer Main Booking Card */}
        <div style={{
          background: '#ffffff',
          border: '1px solid #FFD8A8',
          borderRadius: '24px',
          padding: '1.5rem',
          boxShadow: '0 8px 30px rgba(249, 115, 22, 0.04)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem'
        }}>
          {/* Avatar and Service details */}
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <img 
              src={b.patron?.avatarUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80"} 
              alt="Client Avatar"
              style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #F97316' }}
            />
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: '1.05rem', fontWeight: '850', color: '#0F172A', display: 'block', fontFamily: 'var(--font-display)' }}>
                {serviceTitle}
              </span>
              <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: '700', display: 'block' }}>
                Client: {clientName}
              </span>
              <span style={{ fontSize: '0.75rem', color: '#F97316', fontWeight: '700' }}>Phone: {clientPhone}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '1.35rem', fontWeight: '950', color: '#F97316', display: 'block', fontFamily: 'var(--font-display)' }}>
                ₹{estPrice}
              </span>
              <span style={{ fontSize: '0.65rem', color: '#10B981', background: '#E6F4EA', padding: '2px 6px', borderRadius: '6px', fontWeight: '700' }}>
                Allocated
              </span>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', margin: 0 }} />

          {/* Details list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.825rem' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span style={{ fontSize: '1rem' }}>📍</span>
              <div style={{ flex: 1 }}>
                <strong style={{ color: '#475569', display: 'block' }}>Service Location Address</strong>
                <span style={{ color: '#0F172A', fontWeight: '600' }}>{clientLocation}</span>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <span style={{ fontSize: '1rem' }}>📋</span>
              <div style={{ flex: 1 }}>
                <strong style={{ color: '#475569', display: 'block' }}>Customer Special Note</strong>
                <span style={{ color: '#64748B', fontWeight: '600', fontStyle: 'italic' }}>"{clientNote}"</span>
              </div>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', margin: 0 }} />

          {/* Service Status Tracker */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Service Execution Progress
            </span>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', background: '#FFF7ED', border: '1px solid #FFD8A8', padding: '0.75rem 1rem', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#C2410C' }}>
                {serviceStatus === 'upcoming' && '🕒 Awaiting Arrival Window'}
                {serviceStatus === 'on_my_way' && '🛵 Partner is On The Way (Active Transit)'}
                {serviceStatus === 'arrived' && '🏠 Partner Arrived at Location'}
                {serviceStatus === 'in_progress' && '⚡ Sanitation / Deep Clean In Progress'}
                {serviceStatus === 'completed' && '✓ Service Completed successfully!'}
              </span>
            </div>
          </div>

        </div>

        {/* Action Drawer Buttons matching Indore worker mockup */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: 'auto' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '0.75rem' }}>
            {/* Navigate Button */}
            <button
              onClick={() => {
                setServiceStatus('on_my_way');
                alert("GPS route initiated! Transit active to " + clientLocation);
              }}
              style={{
                background: '#ffffff',
                border: '2px solid #F97316',
                color: '#F97316',
                borderRadius: '16px',
                padding: '0.9rem',
                fontSize: '0.9rem',
                fontWeight: '800',
                cursor: 'pointer',
                transition: 'all 0.2s',
                minHeight: '48px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              🗺️ Navigate Map
            </button>

            {/* Start Service Button */}
            {serviceStatus === 'upcoming' || serviceStatus === 'on_my_way' ? (
              <button
                onClick={() => {
                  setServiceStatus('in_progress');
                  alert("Service session successfully started! Telemetry updated to client panel.");
                }}
                style={{
                  background: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
                  border: 'none',
                  color: '#ffffff',
                  borderRadius: '16px',
                  padding: '0.9rem',
                  fontSize: '0.9rem',
                  fontWeight: '800',
                  cursor: 'pointer',
                  boxShadow: '0 6px 20px rgba(249, 115, 22, 0.25)',
                  transition: 'all 0.2s',
                  minHeight: '48px'
                }}
              >
                ⚡ Start Service
              </button>
            ) : serviceStatus === 'in_progress' ? (
              <button
                onClick={() => handleCompleteGig(b.bookingId)}
                style={{
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  border: 'none',
                  color: '#ffffff',
                  borderRadius: '16px',
                  padding: '0.9rem',
                  fontSize: '0.9rem',
                  fontWeight: '800',
                  cursor: 'pointer',
                  boxShadow: '0 6px 20px rgba(16, 185, 129, 0.25)',
                  transition: 'all 0.2s',
                  minHeight: '48px'
                }}
              >
                ✓ Complete Service
              </button>
            ) : (
              <button
                disabled
                style={{
                  background: '#E2E8F0',
                  border: 'none',
                  color: '#64748B',
                  borderRadius: '16px',
                  padding: '0.9rem',
                  fontSize: '0.9rem',
                  fontWeight: '800',
                  minHeight: '48px'
                }}
              >
                Service Rendered ✓
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <button
              onClick={() => handleChat(b)}
              style={{
                background: '#FFF7ED',
                border: '1px solid #FFD8A8',
                color: '#C2410C',
                borderRadius: '12px',
                padding: '0.65rem',
                fontSize: '0.8rem',
                fontWeight: '700',
                cursor: 'pointer',
                minHeight: '48px'
              }}
            >
              💬 Chat Client
            </button>
            
            <button
              onClick={() => setSelectedGig(null)}
              style={{
                background: '#F1F5F9',
                border: '1px solid #E2E8F0',
                color: '#475569',
                borderRadius: '12px',
                padding: '0.65rem',
                fontSize: '0.8rem',
                fontWeight: '700',
                cursor: 'pointer',
                minHeight: '48px'
              }}
            >
              Dismiss Details
            </button>
          </div>

        </div>

      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1.5rem', textAlign: 'left' }} className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.35rem', color: '#0F172A', fontWeight: '800', fontFamily: 'var(--font-display)', margin: 0 }}>
            My Service Bookings & Gigs
          </h3>
          <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '600' }}>Click on any gig assignment to open high fidelity booking details drawer</span>
        </div>
        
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
                color: filter === tab ? '#FF6B00' : '#475569',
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
          <span style={{ fontSize: '3rem' }}>💼</span>
          <h4 style={{ margin: '1rem 0 0.5rem 0' }}>No Active Gigs Found</h4>
          <p style={{ fontSize: '0.9rem', color: '#64748B' }}>Platform notification system alerts you as soon as new client assignments matches your zip area.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.25rem' }} className="worker-gigs-grid">
          {filteredBookings.map((b) => (
            <div 
              key={b.bookingId} 
              onClick={() => {
                setSelectedGig(b);
                setServiceStatus(b.status === 'completed' ? 'completed' : b.status === 'accepted' ? 'in_progress' : 'upcoming');
              }}
              style={{ 
                background: '#ffffff', 
                border: '1px solid #E2E8F0', 
                borderRadius: '20px', 
                padding: '1.5rem', 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '1rem',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => { e.currentTarget.style.borderColor = '#F97316'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseOut={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span style={{ fontSize: '0.95rem', fontWeight: '800', color: '#0F172A', display: 'block' }}>{b.job?.title || 'Cleaning Service'}</span>
                  <span style={{ fontSize: '0.7rem', color: '#64748B' }}>Booking ID: #{b.bookingId.substring(0, 8).toUpperCase()}</span>
                </div>
                <span style={{
                  background: b.status === 'accepted' ? '#E6F4EA' : b.status === 'pending' ? '#FFF7ED' : '#F1F5F9',
                  color: b.status === 'accepted' ? '#137333' : b.status === 'pending' ? '#FF6B00' : '#475569',
                  fontSize: '0.7rem',
                  fontWeight: '700',
                  padding: '4px 10px',
                  borderRadius: '8px',
                  textTransform: 'capitalize'
                }}>
                  {b.status}
                </span>
              </div>

              <div style={{ background: '#F8FAFC', padding: '0.85rem', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left' }}>
                <div><strong>Client Location:</strong> {b.job?.location || '101, Giriraj Apt, Indore'}</div>
                <div><strong>Delivery Target:</strong> {b.job?.deadline || 'May 25, 2026'}</div>
                <div><strong>Est. Payout:</strong> ₹{b.proposedPrice} (Direct allocated)</div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignSelf: 'flex-end' }} onClick={(e) => e.stopPropagation()}>
                <button className="btn btn-secondary" style={{ padding: '0.45rem 1rem', fontSize: '0.75rem', minHeight: '36px', minWidth: '80px' }} onClick={() => handleChat(b)}>
                  💬 Chat Client
                </button>
                
                {b.status === 'accepted' && (
                  <button 
                    className="btn btn-primary" 
                    style={{ padding: '0.45rem 1rem', fontSize: '0.75rem', background: '#FF6B00', color: '#fff', border: 'none', minHeight: '36px', minWidth: '80px' }} 
                    onClick={() => handleCompleteGig(b.bookingId)}
                  >
                    Arrived & Done ✓
                  </button>
                )}

                {b.status === 'pending' && (
                  <button 
                    className="btn btn-primary" 
                    style={{ padding: '0.45rem 1rem', fontSize: '0.75rem', background: '#10B981', color: '#fff', border: 'none', minHeight: '36px', minWidth: '80px' }} 
                    onClick={() => handleAcceptProposal(b.bookingId)}
                  >
                    Accept Gig
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      
    </div>
  );
}
