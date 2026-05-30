import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function LiveTracking() {
  const navigate = useNavigate();
  const location = useLocation();

  const worker = location.state?.worker || {
    name: 'Vijay Verma',
    image: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=150&q=80',
    service: 'Premium Deep Cleaning'
  };

  const [trackingPercent, setTrackingPercent] = useState(45);
  const [etaTimer, setEtaTimer] = useState(8);

  useEffect(() => {
    const timer = setInterval(() => {
      setTrackingPercent(prev => {
        if (prev >= 100) {
          setEtaTimer(8);
          return 0;
        }
        const next = prev + 5;
        setEtaTimer(Math.max(1, Math.round(8 * (1 - next / 100))));
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const t = trackingPercent / 100;
  const traceX = Math.round((1 - t) * (1 - t) * 30 + 2 * (1 - t) * t * 160 + t * t * 290);
  const traceY = Math.round((1 - t) * (1 - t) * 110 + 2 * (1 - t) * t * 20 + t * t * 85);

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
      
      {/* Top Navigation Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button 
          onClick={() => navigate('/customer/dashboard')}
          style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#ffffff', border: '1px solid #E2E8F0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          ←
        </button>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '850', color: '#0F172A', margin: 0, fontFamily: 'var(--font-display)' }}>
          Live Tracking
        </h3>
      </div>

      {/* TOP: Worker On The Way & ETA Section */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #E2E8F0',
        borderRadius: '24px',
        padding: '1.5rem',
        boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.25rem'
      }}>
        <span style={{ fontSize: '1.35rem', fontWeight: '900', color: '#0F172A', fontFamily: 'var(--font-display)' }}>
          Worker On The Way
        </span>
        <p style={{ fontSize: '0.85rem', color: '#64748B', margin: '4px 0 0 0', fontWeight: '600' }}>
          {worker.name} is arriving at Noida Sector 15.
        </p>
        <div style={{
          display: 'inline-flex',
          alignSelf: 'center',
          background: '#EFF6FF',
          color: '#2563EB',
          fontSize: '0.8rem',
          padding: '6px 14px',
          borderRadius: '999px',
          fontWeight: '800',
          marginTop: '0.5rem'
        }}>
          ⏱ ETA: {etaTimer} Mins Remaining
        </div>
      </div>

      {/* CENTER: Map Card & Blue Route Path */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #E2E8F0',
        borderRadius: '24px',
        padding: '1rem',
        boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        minHeight: '260px'
      }}>
        
        {/* Soft blue map backdrop */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: '#E0F2FE',
          zIndex: 1
        }} />

        {/* City map routes SVG */}
        <svg style={{ position: 'absolute', width: '100%', height: '100%', top: 0, left: 0, zIndex: 2 }}>
          {/* Roads grid backdrop */}
          <line x1="20" y1="0" x2="20" y2="300" stroke="rgba(255,255,255,0.4)" strokeWidth="12" />
          <line x1="160" y1="0" x2="160" y2="300" stroke="rgba(255,255,255,0.4)" strokeWidth="12" />
          <line x1="300" y1="0" x2="300" y2="300" stroke="rgba(255,255,255,0.4)" strokeWidth="12" />
          <line x1="0" y1="110" x2="400" y2="110" stroke="rgba(255,255,255,0.4)" strokeWidth="12" />
          <line x1="0" y1="200" x2="400" y2="200" stroke="rgba(255,255,255,0.4)" strokeWidth="12" />
          
          {/* Route path */}
          <path d="M 30 110 Q 160 20, 290 85" fill="none" stroke="#2563EB" strokeWidth="6" strokeDasharray="8" />
          
          {/* Start and End nodes */}
          <circle cx="30" cy="110" r="10" fill="#10B981" stroke="#ffffff" strokeWidth="2" />
          <circle cx="290" cy="85" r="10" fill="#EF4444" stroke="#ffffff" strokeWidth="2" />
        </svg>

        {/* Scooter rider indicator */}
        <span style={{
          position: 'absolute',
          left: `${traceX}px`,
          top: `${traceY}px`,
          fontSize: '2rem',
          transform: 'translate(-50%, -50%)',
          transition: 'left 0.9s linear, top 0.9s linear',
          zIndex: 10
        }}>
          🛵
        </span>

        {/* Floating map controls */}
        <div style={{ position: 'absolute', bottom: '1.25rem', left: '1.25rem', zIndex: 12, background: 'rgba(255,255,255,0.9)', padding: '6px 12px', borderRadius: '12px', fontSize: '0.65rem', fontWeight: '800', border: '1px solid #BAE6FD', color: '#0369A1' }}>
          📍 Sect. 15 Transit Center
        </div>
      </div>

      {/* BOTTOM: Worker Mini Profile & Actions */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #E2E8F0',
        borderRadius: '24px',
        padding: '1.25rem',
        boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem'
      }}>
        <img 
          src={worker.image} 
          alt={worker.name} 
          style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #E2E8F0' }} 
        />
        <div style={{ flex: 1 }}>
          <span style={{ fontSize: '0.9rem', fontWeight: '850', color: '#0F172A', display: 'block' }}>
            {worker.name}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', marginTop: '2px' }}>
            ⭐ 4.9 • Aadhar Verified
          </span>
        </div>
        
        {/* Buttons: Call & Chat */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#2563EB', color: '#ffffff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', boxShadow: '0 4px 10px rgba(37,99,235,0.15)' }} 
            onClick={() => alert("Connecting direct voice channel...")}
          >
            📞
          </button>
          <button 
            style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#F1F5F9', color: '#0F172A', border: '1px solid #E2E8F0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }} 
            onClick={() => navigate('/chat')}
          >
            💬
          </button>
        </div>
      </div>

    </div>
  );
}
