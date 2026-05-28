import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh',
      background: '#FFFFFF',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      alignItems: 'center',
      fontFamily: 'var(--font-sans)',
      boxSizing: 'border-box'
    }} className="animate-fade-in">
      
      {/* Soft Blue Cityscape Background */}
      <svg style={{ position: 'absolute', bottom: '30%', left: 0, width: '100%', height: '220px', opacity: 0.08, pointerEvents: 'none', zIndex: 0 }} viewBox="0 0 1200 200" fill="none" preserveAspectRatio="none">
        <path d="M0 200V120H40V140H60V90H100V150H120V110H160V140H180V80H220V150H240V100H290V160H310V120H360V200H0Z" fill="#3B82F6" />
        <path d="M360 200V130H410V150H430V100H470V160H490V120H540V150H560V90H600V160H620V110H670V170H690V130H740V200H360Z" fill="#2563EB" />
        <path d="M740 200V110H790V130H810V80H850V140H870V100H920V130H940V70H980V140H1000V90H1050V150H1070V110H1120V200H740Z" fill="#3B82F6" />
        <path d="M1120 200V140H1160V150H1180V110H1200V200H1120Z" fill="#2563EB" />
      </svg>

      {/* Top logo header */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '4rem', zIndex: 2 }}>
        <img 
          src="/logo.png" 
          alt="MoSeva Logo" 
          style={{ width: '84px', height: '84px', borderRadius: '18px', boxShadow: '0 8px 20px rgba(37, 99, 235, 0.15)', marginBottom: '1rem', animation: 'logoPulse 3s infinite ease-in-out' }} 
        />
        <h1 style={{ fontSize: '2.5rem', fontWeight: '950', fontFamily: 'var(--font-display)', margin: 0, letterSpacing: '-0.03em' }}>
          <span style={{ color: '#2563EB' }}>Mo</span>
          <span style={{ color: '#FF6B00' }}>Seva</span>
        </h1>
        <p style={{ color: '#64748B', fontSize: '0.9rem', fontWeight: '600', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '0.25rem' }}>
          Smart Household Services
        </p>
      </div>

      {/* Curved White Card section at bottom */}
      <div style={{
        background: '#ffffff',
        borderTopLeftRadius: '40px',
        borderTopRightRadius: '40px',
        boxShadow: '0 -15px 40px rgba(15, 23, 42, 0.08)',
        width: '100%',
        padding: '2.5rem 2rem 2rem 2rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        boxSizing: 'border-box',
        zIndex: 2,
        position: 'relative'
      }}>
        
        {/* Onboarding text and illustrations */}
        <div style={{ maxWidth: '440px', width: '100%', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', fontFamily: 'var(--font-display)', margin: 0 }}>
            Reliable Home Services, Instantly
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: '1.5', margin: 0 }}>
            Book trusted local specialists for residential cleaning, electrical repairs, cooking, and child care at flat, transparent pricing.
          </p>

          {/* Family sitting on sofa illustration inside the white card */}
          <div style={{ display: 'flex', justifyContent: 'center', margin: '0.5rem 0' }}>
            <img 
              src="/family_sofa.png" 
              alt="Family sitting on sofa illustration" 
              style={{ width: '100%', maxWidth: '300px', height: 'auto', display: 'block' }} 
            />
          </div>

          <button
            onClick={() => navigate('/select-role')}
            style={{
              width: '100%',
              padding: '0.95rem 1.5rem',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
              color: '#ffffff',
              border: 'none',
              fontSize: '1rem',
              fontWeight: '800',
              cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(37, 99, 235, 0.25)',
              transition: 'all 0.2s ease',
              minHeight: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              marginTop: '0.5rem'
            }}
            onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 10px 28px rgba(37, 99, 235, 0.35)'; }}
            onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(37, 99, 235, 0.25)'; }}
          >
            Get Started
            <span style={{ fontSize: '1.1rem' }}>→</span>
          </button>

          <span style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '0.5rem', display: 'block' }}>
            Terms of Service & Privacy Policy Apply
          </span>
        </div>
      </div>

      <style>{`
        @keyframes logoPulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.06); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
