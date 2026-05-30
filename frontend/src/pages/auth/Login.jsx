import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { loginUser } from '../../store/slices/authSlice';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Pick up pre-filled role from onboarding
  const [activeRole, setActiveRole] = useState(() => {
    if (location.state && location.state.prefilledRole) {
      return location.state.prefilledRole;
    }
    return 'patron'; // patron (Customer), service_partner (Worker), superadmin (Admin)
  });

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  
  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  // Submit standard credentials (email or phone)
  const handleEmailLogin = (e) => {
    e.preventDefault();
    if (!emailInput || !passwordInput) return;
    // Dispatch login. The backend will check email OR phone automatically
    dispatch(loginUser({ email: emailInput, password: passwordInput }));
  };


  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      flex: 1,
      padding: '3rem 1.5rem',
      minHeight: '85vh',
      background: activeRole === 'patron' ? 
        'radial-gradient(circle at 10% 20%, rgba(37, 99, 235, 0.05) 0%, transparent 40%)' : 
        activeRole === 'service_partner' ? 
        'radial-gradient(circle at 10% 20%, rgba(255, 107, 0, 0.05) 0%, transparent 40%)' :
        'radial-gradient(circle at 10% 20%, rgba(124, 58, 237, 0.05) 0%, transparent 40%)',
      position: 'relative',
      fontFamily: 'var(--font-sans)',
      transition: 'background 0.5s ease'
    }}>
      
      {/* Container Card */}
      <div style={{
        maxWidth: '420px',
        width: '100%',
        background: '#ffffff',
        border: '1px solid #E2E8F0',
        borderRadius: '24px',
        padding: '2.5rem',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.03), 0 8px 16px -6px rgba(0, 0, 0, 0.02)',
        zIndex: 1
      }}>
        
        {/* Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
          <img src="/logo.png" alt="MoSeva Logo" style={{ width: '38px', height: '38px', borderRadius: '8px', objectFit: 'contain' }} />
          <span style={{ 
            fontFamily: "'Poppins', sans-serif", 
            fontWeight: 800, 
            fontSize: '1.5rem', 
            letterSpacing: '-0.03em',
            display: 'flex',
            gap: '1px'
          }}>
            <span style={{ color: '#2563EB' }}>Mo</span>
            <span style={{ color: '#F97316' }}>Seva</span>
          </span>
        </div>

        {/* Welcome Text */}
        <h2 style={{ 
          fontSize: '1.6rem', 
          fontWeight: '800', 
          color: '#0F172A', 
          textAlign: 'center',
          marginBottom: '0.25rem',
          fontFamily: 'var(--font-display)'
        }}>
          Welcome Back
        </h2>
        <p style={{ 
          fontSize: '0.85rem', 
          color: '#64748B', 
          textAlign: 'center', 
          marginBottom: '1.75rem' 
        }}>
          Please enter your credentials to log in.
        </p>

        {/* Selected Role Segment Pill */}
        <div style={{ 
          display: 'flex', 
          background: '#F1F5F9', 
          padding: '4px', 
          borderRadius: '12px', 
          marginBottom: '1.75rem',
          border: '1px solid #E2E8F0'
        }}>
          {['patron', 'service_partner', 'superadmin'].map((roleType) => (
            <button 
              key={roleType}
              type="button" 
              style={{ 
                flex: 1, 
                padding: '8px 4px', 
                borderRadius: '8px', 
                border: 'none', 
                cursor: 'pointer', 
                fontSize: '0.8rem',
                fontWeight: '600',
                background: activeRole === roleType ? 
                  (roleType === 'patron' ? '#2563EB' : roleType === 'service_partner' ? '#FF6B00' : '#7C3AED') : 
                  'transparent',
                color: activeRole === roleType ? '#ffffff' : '#475569',
                transition: 'all 0.2s ease'
              }}
              onClick={() => setActiveRole(roleType)}
            >
              {roleType === 'patron' ? 'Customer' : roleType === 'service_partner' ? 'Worker' : 'Admin'}
            </button>
          ))}
        </div>

        {error && (
          <div style={{
            background: '#FEE2E2',
            color: '#991B1B',
            padding: '0.75rem 1rem',
            borderRadius: '10px',
            fontSize: '0.8rem',
            fontWeight: '600',
            marginBottom: '1.25rem',
            textAlign: 'center',
            border: '1px solid #FCA5A5'
          }}>
            {error}
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleEmailLogin}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
                Email or Phone Number
              </label>
              <input 
                type="text" 
                placeholder="name@gmail.com or 9876543210" 
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '0.75rem 1rem', 
                  borderRadius: '10px', 
                  border: '1px solid #D1D5DB',
                  background: '#F9FAFB',
                  color: '#1F2937',
                  fontSize: '0.9rem',
                  outline: 'none',
                  minHeight: '48px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
                Password
              </label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '0.75rem 1rem', 
                  borderRadius: '10px', 
                  border: '1px solid #D1D5DB',
                  background: '#F9FAFB',
                  color: '#1F2937',
                  fontSize: '0.9rem',
                  outline: 'none',
                  minHeight: '48px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          <button 
            type="submit"
            style={{ 
              width: '100%', 
              background: activeRole === 'patron' ? '#2563EB' : activeRole === 'service_partner' ? '#FF6B00' : '#7C3AED', 
              color: '#ffffff', 
              border: 'none',
              borderRadius: '12px',
              padding: '0.8rem 1rem',
              fontSize: '0.95rem',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              transition: 'all 0.2s ease',
              marginBottom: '1.25rem',
              minHeight: '48px'
            }}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* Toggle sign-up */}
        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem' }}>
          <span style={{ color: '#64748B' }}>Don't have an account? </span>
          <Link 
            to="/register" 
            style={{ 
              fontWeight: '700', 
              color: activeRole === 'patron' ? '#2563EB' : activeRole === 'service_partner' ? '#FF6B00' : '#7C3AED',
              textDecoration: 'none'
            }}
          >
            Sign Up
          </Link>
        </div>

        {/* Terms & Conditions text at bottom */}
        <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.7rem', color: '#94A3B8', lineHeight: '1.4' }}>
          By continuing, you agree to MoSeva's <span style={{ textDecoration: 'underline', cursor: 'pointer' }}>Terms of Service</span> and <span style={{ textDecoration: 'underline', cursor: 'pointer' }}>Privacy Policy</span>.
        </div>

      </div>



    </div>
  );
}
