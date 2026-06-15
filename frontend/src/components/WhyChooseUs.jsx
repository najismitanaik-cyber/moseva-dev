import React from 'react';

export default function WhyChooseUs() {
  const points = [
    {
      title: 'Verified Professionals',
      description: 'Every partner undergoes multi-level background verification and professional checks.',
      icon: '🛡️',
      color: '#EFF6FF',
      iconColor: '#2563EB'
    },
    {
      title: 'Secure Payments',
      description: 'Payments are held securely in escrow and released only after you confirm service delivery.',
      icon: '💳',
      color: '#ECFDF5',
      iconColor: '#10B981'
    },
    {
      title: 'Real-Time Tracking',
      description: 'Know exactly when your helper will arrive with live dispatch and location tracking.',
      icon: '📍',
      color: '#FFF7ED',
      iconColor: '#FF6B00'
    },
    {
      title: 'Local Support',
      description: 'Dedicated local resolution desk handling disputes, questions, and grievance redressal.',
      icon: '📞',
      color: '#FDF2F8',
      iconColor: '#EC4899'
    },
    {
      title: 'Transparent Pricing',
      description: 'Upfront flat-rate job estimates with no surprise hidden fees or surge markups.',
      icon: '🏷️',
      color: '#F5F3FF',
      iconColor: '#7C3AED'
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
        Why Choose MoSeva
      </h3>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1rem',
        width: '100%'
      }}>
        {points.map((p, idx) => (
          <div 
            key={idx}
            style={{
              background: '#ffffff',
              border: '1px solid #E2E8F0',
              borderRadius: '20px',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: '0.75rem',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 2px 8px rgba(15,23,42,0.01)',
              textAlign: 'left'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 10px 20px -5px rgba(15,23,42,0.04)';
              e.currentTarget.style.borderColor = '#2563EB';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(15,23,42,0.01)';
              e.currentTarget.style.borderColor = '#E2E8F0';
            }}
          >
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: p.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem'
            }}>
              {p.icon}
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span style={{ 
                fontSize: '0.85rem', 
                fontWeight: '800', 
                color: '#0F172A',
                fontFamily: 'var(--font-display)' 
              }}>
                {p.title}
              </span>
              <span style={{ 
                fontSize: '0.75rem', 
                color: '#64748B', 
                lineHeight: '1.4',
                fontWeight: '500'
              }}>
                {p.description}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
