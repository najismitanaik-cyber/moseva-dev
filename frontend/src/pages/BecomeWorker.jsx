import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function BecomeWorker() {
  const navigate = useNavigate();

  const handleApplyClick = () => {
    // Navigate directly to registration prefilled as a Worker
    navigate('/register', { state: { prefilledRole: 'service_partner' } });
  };

  return (
    <div style={{
      padding: '3rem 1.5rem',
      maxWidth: '1000px',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '3.5rem',
      fontFamily: 'var(--font-sans)',
      textAlign: 'left'
    }} className="animate-fade-in">
      
      {/* Hero section */}
      <div className="glass-card" style={{
        padding: '4rem 3rem',
        borderRadius: '30px',
        background: 'linear-gradient(135deg, rgba(255, 107, 0, 0.05) 0%, rgba(255, 180, 0, 0.02) 100%)',
        border: '1px solid var(--border-glass)',
        position: 'relative',
        overflow: 'hidden',
        display: 'grid',
        gridTemplateColumns: '1.2fr 0.8fr',
        gap: '2rem',
        alignItems: 'center'
      }}>
        <div style={{ zIndex: 1 }}>
          <span style={{
            background: 'rgba(255, 107, 0, 0.1)',
            color: '#FF6B00',
            fontSize: '0.75rem',
            fontWeight: '700',
            padding: '4px 12px',
            borderRadius: '20px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            display: 'inline-block',
            marginBottom: '1rem'
          }}>
            Service Partner Program
          </span>
          <h1 style={{ fontSize: '3rem', fontWeight: '900', marginBottom: '1.25rem', letterSpacing: '-0.03em', lineHeight: '1.1' }}>
            Earn On Your <br />
            <span style={{ color: '#FF6B00' }}>Own Terms</span>
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#475569', lineHeight: '1.6', marginBottom: '1.5rem' }}>
            Join MoSeva as a verified Service Partner. Work when you want, choose your operational distance, accept preferred bookings, and keep 100% of your customer tips!
          </p>
          <button onClick={handleApplyClick} className="btn btn-primary" style={{ padding: '0.9rem 2.2rem', background: 'linear-gradient(135deg, #FF6B00 0%, #FF8800 100%)', boxShadow: '0 8px 24px rgba(255, 107, 0, 0.2)' }}>
            Start Earning Today
          </button>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', zIndex: 1 }}>
          <span style={{ fontSize: '8rem', filter: 'drop-shadow(0 10px 20px rgba(255, 107, 0, 0.15))' }}>💼</span>
        </div>
        <div style={{ position: 'absolute', bottom: '-80px', left: '-50px', width: '250px', height: '250px', borderRadius: '50%', background: 'rgba(255, 107, 0, 0.04)', filter: 'blur(50px)' }} />
      </div>

      {/* Perks block */}
      <div>
        <h2 style={{ fontSize: '2rem', fontWeight: '800', textAlign: 'center', marginBottom: '2.5rem' }}>Why Fulfill Gigs With MoSeva?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
          <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>💰</span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800' }}>Guaranteed Weekly Payouts</h3>
            <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: '1.6' }}>
              No waiting periods. All completed bookings are directly paid out to your bank account every Tuesday, including dynamic platform bonuses.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>📅</span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800' }}>Absolute Shift Autonomy</h3>
            <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: '1.6' }}>
              Toggle your Shift Availability status on your worker dashboard. Work full-time, part-time, or just weekends — it is entirely your call.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>🤝</span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800' }}>Dedicated Partner Support</h3>
            <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: '1.6' }}>
              Access 24/7 dedicated Steward assistance for address navigation, safety, customer complains, and scheduling resolution.
            </p>
          </div>
        </div>
      </div>

      {/* 3 Step onboarding explanation */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #E2E8F0',
        borderRadius: '24px',
        padding: '3rem 2rem',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.02)'
      }}>
        <h2 style={{ fontSize: '1.85rem', fontWeight: '800', textAlign: 'center', marginBottom: '2.5rem' }}>How To Get Approved</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem', textAlign: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#FFF7ED', color: '#FF6B00', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '1.1rem', border: '1px solid #FFD8A8' }}>1</div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '800' }}>Submit Application</h4>
            <p style={{ fontSize: '0.8rem', color: '#64748B', lineHeight: '1.5' }}>Sign up online and supply your personal details, service operational category, experience, and ID proof.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#FFF7ED', color: '#FF6B00', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '1.1rem', border: '1px solid #FFD8A8' }}>2</div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '800' }}>Steward Verification</h4>
            <p style={{ fontSize: '0.8rem', color: '#64748B', lineHeight: '1.5' }}>Our operations Stewards audit your identity details and background check in 24-48 business hours.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#FFF7ED', color: '#FF6B00', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '1.1rem', border: '1px solid #FFD8A8' }}>3</div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '800' }}>Start Accepting Jobs!</h4>
            <p style={{ fontSize: '0.8rem', color: '#64748B', lineHeight: '1.5' }}>Once verified, log into your orange worker dashboard to explore nearby bookings and instantly start earning.</p>
          </div>
        </div>
      </div>

      {/* CTA bottom */}
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: '800' }}>Ready to partner with MoSeva?</h2>
        <p style={{ color: '#64748B', fontSize: '0.9rem', maxWidth: '500px' }}>Apply in 5 minutes. All you need is a valid government ID, a profile photo, and operational tools!</p>
        <button onClick={handleApplyClick} className="btn btn-primary" style={{ padding: '0.9rem 2.5rem', background: 'linear-gradient(135deg, #FF6B00 0%, #FF8800 100%)', fontSize: '1rem', fontWeight: '800', boxShadow: '0 8px 24px rgba(255, 107, 0, 0.2)' }}>
          Create Worker Account Now
        </button>
      </div>

    </div>
  );
}
