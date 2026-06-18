import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { loginUser, loginWithGoogle } from '../../store/slices/authSlice';
import { auth, googleProvider } from '../../config/firebase';
import { signInWithPopup } from 'firebase/auth';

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
  const [localError, setLocalError] = useState('');

  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  const handleGoogleLogin = async () => {
    setLocalError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      dispatch(loginWithGoogle({ idToken, role: activeRole }));
    } catch (err) {
      console.error('Google Sign-In Error:', err);
      setLocalError(err.message || 'Google Sign-In failed');
    }
  };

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

        {(error || localError) && (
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
            {error || localError}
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
              marginBottom: '1rem',
              minHeight: '48px'
            }}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', margin: '1.25rem 0', color: '#94A3B8', fontSize: '0.8rem' }}>
          <div style={{ flex: 1, height: '1px', background: '#E2E8F0' }} />
          <span style={{ padding: '0 0.75rem' }}>or continue with</span>
          <div style={{ flex: 1, height: '1px', background: '#E2E8F0' }} />
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'center', width: '100%', marginBottom: '1rem', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
          
          {/* Real Firebase Google Button */}
          <button 
            type="button"
            style={{ 
              width: '340px', 
              background: '#ffffff', 
              color: '#1E2937', 
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '0.75rem 1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              fontSize: '0.9rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              minHeight: '48px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}
            onClick={handleGoogleLogin}
            onMouseOver={(e) => e.currentTarget.style.background = '#F9FAFB'}
            onMouseOut={(e) => e.currentTarget.style.background = '#ffffff'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

        </div>

        {/* Toggle sign-up */}
        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem' }}>
          <span style={{ color: '#64748B' }}>Don't have an account? </span>
          <Link 
            to="/register"
            state={{ prefilledRole: activeRole }}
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
