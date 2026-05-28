import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function ServiceDetails() {
  const navigate = useNavigate();
  const location = useLocation();

  // Selected worker details or defaults
  const worker = location.state?.worker || {
    name: 'Vijay Verma',
    service: 'Premium Deep Cleaning',
    rating: '4.9',
    price: '₹369',
    image: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=150&q=80',
    bio: 'Verified Specialist • 5+ years experience'
  };

  const timeSlots = ['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM', '06:00 PM'];
  const [selectedSlot, setSelectedSlot] = useState('11:00 AM');

  return (
    <div style={{
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem',
      background: '#F8FAFC',
      minHeight: '100vh',
      textAlign: 'left',
      fontFamily: 'var(--font-sans)',
      boxSizing: 'border-box'
    }} className="animate-fade-in">
      
      {/* Top Bar Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button 
          onClick={() => navigate(-1)}
          style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#ffffff', border: '1px solid #E2E8F0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          ←
        </button>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '850', color: '#0F172A', margin: 0, fontFamily: 'var(--font-display)' }}>
          Service Details
        </h3>
      </div>

      {/* TOP Section: Worker details card */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #E2E8F0',
        borderRadius: '24px',
        padding: '1.5rem',
        boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
        display: 'flex',
        gap: '1.25rem',
        alignItems: 'center'
      }}>
        <img 
          src={worker.image} 
          alt={worker.name} 
          style={{ width: '80px', height: '80px', borderRadius: '18px', objectFit: 'cover', border: '1px solid #E2E8F0' }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          <span style={{ fontSize: '1.2rem', fontWeight: '850', color: '#0F172A', fontFamily: 'var(--font-display)' }}>
            {worker.name}
          </span>
          <span style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: '600' }}>
            {worker.service}
          </span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
            <span style={{ fontSize: '0.8rem', color: '#2563EB', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '3px' }}>
              ⭐ {worker.rating}
            </span>
            <span style={{ fontSize: '1.15rem', color: '#2563EB', fontWeight: '900', fontFamily: 'var(--font-display)' }}>
              {worker.price}
            </span>
          </div>
        </div>
      </div>

      {/* MIDDLE Section: Bullet Checklist */}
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
        <h4 style={{ fontSize: '0.9rem', fontWeight: '800', color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
          Why Book this Specialist?
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[
            { title: 'Background Verified', desc: 'Aadhar records & police clearance authenticated.' },
            { title: 'Trained Professional', desc: 'Certified specialist with 5+ years of verified service.' },
            { title: 'Satisfaction Guaranteed', desc: 'Full damage coverage and instant free redo if unsatisfied.' }
          ].map((item, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold', marginTop: '2px' }}>
                ✓
              </span>
              <div>
                <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#1E293B', display: 'block' }}>{item.title}</span>
                <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', marginTop: '2px' }}>{item.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* TIME SLOT SELECTOR */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <h4 style={{ fontSize: '0.9rem', fontWeight: '800', color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
          Select A Time Slot
        </h4>
        <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
          {timeSlots.map((slot) => (
            <button
              key={slot}
              onClick={() => setSelectedSlot(slot)}
              style={{
                padding: '10px 18px',
                borderRadius: '999px',
                border: '1px solid',
                borderColor: selectedSlot === slot ? '#2563EB' : '#E2E8F0',
                background: selectedSlot === slot ? '#2563EB' : '#ffffff',
                color: selectedSlot === slot ? '#ffffff' : '#475569',
                fontSize: '0.8rem',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                flexShrink: 0
              }}
            >
              {slot}
            </button>
          ))}
        </div>
      </div>

      {/* BOTTOM Section: Large blue Book Now button */}
      <div style={{ marginTop: 'auto' }}>
        <button
          onClick={() => navigate('/customer/booking-schedule', { state: { worker, slot: selectedSlot } })}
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
            boxShadow: '0 8px 24px rgba(37, 99, 235, 0.2)',
            transition: 'all 0.2s ease',
            minHeight: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          Book Now
        </button>
      </div>

    </div>
  );
}
