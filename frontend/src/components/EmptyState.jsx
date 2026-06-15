import React from 'react';

export default function EmptyState({ 
  icon = '🔍', 
  title, 
  description, 
  primaryCtaText, 
  onPrimaryCtaClick, 
  secondaryCtaText, 
  onSecondaryCtaClick,
  illustrationType = 'general' // general, bookings, workers, reviews
}) {
  
  // Custom SVG illustrations for a highly premium, production-ready feel
  const renderIllustration = () => {
    switch (illustrationType) {
      case 'bookings':
        return (
          <svg width="180" height="120" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="30" y="20" width="120" height="80" rx="16" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="2" />
            <path d="M50 10V30" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" />
            <path d="M130 10V30" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" />
            <line x1="45" y1="45" x2="135" y2="45" stroke="#E2E8F0" strokeWidth="2" />
            <circle cx="60" cy="65" r="8" fill="#DBEAFE" />
            <circle cx="90" cy="65" r="8" fill="#DBEAFE" />
            <circle cx="120" cy="65" r="8" fill="#DBEAFE" />
            <circle cx="60" cy="85" r="8" fill="#DBEAFE" />
            <circle cx="90" cy="85" r="8" fill="#FFEDD5" />
            <circle cx="120" cy="85" r="8" fill="#DBEAFE" />
            <circle cx="90" cy="85" r="3" fill="#FF6B00" />
          </svg>
        );
      case 'workers':
        return (
          <svg width="180" height="120" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="90" cy="60" r="45" fill="#FFF7ED" stroke="#FFD8A8" strokeWidth="2" />
            <path d="M90 35C98.2843 35 105 41.7157 105 50C105 58.2843 98.2843 65 90 65C81.7157 65 75 58.2843 75 50C75 41.7157 81.7157 35 90 35Z" fill="#FFE8CC" stroke="#FF6B00" strokeWidth="2" />
            <path d="M60 90C60 76.1929 73.4315 65 90 65C106.569 65 120 76.1929 120 90" fill="#FFE8CC" stroke="#FF6B00" strokeWidth="2" />
            <circle cx="130" cy="40" r="10" fill="#E8F5E9" />
            <path d="M126 40L129 43L135 37" stroke="#2E7D32" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 'reviews':
        return (
          <svg width="180" height="120" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="40" y="30" width="100" height="60" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />
            <path d="M80 90L90 100L100 90" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />
            <path d="M90 90V89" stroke="#F8FAFC" strokeWidth="2" />
            <path d="M70 45L73 51.5L80 52L75 56.5L76.5 63.5L70 60L63.5 63.5L65 56.5L60 52L67 51.5L70 45Z" fill="#CBD5E1" />
            <path d="M90 45L93 51.5L100 52L95 56.5L96.5 63.5L90 60L83.5 63.5L85 56.5L80 52L87 51.5L90 45Z" fill="#CBD5E1" />
            <path d="M110 45L113 51.5L120 52L115 56.5L116.5 63.5L110 60L103.5 63.5L105 56.5L100 52L107 51.5L110 45Z" fill="#CBD5E1" />
            <line x1="55" y1="75" x2="125" y2="75" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      default:
        return (
          <svg width="180" height="120" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="90" cy="55" r="35" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />
            <rect x="75" y="40" width="30" height="30" rx="6" fill="#F1F5F9" />
            <circle cx="90" cy="55" r="5" fill="#64748B" />
          </svg>
        );
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '3rem 2rem',
      background: '#ffffff',
      border: '1px solid #E2E8F0',
      borderRadius: '24px',
      textAlign: 'center',
      boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.02)',
      width: '100%',
      boxSizing: 'border-box'
    }}>
      <div style={{ marginBottom: '1.25rem' }}>
        {renderIllustration()}
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', justifyContent: 'center', marginBottom: '0.5rem' }}>
        <span style={{ fontSize: '1.2rem' }}>{icon}</span>
        <h4 style={{ fontSize: '1.15rem', fontWeight: '850', color: '#0F172A', margin: 0, fontFamily: 'var(--font-display)' }}>
          {title}
        </h4>
      </div>

      <p style={{ 
        fontSize: '0.875rem', 
        color: '#64748B', 
        maxWidth: '320px', 
        margin: '0 0 1.5rem 0', 
        lineHeight: '1.5',
        fontWeight: '500'
      }}>
        {description}
      </p>

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {secondaryCtaText && onSecondaryCtaClick && (
          <button 
            onClick={onSecondaryCtaClick}
            className="btn btn-secondary"
            style={{ 
              padding: '0.6rem 1.25rem', 
              fontSize: '0.85rem', 
              fontWeight: '700',
              borderRadius: '10px',
              minHeight: '40px'
            }}
          >
            {secondaryCtaText}
          </button>
        )}
        
        {primaryCtaText && onPrimaryCtaClick && (
          <button 
            onClick={onPrimaryCtaClick}
            className="btn btn-primary"
            style={{ 
              padding: '0.6rem 1.25rem', 
              fontSize: '0.85rem', 
              fontWeight: '800',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
              color: '#ffffff',
              border: 'none',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.15)',
              cursor: 'pointer',
              minHeight: '40px'
            }}
          >
            {primaryCtaText}
          </button>
        )}
      </div>
    </div>
  );
}
