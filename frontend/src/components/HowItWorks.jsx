import React from 'react';

export default function HowItWorks() {
  const steps = [
    {
      step: 'Step 1',
      title: 'Select Service',
      description: 'Choose a service category and fill in your job request details.',
      icon: '🔍',
      color: '#3B82F6'
    },
    {
      step: 'Step 2',
      title: 'Choose Pro',
      description: 'Review bids, profiles, ratings, and real customer reviews.',
      icon: '👥',
      color: '#FF6B00'
    },
    {
      step: 'Step 3',
      title: 'Confirm Booking',
      description: 'Submit an escrow deposit to secure your appointment schedule.',
      icon: '📅',
      color: '#10B981'
    },
    {
      step: 'Step 4',
      title: 'Service Delivered',
      description: 'Verify the task completion, release the funds, and leave a rating.',
      icon: '🎉',
      color: '#7C3AED'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      <h3 style={{ 
        fontSize: '1.15rem', 
        fontWeight: '850', 
        color: '#0F172A', 
        fontFamily: 'var(--font-display)',
        margin: '0 0 0.25rem 0'
      }}>
        How MoSeva Works
      </h3>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        position: 'relative',
        width: '100%'
      }}>
        {steps.map((s, idx) => (
          <div 
            key={idx}
            style={{
              background: '#ffffff',
              border: '1px solid #E2E8F0',
              borderRadius: '20px',
              padding: '1.5rem 1.25rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '0.75rem',
              boxShadow: '0 2px 8px rgba(15,23,42,0.01)',
              position: 'relative'
            }}
          >
            {/* Step Counter Badge */}
            <span style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              fontSize: '0.65rem',
              fontWeight: '800',
              color: s.color,
              background: `${s.color}12`,
              padding: '2px 8px',
              borderRadius: '20px',
              textTransform: 'uppercase'
            }}>
              {s.step}
            </span>

            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: `${s.color}08`,
              border: `1.5px solid ${s.color}33`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.4rem'
            }}>
              {s.icon}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span style={{ 
                fontSize: '0.85rem', 
                fontWeight: '800', 
                color: '#0F172A',
                fontFamily: 'var(--font-display)'
              }}>
                {s.title}
              </span>
              <span style={{ 
                fontSize: '0.75rem', 
                color: '#64748B', 
                lineHeight: '1.4',
                fontWeight: '500'
              }}>
                {s.description}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
