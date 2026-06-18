import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchBookings, acceptBooking, completeBooking } from '../../store/slices/bookingSlice';
import { createConversation, selectConversation } from '../../store/slices/chatSlice';
import { fetchPartnerRatings } from '../../store/slices/ratingSlice';

import { calculateProfileCompletion } from '../../utils/profile';

export default function WorkerDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { bookings } = useSelector((state) => state.bookings);
  const { partnerRatings } = useSelector((state) => state.ratings || { partnerRatings: [] });

  const completionPct = calculateProfileCompletion(user);

  // Local state
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    dispatch(fetchBookings());
    if (user?.userId) {
      dispatch(fetchPartnerRatings(user.userId));
    }
  }, [dispatch, user]);

  const handleToggleOnline = (e) => {
    if (completionPct < 100) {
      alert("You must complete your profile 100% before going online.");
      e.preventDefault();
      return;
    }
    if (!user?.isVerified) {
      alert("Your profile is pending Steward approval. You cannot go online yet.");
      e.preventDefault();
      return;
    }
    setIsOnline(e.target.checked);
  };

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

  // Dynamic Metrics Calculations
  const completedJobs = bookings.filter(b => b.status === 'completed');

  // Compute last 7 calendar days statistics for the curve
  const days = [];
  const earningsPerDay = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    days.push(d);

    const nextDay = new Date(d);
    nextDay.setDate(nextDay.getDate() + 1);

    const dayEarnings = completedJobs
      .filter(b => {
        const bDate = new Date(b.updated_at || b.createdAt);
        return bDate >= d && bDate < nextDay;
      })
      .reduce((sum, b) => sum + parseFloat(b.proposedPrice || 0), 0);
    earningsPerDay.push(dayEarnings);
  }

  const todayEarningsVal = earningsPerDay[6];

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyEarningsVal = completedJobs
    .filter(b => {
      const d = new Date(b.updated_at || b.createdAt);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((sum, b) => sum + parseFloat(b.proposedPrice || 0), 0);

  // Chart rendering math
  const maxVal = Math.max(100, ...earningsPerDay);
  const chartPoints = earningsPerDay.map((val, i) => {
    const x = i * 50;
    const y = 140 - (val / maxVal) * 120;
    return `${x},${y}`;
  });
  const linePath = `M ${chartPoints.join(' L ')}`;
  const areaPath = chartPoints.length > 0 ? `${linePath} L 300,150 L 0,150 Z` : '';
  const dayLabels = days.map(d => d.toLocaleDateString('en-US', { weekday: 'short' }));

  // Calculate average rating dynamically
  const ratedReviews = partnerRatings.filter(r => r.patronRating !== null && r.patronRating !== undefined);
  const averageRating = ratedReviews.length > 0 
    ? (ratedReviews.reduce((sum, r) => sum + r.patronRating, 0) / ratedReviews.length).toFixed(1)
    : null;

  const metricCards = [
    { title: "Today's Earnings", val: `₹${todayEarningsVal.toLocaleString()}`, color: "#FF6B00", icon: "💵" },
    { title: "Completed Gigs", val: `${completedJobs.length} Gig${completedJobs.length !== 1 ? 's' : ''}`, color: "#10B981", icon: "✓" },
    { title: "Your Ratings", val: averageRating ? `${averageRating} ★` : "— ★", color: "#F59E0B", icon: "⭐", sub: averageRating ? `Based on ${ratedReviews.length} review${ratedReviews.length !== 1 ? 's' : ''}` : (user?.isVerified ? "No ratings yet" : "Pending Profile Audits") },
    { title: "This Month Earnings", val: `₹${monthlyEarningsVal.toLocaleString()}`, color: "#6366F1", icon: "📈", sub: "Live updates" }
  ];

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

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#ffffff', border: '1px solid #E2E8F0', padding: '0.5rem 1rem', borderRadius: '12px', opacity: (completionPct < 100 || !user?.isVerified) ? 0.6 : 1 }}>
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
            onChange={handleToggleOnline} 
            style={{ cursor: (completionPct < 100 || !user?.isVerified) ? 'not-allowed' : 'pointer', width: '32px', height: '16px' }}
          />
        </div>
      </div>

      {/* Profile Completion Warning Banner */}
      {completionPct < 100 && (
        <div style={{
          background: '#FFF1F2',
          border: '1px solid #FECDD3',
          borderRadius: '20px',
          padding: '1.25rem 1.5rem',
          textAlign: 'left',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          boxShadow: '0 4px 12px rgba(225, 29, 72, 0.03)'
        }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#E11D48', fontWeight: '850', display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-display)' }}>
            ⚠️ Profile Incomplete ({completionPct}%)
          </h3>
          <p style={{ margin: 0, fontSize: '0.825rem', color: '#9F1239', fontWeight: '600', lineHeight: '1.5' }}>
            You must complete your profile 100% to go online and accept jobs. Please visit your Profile settings to provide all required information.
          </p>
          <button 
            onClick={() => navigate('/worker/profile')}
            style={{ alignSelf: 'flex-start', marginTop: '0.5rem', background: '#E11D48', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '0.8rem' }}
          >
            Complete Profile Now →
          </button>
        </div>
      )}

      {/* Steward Pending Approval Warning Banner */}
      {!user?.isVerified && (
        <div style={{
          background: '#FFF7ED',
          border: '1px solid #FFD8A8',
          borderRadius: '20px',
          padding: '1.25rem 1.5rem',
          textAlign: 'left',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          boxShadow: '0 4px 12px rgba(255, 107, 0, 0.03)'
        }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#EA580C', fontWeight: '850', display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-display)' }}>
            ⏳ Steward Verification Required
          </h3>
          <p style={{ margin: 0, fontSize: '0.825rem', color: '#C2410C', fontWeight: '600', lineHeight: '1.5' }}>
            Your service partner profile is currently pending approval by system Stewards. You will be able to accept job requests, communicate with customers, and unlock earnings payouts as soon as your account is verified.
          </p>
        </div>
      )}

      {/* Four Metric Cards (Worker dynamic row) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }} className="worker-metrics-grid">
        {metricCards.map((metric, idx) => (
          <div key={idx} style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '20px', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', fontWeight: '700' }}>{metric.title}</span>
              <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', margin: '4px 0', display: 'block', fontFamily: 'var(--font-display)' }}>{metric.val}</span>
              {metric.sub && <span style={{ fontSize: '0.65rem', color: '#64748B', fontWeight: '600' }}>{metric.sub}</span>}
            </div>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.15rem', color: metric.color }}>
              {metric.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Double panel: Gigs list & Earnings charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.75rem' }} className="worker-dashboard-panels">
        
        {/* Left Panel: Dynamic Gigs */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.75rem', textAlign: 'left' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0F172A', marginBottom: '1.25rem', fontFamily: 'var(--font-display)', margin: 0 }}>
            Upcoming Bookings
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.25rem' }}>
            {bookings.slice(0, 3).map((b, i) => (
              <div key={b.bookingId || i} style={{ border: '1px solid #E2E8F0', borderRadius: '16px', padding: '1rem', background: '#F8FAFC' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#1E293B' }}>{b.job?.title || 'Cleaning Service'}</span>
                  <span style={{ 
                    background: b.status === 'completed' ? 'rgba(16,185,129,0.1)' : 'rgba(255,107,0,0.1)', 
                    color: b.status === 'completed' ? '#10B981' : '#FF6B00', 
                    fontSize: '0.65rem', 
                    fontWeight: '800', 
                    padding: '2px 8px', 
                    borderRadius: '8px' 
                  }}>
                    {b.status}
                  </span>
                </div>
                
                <p style={{ fontSize: '0.75rem', color: '#475569', margin: '0 0 0.5rem 0' }}>
                  📍 {b.job?.location || 'Onsite Job Location'} • 🕒 {b.job?.deadline ? new Date(b.job.deadline).toLocaleDateString() : 'Scheduled'}
                </p>

                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                  <button 
                    className="btn btn-secondary" 
                    style={{ padding: '0.4rem 0.75rem', fontSize: '0.7rem' }} 
                    onClick={() => handleChat(b)}
                    disabled={!user?.isVerified || completionPct < 100}
                  >
                    💬 Chat
                  </button>
                  
                  {b.status === 'accepted' ? (
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '0.4rem 0.75rem', fontSize: '0.7rem', background: '#FF6B00', color: '#fff', border: 'none' }}
                      onClick={() => handleCompleteGig(b.bookingId)}
                      disabled={!user?.isVerified || completionPct < 100}
                    >
                      Complete Service
                    </button>
                  ) : b.status === 'pending' ? (
                    <button 
                      className="btn btn-primary" 
                      style={{ 
                        padding: '0.4rem 0.75rem', 
                        fontSize: '0.7rem', 
                        background: (user?.isVerified && completionPct === 100) ? '#10B981' : '#CBD5E1', 
                        color: (user?.isVerified && completionPct === 100) ? '#fff' : '#64748B', 
                        border: 'none',
                        cursor: (user?.isVerified && completionPct === 100) ? 'pointer' : 'not-allowed'
                      }}
                      onClick={() => (user?.isVerified && completionPct === 100) && handleAcceptProposal(b.bookingId)}
                      disabled={!user?.isVerified || completionPct < 100}
                    >
                      {(user?.isVerified && completionPct === 100) ? 'Accept Gig' : 'Locked'}
                    </button>
                  ) : null}
                </div>
              </div>
            ))}

            {bookings.length === 0 && (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#64748B', background: '#F8FAFC', border: '1px dashed #CBD5E1', borderRadius: '16px' }}>
                <span style={{ fontSize: '1.5rem', display: 'block', marginBottom: '0.5rem' }}>🗃️</span>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#334155' }}>No active bookings found.</span>
                <span style={{ fontSize: '0.7rem', display: 'block', marginTop: '2px', color: '#94A3B8' }}>Your scheduled client gigs will appear here automatically.</span>
              </div>
            )}
          </div>

          {/* Profile completion card */}
          <div style={{ background: completionPct === 100 ? '#ECFDF5' : '#FFF7ED', border: '1px solid', borderColor: completionPct === 100 ? '#A7F3D0' : '#FFD8A8', borderRadius: '16px', padding: '1rem', marginTop: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: '800', color: completionPct === 100 ? '#059669' : '#EA580C', display: 'block' }}>Profile Completion</span>
              <span style={{ fontSize: '0.65rem', color: completionPct === 100 ? '#10B981' : '#FF6B00' }}>{completionPct}% Completed</span>
            </div>
            <div style={{ flex: 1, margin: '0 1rem', height: '6px', background: completionPct === 100 ? '#D1FAE5' : '#FFD8A8', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ width: `${completionPct}%`, height: '100%', background: completionPct === 100 ? '#10B981' : '#FF6B00', borderRadius: '3px', transition: 'width 0.5s ease-in-out' }} />
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: completionPct === 100 ? '#059669' : '#FF6B00', cursor: 'pointer' }} onClick={() => navigate('/worker/profile')}>
              {completionPct === 100 ? 'View Profile →' : 'Complete Profile →'}
            </span>
          </div>

        </div>

        {/* Right Panel: Earnings Overview Line Graph */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.75rem', textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', fontWeight: '700', textTransform: 'uppercase' }}>Weekly Earnings Overview</span>
              <h3 style={{ fontSize: '1.8rem', color: '#FF6B00', margin: '2px 0 0 0', fontWeight: '800', fontFamily: 'var(--font-display)' }}>
                ₹{earningsPerDay.reduce((sum, val) => sum + val, 0).toLocaleString()}
              </h3>
              <span style={{ fontSize: '0.65rem', color: '#10B981', fontWeight: '700' }}>Live update feed</span>
            </div>
            <span style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', fontSize: '0.65rem', padding: '4px 10px', borderRadius: '8px', fontWeight: '700', color: '#475569', cursor: 'pointer' }} onClick={() => navigate('/worker/earnings')}>Weekly Growth ▾</span>
          </div>

          {/* Line chart dynamic visualization */}
          <div style={{ position: 'relative', height: '180px', borderBottom: '2px solid #CBD5E1', borderLeft: '2px solid #CBD5E1', margin: '2rem 1rem 1rem 2rem', padding: '10px' }}>
            {completedJobs.length > 0 ? (
              <>
                {/* Custom SVG line representing actual graph data */}
                <svg width="100%" height="100%" viewBox="0 0 300 150" style={{ overflow: 'visible' }}>
                  <defs>
                    <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#FF6B00" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path d={areaPath} fill="url(#chartGlow)" />
                  <path d={linePath} fill="none" stroke="#FF6B00" strokeWidth="4" />
                  
                  {chartPoints.map((pt, idx) => {
                    const [cx, cy] = pt.split(',');
                    return (
                      <circle key={`pt-${idx}`} cx={cx} cy={cy} r="4" fill="#FF6B00" stroke="#ffffff" strokeWidth="1.5" />
                    );
                  })}
                </svg>

                {/* Day labels */}
                {dayLabels.map((lbl, idx) => {
                  const pct = `${(idx / 6) * 92}%`;
                  return (
                    <span key={idx} style={{ position: 'absolute', bottom: '-22px', left: pct, fontSize: '0.6rem', color: '#64748B', fontWeight: '700' }}>
                      {lbl}
                    </span>
                  );
                })}
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94A3B8', fontSize: '0.85rem' }}>
                No completed earnings recorded this week
              </div>
            )}
          </div>
        </div>

      </div>
      
    </div>
  );
}
