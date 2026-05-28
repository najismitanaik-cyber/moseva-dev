import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function RoleSelection() {
  const navigate = useNavigate();

  const handleRoleSelect = (role) => {
    // Navigate to Login/Signup carrying the selected role pre-filled
    navigate('/login', { state: { prefilledRole: role } });
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '90vh',
      padding: '3rem 1.5rem',
      background: 'radial-gradient(circle at 10% 25%, rgba(37, 99, 235, 0.06) 0%, transparent 40%), radial-gradient(circle at 90% 75%, rgba(255, 107, 0, 0.06) 0%, transparent 40%), radial-gradient(circle at center, rgba(124, 58, 237, 0.04) 0%, transparent 50%)',
      fontFamily: 'var(--font-sans)'
    }} className="animate-fade-in">
      
      <div style={{
        maxWidth: '750px',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: '2.5rem',
        alignItems: 'center'
      }}>
        
        {/* Title Deck */}
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <h2 style={{
            fontSize: '2rem',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            color: '#0F172A',
            letterSpacing: '-0.02em'
          }}>
            Choose Your Platform Profile
          </h2>
          <p style={{
            fontSize: '0.95rem',
            color: '#64748B',
            fontWeight: '500',
            maxWidth: '460px',
            margin: '0 auto'
          }}>
            To customize your dashboards and experience, please select how you will interact with the MoSeva system today.
          </p>
        </div>

        {/* 3 Grid Columns (Role Cards) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1.5rem',
          width: '100%'
        }}>
          
          {/* Card 1: Customer (Blue) */}
          <div
            onClick={() => handleRoleSelect('patron')}
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '24px',
              padding: '2rem 1.5rem',
              textAlign: 'center',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1.25rem',
              boxShadow: '0 8px 30px rgba(0,0,0,0.02)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = '#2563EB';
              e.currentTarget.style.boxShadow = '0 15px 35px rgba(37,99,235,0.08)';
              e.currentTarget.style.transform = 'translateY(-6px)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = '#E2E8F0';
              e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.02)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '16px',
              background: '#EFF6FF',
              color: '#2563EB',
              fontSize: '1.8rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              🛍️
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: '#0F172A', fontWeight: '700', marginBottom: '0.25rem' }}>Customer</h3>
              <p style={{ fontSize: '0.8rem', color: '#64748B', lineHeight: '1.4' }}>
                I want to hire household pros for cleaning, cooking, driving or home maintenance.
              </p>
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#2563EB', marginTop: 'auto' }}>
              Select Customer →
            </span>
          </div>

          {/* Card 2: Worker (Orange) */}
          <div
            onClick={() => handleRoleSelect('service_partner')}
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '24px',
              padding: '2rem 1.5rem',
              textAlign: 'center',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1.25rem',
              boxShadow: '0 8px 30px rgba(0,0,0,0.02)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = '#FF6B00';
              e.currentTarget.style.boxShadow = '0 15px 35px rgba(255,107,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-6px)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = '#E2E8F0';
              e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.02)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '16px',
              background: '#FFF7ED',
              color: '#FF6B00',
              fontSize: '1.8rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              💼
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: '#0F172A', fontWeight: '700', marginBottom: '0.25rem' }}>Worker / Partner</h3>
              <p style={{ fontSize: '0.8rem', color: '#64748B', lineHeight: '1.4' }}>
                I want to fulfill jobs, accept bookings, manage schedules and track my platform earnings.
              </p>
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#FF6B00', marginTop: 'auto' }}>
              Select Worker →
            </span>
          </div>

          {/* Card 3: Admin (Purple) */}
          <div
            onClick={() => handleRoleSelect('superadmin')}
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '24px',
              padding: '2rem 1.5rem',
              textAlign: 'center',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1.25rem',
              boxShadow: '0 8px 30px rgba(0,0,0,0.02)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = '#7C3AED';
              e.currentTarget.style.boxShadow = '0 15px 35px rgba(124,58,237,0.08)';
              e.currentTarget.style.transform = 'translateY(-6px)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = '#E2E8F0';
              e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.02)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '16px',
              background: '#F5F3FF',
              color: '#7C3AED',
              fontSize: '1.8rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              🛡️
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: '#0F172A', fontWeight: '700', marginBottom: '0.25rem' }}>Admin / steward</h3>
              <p style={{ fontSize: '0.8rem', color: '#64748B', lineHeight: '1.4' }}>
                I am an operations manager auditing users, resolving complaints and checking platform metrics.
              </p>
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#7C3AED', marginTop: 'auto' }}>
              Select Admin →
            </span>
          </div>

        </div>

        {/* Back navigation */}
        <button
          onClick={() => navigate('/')}
          style={{
            background: 'none',
            border: 'none',
            color: '#64748B',
            fontSize: '0.85rem',
            fontWeight: '600',
            cursor: 'pointer',
            marginTop: '1rem',
            textDecoration: 'underline'
          }}
        >
          ← Back to Welcome Onboarding
        </button>

      </div>
    </div>
  );
}
