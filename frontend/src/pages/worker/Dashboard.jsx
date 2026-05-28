import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchBookings, acceptBooking, completeBooking } from '../../store/slices/bookingSlice';
import { createConversation, selectConversation } from '../../store/slices/chatSlice';

export default function WorkerDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { bookings } = useSelector((state) => state.bookings);

  // Local state
  const [isOnline, setIsOnline] = useState(true);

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
      alert("Excellent work! Gig marked as completed successfully.");
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', padding: '1.5rem' }} className="animate-fade-in">
      
      {/* Headers & Online Switches */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ textAlign: 'left' }}>
          <span style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: '800', textTransform: 'uppercase' }}>Worker Workspace</span>
          <h2 style={{ fontSize: '2rem', color: '#0F172A', fontWeight: '800', fontFamily: 'var(--font-display)', margin: '0.25rem 0' }}>
            Welcome Back, {user?.firstName || 'Partner'} 👋
          </h2>
          <p style={{ color: '#64748B', fontSize: '0.9rem' }}>Here's your overview for today</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#ffffff', border: '1px solid #E2E8F0', padding: '0.5rem 1rem', borderRadius: '12px' }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: isOnline ? '#10B981' : '#EF4444',
            display: 'inline-block'
          }}></span>
          <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#1E293B' }}>{isOnline ? 'Online Status' : 'Offline Mode'}</span>
          <input 
            type="checkbox" 
            checked={isOnline} 
            onChange={(e) => setIsOnline(e.target.checked)} 
            style={{ cursor: 'pointer', width: '32px', height: '16px' }}
          />
        </div>
      </div>

      {/* Four Metric Cards (Worker Mockup row) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }} className="worker-metrics-grid">
        {[
          { title: "Today's Earnings", val: "₹1,250", color: "#FF6B00", icon: "💵" },
          { title: "Completed Jobs", val: "3 Gigs", color: "#10B981", icon: "✓" },
          { title: "Your Ratings", val: "4.8 ★", color: "#F59E0B", icon: "⭐", sub: "156 Reviews" },
          { title: "This Month Earnings", val: "₹12,650", color: "#6366F1", icon: "📈", sub: "+20% last month" }
        ].map((metric, idx) => (
          <div key={idx} style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '20px', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', fontWeight: '700' }}>{metric.title}</span>
              <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', margin: '4px 0', display: 'block', fontFamily: 'var(--font-display)' }}>{metric.val}</span>
              {metric.sub && <span style={{ fontSize: '0.65rem', color: '#64748B' }}>{metric.sub}</span>}
            </div>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.15rem', color: metric.color }}>
              {metric.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Double panel: Upcoming Gigs list & Monthly Earnings charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.75rem' }} className="worker-dashboard-panels">
        
        {/* Left Panel: Upcoming Scheduled Gigs */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.75rem', textAlign: 'left' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0F172A', marginBottom: '1.25rem', fontFamily: 'var(--font-display)', margin: 0 }}>
            Upcoming Bookings
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.25rem' }}>
            {bookings.slice(0, 3).map((b, i) => (
              <div key={b.bookingId || i} style={{ border: '1px solid #E2E8F0', borderRadius: '16px', padding: '1rem', background: '#F8FAFC' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#1E293B' }}>{b.job?.title || 'Cleaning Service'}</span>
                  <span style={{ background: '#FFF7ED', color: '#FF6B00', fontSize: '0.65rem', fontWeight: '800', padding: '2px 8px', borderRadius: '8px' }}>
                    Upcoming
                  </span>
                </div>
                
                <p style={{ fontSize: '0.75rem', color: '#475569', margin: '0 0 0.5rem 0' }}>
                  📍 {b.job?.location || 'Sector 15, Noida'} • 🕒 {i === 0 ? '10:00 AM' : i === 1 ? '12:30 PM' : '03:00 PM'}
                </p>

                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                  <button className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.7rem' }} onClick={() => handleChat(b)}>💬 Chat</button>
                  
                  {b.status === 'accepted' ? (
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '0.4rem 0.75rem', fontSize: '0.7rem', background: '#FF6B00', color: '#fff', border: 'none' }}
                      onClick={() => handleCompleteGig(b.bookingId)}
                    >
                      Arrived & Done
                    </button>
                  ) : (
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '0.4rem 0.75rem', fontSize: '0.7rem', background: '#10B981', color: '#fff', border: 'none' }}
                      onClick={() => handleAcceptProposal(b.bookingId)}
                    >
                      Accept Gig
                    </button>
                  )}
                </div>
              </div>
            ))}

            {bookings.length === 0 && (
              ['Cleaning Service', 'AC Repair Service', 'Plumbing Service'].map((svc, i) => (
                <div key={i} style={{ border: '1px solid #E2E8F0', borderRadius: '16px', padding: '1rem', background: '#F8FAFC' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#1E293B' }}>{svc}</span>
                    <span style={{ background: '#FFF7ED', color: '#FF6B00', fontSize: '0.65rem', fontWeight: '800', padding: '2px 8px', borderRadius: '8px' }}>
                      upcoming
                    </span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: '#475569', margin: 0 }}>
                    📍 {i === 0 ? 'Sector 15, Noida' : i === 1 ? 'Sector 62, Noida' : 'Sector 45, Noida'} • 🕒 {i === 0 ? '10:00 AM' : i === 1 ? '12:30 PM' : '03:00 PM'}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Profile completion card */}
          <div style={{ background: '#FFF7ED', border: '1px solid #FFD8A8', borderRadius: '16px', padding: '1rem', marginTop: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#EA580C', display: 'block' }}>Profile Completion</span>
              <span style={{ fontSize: '0.65rem', color: '#FF6B00' }}>80% Completed</span>
            </div>
            <div style={{ flex: 1, margin: '0 1rem', height: '6px', background: '#FFD8A8', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ width: '80%', height: '100%', background: '#FF6B00', borderRadius: '3px' }} />
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#FF6B00', cursor: 'pointer' }} onClick={() => navigate('/worker/profile')}>Complete Profile →</span>
          </div>

        </div>

        {/* Right Panel: Earnings Overview Line Graph */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.75rem', textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', fontWeight: '700', textTransform: 'uppercase' }}>Earnings Overview</span>
              <h3 style={{ fontSize: '1.8rem', color: '#FF6B00', margin: '2px 0 0 0', fontWeight: '800', fontFamily: 'var(--font-display)' }}>₹12,650</h3>
              <span style={{ fontSize: '0.65rem', color: '#10B981', fontWeight: '700' }}>+20% from last month</span>
            </div>
            <span style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', fontSize: '0.65rem', padding: '4px 10px', borderRadius: '8px', fontWeight: '700', color: '#475569', cursor: 'pointer' }} onClick={() => navigate('/worker/earnings')}>This Month ▾</span>
          </div>

          {/* Line chart mock visualization exactly like the mockup */}
          <div style={{ position: 'relative', height: '180px', borderBottom: '2px solid #CBD5E1', borderLeft: '2px solid #CBD5E1', margin: '2rem 1rem 1rem 2rem', padding: '10px' }}>
            
            {/* Custom SVG line representing mockup graph */}
            <svg width="100%" height="100%" viewBox="0 0 300 150" style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#FF6B00" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d="M 0 130 L 75 100 L 150 40 L 225 80 L 300 10" fill="none" stroke="#FF6B00" strokeWidth="4" />
              <path d="M 0 130 L 75 100 L 150 40 L 225 80 L 300 10 L 300 150 L 0 150 Z" fill="url(#chartGlow)" />
              <circle cx="150" cy="40" r="5" fill="#FF6B00" />
              <circle cx="300" cy="10" r="5" fill="#FF6B00" />
            </svg>

            {/* Labels */}
            <span style={{ position: 'absolute', bottom: '-22px', left: '0%', fontSize: '0.6rem', color: '#64748B' }}>1 May</span>
            <span style={{ position: 'absolute', bottom: '-22px', left: '33%', fontSize: '0.6rem', color: '#64748B' }}>10 May</span>
            <span style={{ position: 'absolute', bottom: '-22px', left: '66%', fontSize: '0.6rem', color: '#64748B' }}>20 May</span>
            <span style={{ position: 'absolute', bottom: '-22px', left: '92%', fontSize: '0.6rem', color: '#64748B' }}>31 May</span>

          </div>
        </div>

      </div>
      
    </div>
  );
}
