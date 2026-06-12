import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { createBooking, fetchBookings } from '../../store/slices/bookingSlice';
import { createJob } from '../../store/slices/jobSlice';
import api from '../../services/api';

export default function BookingSchedule() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Selected worker details or defaults
  const worker = location.state?.worker || {
    userId: 2,
    name: 'Vijay Verma',
    service: 'Premium Deep Cleaning',
    rating: '4.9',
    price: '₹369',
    image: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=150&q=80',
    bio: 'Verified Specialist • 5+ years experience'
  };

  const initialSlot = location.state?.slot || '11:00 AM';

  const { user } = useSelector((state) => state.auth);

  // Booking states
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSlot, setSelectedSlot] = useState(initialSlot);
  const [addressInput, setAddressInput] = useState(
    localStorage.getItem('currentLocation') || 'Sector 15, Noida, Uttar Pradesh'
  );
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [resolvedCategoryId, setResolvedCategoryId] = useState('');

  useEffect(() => {
    api.get('/addresses')
      .then(res => {
        const list = res.data.data || [];
        const active = list.find(a => a.isSelected);
        if (active) {
          const text = `${active.addressLine}, ${active.area}, ${active.city} - ${active.pincode}`;
          setAddressInput(text);
          localStorage.setItem('currentLocation', text);
        } else if (user?.address) {
          setAddressInput(user.address);
        }
      })
      .catch(err => {
        console.error('Failed to load active address', err);
        const stored = localStorage.getItem('currentLocation');
        if (stored) {
          setAddressInput(stored);
        }
      });
  }, [user]);

  const timeSlots = ['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM', '06:00 PM'];

  useEffect(() => {
    // Resolve dynamic category UUID from backend categories list
    api.get('/categories')
      .then(res => {
        const cats = res.data.data || [];
        if (cats.length > 0) {
          // Fallback to first matched category or find by name matching service description
          const match = cats.find(c => worker.service.toLowerCase().includes(c.name.split(' ')[0].toLowerCase())) || cats[0];
          setResolvedCategoryId(match.categoryId);
        }
      })
      .catch(err => console.error('Failed to load active categories', err));
  }, [worker.service]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const budgetAmount = parseFloat(worker.price.replace(/[^\d]/g, '')) || 369.00;
      
      const jobResult = await dispatch(createJob({
        title: `Direct Booking: ${worker.service}`,
        description: `Scheduled appointment with ${worker.name}. Date: ${selectedDate}, Time Slot: ${selectedSlot}. Instructions: ${instructions || 'None'}`,
        categoryId: resolvedCategoryId || 'f2de64b0-97ef-43ec-9a32-da2fded50f8a', // Fallback standard format UUID (Cleaning Services)
        budgetMin: budgetAmount,
        budgetMax: budgetAmount,
        locationType: 'onsite',
        location: addressInput,
        priority: 'high',
        deadline: selectedDate
      }));


      if (createJob.fulfilled.match(jobResult)) {
        const job = jobResult.payload;
        const bookingResult = await dispatch(createBooking({
          jobId: job.jobId,
          proposedPrice: budgetAmount,
          proposedTimeline: 1,
          proposalText: `Direct booking schedule. Instructions: ${instructions || 'None'}`,
          servicePartnerId: worker.userId
        }));

        if (createBooking.fulfilled.match(bookingResult)) {
          const booking = bookingResult.payload;
          localStorage.setItem('latestBooking', JSON.stringify({
            booking,
            provider: worker,
            job,
            bookingDate: selectedDate,
            bookingTime: selectedSlot,
            bookingAddress: addressInput,
            bookingInstructions: instructions
          }));
          dispatch(fetchBookings());
          navigate('/booking-confirmation');
        } else {
          alert(`Failed to establish booking record on platform: ${bookingResult.payload || 'Unknown error'}`);
        }
      } else {
        alert(`Failed to post service request gig: ${jobResult.payload || 'Unknown error'}`);
      }
    } catch (err) {
      console.error(err);
      alert('Internal platform connection timed out.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
      background: '#F8FAFC',
      minHeight: '100vh',
      textAlign: 'left',
      fontFamily: 'var(--font-sans)',
      boxSizing: 'border-box'
    }} className="animate-fade-in">
      
      {/* Navigation Top Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button 
          onClick={() => navigate(-1)}
          style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#ffffff', border: '1px solid #E2E8F0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          ←
        </button>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '850', color: '#0F172A', margin: 0, fontFamily: 'var(--font-display)' }}>
          Booking & Schedule
        </h3>
      </div>

      {/* TOP: Selected service card / Worker profile */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #E2E8F0',
        borderRadius: '24px',
        padding: '1.25rem',
        boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
        display: 'flex',
        gap: '1rem',
        alignItems: 'center'
      }}>
        <img 
          src={worker.image} 
          alt={worker.name} 
          style={{ width: '64px', height: '64px', borderRadius: '14px', objectFit: 'cover' }}
        />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '3px' }}>
          <span style={{ fontSize: '1rem', fontWeight: '800', color: '#0F172A', fontFamily: 'var(--font-display)' }}>{worker.service}</span>
          <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: '600' }}>Worker: {worker.name}</span>
          <span style={{ fontSize: '0.8rem', color: '#2563EB', fontWeight: '700' }}>★ {worker.rating} Verified</span>
        </div>
        <span style={{ fontSize: '1.15rem', fontWeight: '900', color: '#2563EB', fontFamily: 'var(--font-display)' }}>
          {worker.price}
        </span>
      </div>

      {/* MIDDLE: Calendar & Date picker + Time slots */}
      <form onSubmit={handleBookingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', flex: 1 }}>
        
        {/* Date selection card */}
        <div style={{
          background: '#ffffff',
          border: '1px solid #E2E8F0',
          borderRadius: '24px',
          padding: '1.5rem',
          boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
            Select Date & Schedule
          </h4>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Appointment Date</label>
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              required
              min={new Date().toISOString().split('T')[0]}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                border: '1px solid #CBD5E1',
                borderRadius: '12px',
                background: '#F9FAFB',
                fontSize: '0.9rem',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Available Time Slots</label>
            <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
              {timeSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '10px',
                    border: '1px solid',
                    borderColor: selectedSlot === slot ? '#2563EB' : '#E2E8F0',
                    background: selectedSlot === slot ? '#2563EB' : '#ffffff',
                    color: selectedSlot === slot ? '#ffffff' : '#475569',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* BOTTOM: Address section & Total pricing */}
        <div style={{
          background: '#ffffff',
          border: '1px solid #E2E8F0',
          borderRadius: '24px',
          padding: '1.5rem',
          boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          marginTop: 'auto'
        }}>
          <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
            Delivery Location & Summary
          </h4>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Delivery Destination Address</label>
            <input 
              type="text" 
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                border: '1px solid #CBD5E1',
                borderRadius: '12px',
                background: '#F9FAFB',
                fontSize: '0.9rem',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Staff Instructions (Optional)</label>
            <textarea 
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="E.g. Clean under the sofa, avoid using bleach..."
              rows="2"
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                border: '1px solid #CBD5E1',
                borderRadius: '12px',
                background: '#F9FAFB',
                fontSize: '0.85rem',
                outline: 'none',
                resize: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #E2E8F0',
            paddingTop: '1rem',
            marginTop: '0.5rem'
          }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block' }}>Net Estimations</span>
              <span style={{ fontSize: '0.7rem', color: '#94A3B8' }}>Aadhar secure slot checkout</span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: '950', color: '#2563EB', fontFamily: 'var(--font-display)' }}>
              {worker.price}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '1rem',
              background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '16px',
              fontSize: '1rem',
              fontWeight: '800',
              cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(37, 99, 235, 0.25)',
              transition: 'all 0.2s ease',
              minHeight: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {loading ? 'Processing Secure Slot...' : 'Confirm Booking'}
          </button>
        </div>

      </form>

    </div>
  );
}
