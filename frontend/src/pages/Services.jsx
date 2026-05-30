import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Services() {
  const navigate = useNavigate();

  const servicesList = [
    {
      icon: '🧹',
      title: 'Cleaning Services',
      description: 'Residential home cleaning, deep kitchen disinfection, carpet vacuuming, sofa shampooing, and move-out sanitation support.',
      cost: 'Flat-rate hourly pricing'
    },
    {
      icon: '🍳',
      title: 'Cooking Services',
      description: 'Experienced local home chefs preparing standard family meals, specialized diet preps, and special festival delicacies.',
      cost: 'Custom package menus'
    },
    {
      icon: '👶',
      title: 'Babysitting & Childcare',
      description: 'Nannies and babysitters verified by our Stewards for educational play, feeding, evening care, and pick-up assistance.',
      cost: 'Verified hourly logs'
    },
    {
      icon: '👵',
      title: 'Elderly Care',
      description: 'Compassionate home care companions offering mobility support, medication schedules, and clinic visit accompaniments.',
      cost: 'Flexible shift pricing'
    },
    {
      icon: '🧺',
      title: 'Laundry & Washing',
      description: 'Everyday clothing washing, premium fabric ironing, dry cleaning drop-offs, folding and wardrobe organization.',
      cost: 'Flat per-kilogram rates'
    },
    {
      icon: '🚗',
      title: 'Driving & Courier Logistics',
      description: 'Licensed private drivers for daily commutes, elderly transit, local grocery package delivery, and courier logistics.',
      cost: 'Point-to-point / hourly rates'
    },
    {
      icon: '📚',
      title: 'Tutoring Services',
      description: 'Academic subjects help, primary homework guides, coding lessons, remote skill coaching, and language classes.',
      cost: 'Curricular flat rates'
    },
    {
      icon: '🛠️',
      title: 'Home Maintenance',
      description: 'Licensed professional electricians, expert plumbers, emergency carpentry adjustments, and generic repair handymen.',
      cost: 'Clear material + service rate'
    },
    {
      icon: '🪴',
      title: 'Domestic Support',
      description: 'Helpers for home gardening, general grocery shopping runs, festival decoration assistance, and general manual tasks.',
      cost: 'Convenient chore rates'
    }
  ];

  return (
    <div style={{
      padding: '3rem 1.5rem',
      maxWidth: '1100px',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '3.5rem',
      fontFamily: 'var(--font-sans)',
      textAlign: 'left'
    }} className="animate-fade-in">
      
      {/* Intro section */}
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '650px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.8rem', fontWeight: '900', letterSpacing: '-0.02em' }}>
          Explore Our <span style={{ color: 'hsl(var(--primary))' }}>Services</span>
        </h1>
        <p style={{ color: '#64748B', fontSize: '1.05rem', lineHeight: '1.6' }}>
          Browse from our extensive registry of flat-rate household solutions, executed strictly by background-verified local specialists.
        </p>
      </div>

      {/* Grid Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '2rem'
      }}>
        {servicesList.map((svc, i) => (
          <div key={i} className="glass-card" style={{
            padding: '2.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
            borderRadius: '20px',
            border: '1px solid var(--border-glass)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.02)'
          }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '14px',
              background: 'hsla(var(--primary), 0.06)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.8rem'
            }}>
              {svc.icon}
            </div>
            <div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '800', marginBottom: '0.5rem', color: '#0F172A' }}>{svc.title}</h3>
              <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: '1.6', minHeight: '68px' }}>{svc.description}</p>
            </div>
            
            <div style={{
              marginTop: 'auto',
              paddingTop: '1rem',
              borderTop: '1px solid #F1F5F9',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'hsl(var(--primary))', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {svc.cost}
              </span>
              <button 
                onClick={() => navigate('/select-role')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#475569',
                  fontWeight: '700',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                Book <span>→</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Trust banner */}
      <div className="glass-card" style={{
        padding: '3rem',
        textAlign: 'center',
        background: 'linear-gradient(135deg, hsla(var(--primary), 0.05) 0%, transparent 100%)',
        border: '1px solid var(--border-glass)',
        borderRadius: '24px'
      }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.75rem' }}>Looking for custom requirements?</h2>
        <p style={{ color: '#64748B', maxWidth: '600px', margin: '0 auto 1.5rem auto', fontSize: '0.9rem' }}>
          Publish your custom needs, set your preferred schedule, and let vetted local specialists bid on your job with zero hidden commissions.
        </p>
        <button onClick={() => navigate('/select-role')} className="btn btn-primary" style={{ padding: '0.8rem 2.2rem' }}>
          Request a Custom Job
        </button>
      </div>

    </div>
  );
}
