import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function AboutUs() {
  const navigate = useNavigate();

  return (
    <div style={{
      padding: '3rem 1.5rem',
      maxWidth: '1000px',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '3rem',
      fontFamily: 'var(--font-sans)',
      textAlign: 'left'
    }} className="animate-fade-in">
      
      {/* Hero section */}
      <div className="glass-card" style={{
        padding: '3.5rem',
        borderRadius: '30px',
        background: 'linear-gradient(135deg, hsla(var(--primary), 0.05) 0%, hsla(var(--accent), 0.02) 100%)',
        border: '1px solid var(--border-glass)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', borderRadius: '50%', background: 'hsla(var(--primary), 0.08)', filter: 'blur(40px)' }} />
        <h1 style={{ fontSize: '3rem', fontWeight: '900', marginBottom: '1.25rem', letterSpacing: '-0.03em' }}>
          Our Story & <span style={{ color: 'hsl(var(--primary))' }}>Mission</span>
        </h1>
        <p style={{ fontSize: '1.2rem', color: '#475569', lineHeight: '1.7', maxWidth: '750px' }}>
          MoSeva was founded in 2026 with a bold vision: to simplify local household services through intelligent matching, transparent flat-rate pricing, and rigorous background verification. We enable seamless connections between busy patrons and verified local service professionals.
        </p>
      </div>

      {/* Core Values */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
        <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <span style={{ fontSize: '2.5rem' }}>🛡️</span>
          <h3 style={{ fontSize: '1.35rem', fontWeight: '800' }}>Rigorous Verification</h3>
          <p style={{ fontSize: '0.9rem', color: '#64748B', lineHeight: '1.6' }}>
            Every worker on MoSeva goes through exhaustive ID auditing, manual Steward reviews, and background validation before being active on the platform.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <span style={{ fontSize: '2.5rem' }}>⚡</span>
          <h3 style={{ fontSize: '1.35rem', fontWeight: '800' }}>Smart Orchestration</h3>
          <p style={{ fontSize: '0.9rem', color: '#64748B', lineHeight: '1.6' }}>
            From booking to real-time coordination and feedback, our automated routing engine manages statuses in real-time, eliminating friction.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <span style={{ fontSize: '2.5rem' }}>💎</span>
          <h3 style={{ fontSize: '1.35rem', fontWeight: '800' }}>Harmonious Economics</h3>
          <p style={{ fontSize: '0.9rem', color: '#64748B', lineHeight: '1.6' }}>
            We believe in fair wages for our service partners and transparent, competitive flat rates for our clients, creating mutual value.
          </p>
        </div>
      </div>

      {/* Stats block */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '1.5rem',
        background: '#ffffff',
        border: '1px solid #E2E8F0',
        borderRadius: '24px',
        padding: '2.5rem 1.5rem',
        textAlign: 'center',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.02)'
      }}>
        <div>
          <div style={{ fontSize: '2.2rem', fontWeight: '900', color: 'hsl(var(--primary))' }}>10k+</div>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', marginTop: '0.25rem' }}>Completed Jobs</div>
        </div>
        <div>
          <div style={{ fontSize: '2.2rem', fontWeight: '900', color: 'hsl(var(--primary))' }}>99.4%</div>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', marginTop: '0.25rem' }}>Satisfaction Rate</div>
        </div>
        <div>
          <div style={{ fontSize: '2.2rem', fontWeight: '900', color: 'hsl(var(--primary))' }}>500+</div>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', marginTop: '0.25rem' }}>Verified Partners</div>
        </div>
        <div>
          <div style={{ fontSize: '2.2rem', fontWeight: '900', color: 'hsl(var(--primary))' }}>15 Min</div>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', marginTop: '0.25rem' }}>Average Response</div>
        </div>
      </div>

      {/* CTA section */}
      <div className="glass-card" style={{
        padding: '3rem',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.5rem',
        border: '1px solid var(--border-glass)'
      }}>
        <h2 style={{ fontSize: '2rem', fontWeight: '800' }}>Ready to experience MoSeva?</h2>
        <p style={{ color: '#64748B', maxWidth: '500px', margin: '0 auto', fontSize: '0.95rem' }}>
          Join thousands of satisfied households booking trusted, flat-rate professionals, or apply today as a service partner!
        </p>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate('/select-role')} className="btn btn-primary" style={{ padding: '0.8rem 2rem' }}>
            Get Started Now
          </button>
          <button onClick={() => navigate('/contact')} className="btn btn-secondary" style={{ padding: '0.8rem 2rem' }}>
            Contact Support
          </button>
        </div>
      </div>

    </div>
  );
}
