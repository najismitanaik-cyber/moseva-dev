import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardHeader from '../components/DashboardHeader';

export default function BookingConfirmation() {
  const navigate = useNavigate();
  const { currentBooking } = useSelector((state) => state.bookings);
  const { user } = useSelector((state) => state.auth);
  const [bookingDetails, setBookingDetails] = useState(null);

  useEffect(() => {
    // Load from Redux or fallback to localStorage
    const saved = localStorage.getItem('latestBooking');
    if (currentBooking) {
      setBookingDetails({
        booking: currentBooking,
        provider: currentBooking.servicePartner || { firstName: 'Vijay', lastName: 'Verma' },
        bookingDate: currentBooking.job?.deadline || new Date().toISOString().split('T')[0],
        bookingTime: '10:00 AM', // Default slot
        bookingAddress: currentBooking.job?.location || 'Sector 15, Noida',
        serviceName: currentBooking.job?.category?.name || 'Deep Cleaning Service'
      });
    } else if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setBookingDetails({
          booking: parsed.booking,
          provider: parsed.provider,
          bookingDate: parsed.bookingDate,
          bookingTime: parsed.bookingTime,
          bookingAddress: parsed.bookingAddress,
          serviceName: parsed.job?.title?.replace('Direct Booking: ', '') || 'Deep Cleaning Service'
        });
      } catch (e) {
        console.error('Error parsing saved booking details', e);
      }
    }
  }, [currentBooking]);

  const details = bookingDetails || {
    booking: { bookingId: 'B-MOCK9921', proposedPrice: 369.00 },
    provider: { firstName: 'Vijay', lastName: 'Verma' },
    bookingDate: new Date().toISOString().split('T')[0],
    bookingTime: '10:00 AM',
    bookingAddress: 'Flat 402, Sunshine Heights, Sector 15 Noida',
    serviceName: 'Premium Deep Cleaning'
  };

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
      {/* Sidebar - Highlight 'bookings' since we are in the flow */}
      <DashboardSidebar activeTab="bookings" />

      {/* Main Content Area */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowX: 'hidden' }}>
        <DashboardHeader />
        
        {/* Style block for animations */}
        <style>{`
          @keyframes scaleIn {
            0% { transform: scale(0); opacity: 0; }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); opacity: 1; }
          }
          @keyframes drawCheck {
            0% { stroke-dashoffset: 48; }
            100% { stroke-dashoffset: 0; }
          }
          @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-6px); }
            100% { transform: translateY(0px); }
          }
          .success-badge {
            animation: scaleIn 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          }
          .success-checkmark {
            stroke-dasharray: 48;
            stroke-dashoffset: 48;
            animation: drawCheck 0.6s 0.3s ease-in-out forwards;
          }
          .confirm-card {
            border: 1px solid #E2E8F0;
            background: rgba(255, 255, 255, 0.85);
            backdrop-filter: blur(12px);
            border-radius: 24px;
            box-shadow: 0 15px 30px -10px rgba(15, 23, 42, 0.08);
            transition: all 0.3s ease;
          }
          .confirm-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 20px 35px -8px rgba(15, 23, 42, 0.12);
          }
        `}</style>

        <main style={{ flex: 1, padding: '2.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          
          <div style={{ maxWidth: '640px', width: '100%', textAlign: 'center' }}>
            
            {/* Animated Checkmark Circle */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <div className="success-badge" style={{
                width: '84px',
                height: '84px',
                borderRadius: '50%',
                background: '#E6F4EA',
                border: '3px solid #10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px -6px rgba(16, 185, 129, 0.4)'
              }}>
                <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline className="success-checkmark" points="20 6 9 17 4 12" />
                </svg>
              </div>
            </div>

            {/* Header Titles */}
            <h1 style={{
              fontSize: '2.2rem',
              fontWeight: '850',
              fontFamily: 'var(--font-display)',
              color: '#0F172A',
              letterSpacing: '-0.03em',
              marginBottom: '0.5rem'
            }}>
              Booking Confirmed!
            </h1>
            <p style={{
              fontSize: '1.05rem',
              color: '#64748B',
              fontWeight: '550',
              marginBottom: '2.5rem'
            }}>
              Your service partner has been notified and holds an instant slot.
            </p>

            {/* Summary Details Card */}
            <div className="confirm-card" style={{
              textAlign: 'left',
              padding: '2rem',
              marginBottom: '2rem'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #E2E8F0',
                paddingBottom: '1.25rem',
                marginBottom: '1.25rem'
              }}>
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', tracking: '0.05em' }}>Booking Reference</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: '850', color: '#0F172A', marginTop: '2px' }}>
                    {details.booking.bookingId || 'B-NEW' + Math.floor(1000 + Math.random() * 9000)}
                  </div>
                </div>
                <div style={{
                  background: '#EFF6FF',
                  border: '1px solid #BFDBFE',
                  borderRadius: '10px',
                  padding: '6px 12px',
                  color: '#2563EB',
                  fontSize: '0.75rem',
                  fontWeight: '800'
                }}>
                  ● Request Pending
                </div>
              </div>

              {/* Grid with Service & Provider */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.25rem' }}>
                <div>
                  <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#64748B', textTransform: 'uppercase' }}>Selected Gig</span>
                  <div style={{ fontSize: '0.9rem', fontWeight: '750', color: '#0F172A', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    🧼 {details.serviceName}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#64748B', textTransform: 'uppercase' }}>Appointed Specialist</span>
                  <div style={{ fontSize: '0.9rem', fontWeight: '750', color: '#0F172A', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    👷‍♂️ {details.provider.firstName} {details.provider.lastName}
                  </div>
                </div>
              </div>

              {/* Date & Time Slot + Address */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.25rem', borderTop: '1px solid #F1F5F9', paddingTop: '1.25rem' }}>
                <div>
                  <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#64748B', textTransform: 'uppercase' }}>Date & Time Slot</span>
                  <div style={{ fontSize: '0.9rem', fontWeight: '750', color: '#0F172A', marginTop: '4px' }}>
                    📅 {details.bookingDate} • {details.bookingTime}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#64748B', textTransform: 'uppercase' }}>Service Destination</span>
                  <div style={{ fontSize: '0.85rem', fontWeight: '650', color: '#475569', marginTop: '4px', lineHeight: '1.4' }}>
                    📍 {details.bookingAddress}
                  </div>
                </div>
              </div>

              {/* Price Estimation */}
              <div style={{
                borderTop: '1px solid #E2E8F0',
                paddingTop: '1.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', display: 'block' }}>Net Flat Rate</span>
                  <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Cash on Service</span>
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '900', color: '#2563EB', fontFamily: 'var(--font-display)' }}>
                  ₹{Number(details.booking.proposedPrice || 369).toFixed(2)}
                </div>
              </div>

            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button
                className="btn"
                style={{
                  background: '#2563EB',
                  color: '#ffffff',
                  fontWeight: '800',
                  fontSize: '0.95rem',
                  padding: '0.9rem 2rem',
                  borderRadius: '14px',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 8px 20px -6px rgba(37, 99, 235, 0.35)',
                  transition: 'all 0.2s ease'
                }}
                onClick={() => navigate('/customer/bookings')}
              >
                📅 View Scheduled Bookings
              </button>
              
              <button
                className="btn"
                style={{
                  background: '#ffffff',
                  color: '#475569',
                  fontWeight: '750',
                  fontSize: '0.95rem',
                  padding: '0.9rem 2rem',
                  borderRadius: '14px',
                  border: '1px solid #CBD5E1',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onClick={() => navigate('/customer/dashboard')}
              >
                🏠 Back to Dashboard
              </button>
            </div>

          </div>

        </main>
      </div>
    </div>
  );
}
