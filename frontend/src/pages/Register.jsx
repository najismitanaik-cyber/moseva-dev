import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser, loginWithGoogle } from '../store/slices/authSlice';

export default function Register() {
  const [role, setRole] = useState('patron'); // patron, service_partner
  const [showGoogleSimulator, setShowGoogleSimulator] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [firstNameInput, setFirstNameInput] = useState('');
  const [lastNameInput, setLastNameInput] = useState('');
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  // Set local class for role
  useEffect(() => {
    const container = document.querySelector('.app-container');
    if (container) {
      container.className = 'app-container';
      if (role === 'patron') {
        container.classList.add('role-patron');
      } else {
        container.classList.add('role-service_partner');
      }
    }
  }, [role]);

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  // Handle credential response from real Google OAuth
  const handleGoogleCredentialResponse = (response) => {
    if (response.credential) {
      console.log('Google registration credential response received:', response);
      dispatch(loginWithGoogle({ idToken: response.credential, role: role }));
    }
  };

  useEffect(() => {
    // If the GIS SDK is loaded and client ID exists, render the real Google button
    if (window.google && window.google.accounts && googleClientId) {
      try {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: handleGoogleCredentialResponse,
          auto_select: false
        });

        window.google.accounts.id.renderButton(
          document.getElementById('google-signup-button-container'),
          {
            theme: 'outline',
            size: 'large',
            width: 378, // Fits the card perfectly
            text: 'signup_with',
            shape: 'rectangular',
            logo_alignment: 'left'
          }
        );
      } catch (err) {
        console.error('Error rendering real Google Sign-Up button:', err);
      }
    }
  }, [googleClientId, role]);

  const handleFormRegister = (e) => {
    e.preventDefault();
    if (!usernameInput || !emailInput || !passwordInput || !firstNameInput) return;
    dispatch(registerUser({
      username: usernameInput,
      email: emailInput,
      password: passwordInput,
      role: role,
      firstName: firstNameInput,
      lastName: lastNameInput
    }));
  };

  // Google Simulator register
  const handleSimulatedGoogleRegister = (selectedRole) => {
    const randomSuffix = Math.floor(Math.random() * 900) + 100;
    const mockUsername = `${selectedRole === 'patron' ? 'client' : 'partner'}_${randomSuffix}`;
    const mockEmail = `${mockUsername}@gmail.com`;
    const mockPassword = 'password123';
    
    dispatch(registerUser({
      username: mockUsername,
      email: mockEmail,
      password: mockPassword,
      role: selectedRole,
      firstName: selectedRole === 'patron' ? 'Client' : 'Partner',
      lastName: `${randomSuffix}`
    }));
    setShowGoogleSimulator(false);
  };

  const handleAppleClick = () => {
    alert("Apple Sign-Up is configured. Please use 'Sign Up with Google' for immediate simulation!");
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
      background: 'radial-gradient(circle at 10% 20%, rgba(37, 99, 235, 0.05) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(255, 107, 0, 0.05) 0%, transparent 40%)',
      position: 'relative'
    }}>
      
      {/* REGISTER CONTAINER CARD */}
      <div style={{
        maxWidth: '460px',
        width: '100%',
        background: '#ffffff',
        border: '1px solid #E2E8F0',
        borderRadius: '24px',
        padding: '2.5rem',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.04), 0 8px 16px -6px rgba(0, 0, 0, 0.03)',
        zIndex: 1,
        transition: 'all 0.3s ease'
      }}>
        
        {/* Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.75rem' }}>
          <img src="/logo.png" alt="MoSeva Logo" style={{ width: '38px', height: '38px', borderRadius: '8px' }} />
          <span style={{ fontSize: '1.6rem', fontWeight: '800', fontFamily: 'var(--font-display)', color: '#0F172A', letterSpacing: '-0.02em' }}>
            MoSeva
          </span>
        </div>

        {/* Text Headers */}
        <h2 style={{ 
          fontSize: '1.8rem', 
          fontWeight: '700', 
          color: '#0F172A', 
          textAlign: 'center',
          marginBottom: '0.25rem',
          fontFamily: 'var(--font-display)'
        }}>
          Create Account
        </h2>
        <p style={{ 
          fontSize: '0.9rem', 
          color: '#64748B', 
          textAlign: 'center', 
          marginBottom: '2rem' 
        }}>
          Sign up to get started
        </p>

        {/* Role Quick switch */}
        <div style={{ 
          display: 'flex', 
          background: '#F1F5F9', 
          padding: '4px', 
          borderRadius: '12px', 
          marginBottom: '1.75rem',
          border: '1px solid #E2E8F0'
        }}>
          <button 
            type="button" 
            style={{ 
              flex: 1, 
              padding: '8px 4px', 
              borderRadius: '8px', 
              border: 'none', 
              cursor: 'pointer', 
              fontSize: '0.8rem',
              fontWeight: '600',
              fontFamily: 'var(--font-sans)',
              background: role === 'patron' ? '#2563EB' : 'transparent',
              color: role === 'patron' ? '#ffffff' : '#475569',
              transition: 'all 0.2s ease'
            }}
            onClick={() => setRole('patron')}
          >
            Hire Services (Customer)
          </button>
          <button 
            type="button" 
            style={{ 
              flex: 1, 
              padding: '8px 4px', 
              borderRadius: '8px', 
              border: 'none', 
              cursor: 'pointer', 
              fontSize: '0.8rem',
              fontWeight: '600',
              fontFamily: 'var(--font-sans)',
              background: role === 'service_partner' ? '#FF6B00' : 'transparent',
              color: role === 'service_partner' ? '#ffffff' : '#475569',
              transition: 'all 0.2s ease'
            }}
            onClick={() => setRole('service_partner')}
          >
            Offer Services (Worker)
          </button>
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

        {/* Social Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem', alignItems: 'center' }}>
          
          {/* Real Google Button Container */}
          <div id="google-signup-button-container" style={{ width: '100%', minHeight: '40px', display: 'flex', justifyContent: 'center' }}></div>

          {/* Fallback Simulator / Mock Credentials option */}
          <button 
            type="button"
            style={{ 
              width: '100%', 
              background: '#F8FAFC', 
              color: '#475569', 
              border: '1px dashed #CBD5E1',
              borderRadius: '12px',
              padding: '0.65rem 1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              fontSize: '0.8rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onClick={() => setShowGoogleSimulator(true)}
            onMouseOver={(e) => { e.currentTarget.style.background = '#EFF6FF'; e.currentTarget.style.borderColor = '#2563EB'; e.currentTarget.style.color = '#2563EB'; }}
            onMouseOut={(e) => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.color = '#475569'; }}
          >
            Open Mock Account Simulator
          </button>

          <button 
            type="button"
            style={{ 
              width: '100%', 
              background: '#090D16', 
              color: '#ffffff', 
              border: 'none',
              borderRadius: '12px',
              padding: '0.75rem 1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              fontSize: '0.9rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onClick={handleAppleClick}
            onMouseOver={(e) => e.currentTarget.style.background = '#1e293b'}
            onMouseOut={(e) => e.currentTarget.style.background = '#090D16'}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M14.665 9.35c.015-2.035 1.66-3.01 1.735-3.055-1.005-1.425-2.525-1.62-3.06-1.665-1.285-.135-2.51.75-3.16.75-.65 0-1.665-.735-2.735-.715-1.41.02-2.715.82-3.44 2.08-1.46 2.54-.375 6.295 1.045 8.345.69 1 1.515 2.115 2.595 2.075 1.045-.04 1.44-.675 2.705-.675 1.26 0 1.62.675 2.715.65 1.115-.02 1.835-1.005 2.52-2 1.015-1.47 1.43-2.9 1.45-2.975-.025-.01-2.05-.785-2.07-3.13z" fill="white"/>
              <path d="M11.95 3.01c.575-.7 1.15-1.65.885-2.61-.83.08-1.84.595-2.435 1.295-.515.6-1.025 1.58-.775 2.51.93.07 1.825-.49 2.325-1.195z" fill="white"/>
            </svg>
            Sign Up with Apple
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', margin: '1.5rem 0', gap: '0.75rem' }}>
          <div style={{ flex: 1, height: '1px', background: '#E2E8F0' }} />
          <span style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase', fontWeight: '700' }}>or</span>
          <div style={{ flex: 1, height: '1px', background: '#E2E8F0' }} />
        </div>

        {/* Email form signup */}
        <form onSubmit={handleFormRegister}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>First Name</label>
                <input 
                  type="text" 
                  placeholder="John" 
                  value={firstNameInput}
                  onChange={(e) => setFirstNameInput(e.target.value)}
                  style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none' }}
                  required
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Last Name</label>
                <input 
                  type="text" 
                  placeholder="Doe" 
                  value={lastNameInput}
                  onChange={(e) => setLastNameInput(e.target.value)}
                  style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Username</label>
              <input 
                type="text" 
                placeholder="johndoe123" 
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none' }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Email Address</label>
              <input 
                type="email" 
                placeholder="johndoe@gmail.com" 
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none' }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Password</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none' }}
                required
              />
            </div>
          </div>

          <button 
            type="submit"
            style={{ 
              width: '100%', 
              background: '#2563EB', 
              color: '#ffffff', 
              border: 'none',
              borderRadius: '12px',
              padding: '0.8rem 1rem',
              fontSize: '0.95rem',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(37,99,235,0.2)',
              transition: 'all 0.2s ease',
              marginBottom: '1rem'
            }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Continue with Email'}
          </button>
        </form>

        {/* Redirect */}
        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem' }}>
          <span style={{ color: '#64748B' }}>Already have an account? </span>
          <Link 
            to="/login" 
            style={{ 
              fontWeight: '700', 
              color: '#2563EB',
              textDecoration: 'none'
            }}
          >
            Sign In
          </Link>
        </div>

      </div>

      {/* Google Simulator Modal */}
      {showGoogleSimulator && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
          padding: '1.5rem'
        }}>
          <div style={{
            maxWidth: '#380px',
            width: '100%',
            padding: '2rem',
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '20px',
            textAlign: 'center',
            boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.15)'
          }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#0F172A', fontWeight: '700' }}>Google Registration</h3>
            <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '1.5rem' }}>
              Select your desired role to dynamically register using Google:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <button 
                type="button" 
                style={{ 
                  width: '100%',
                  padding: '0.8rem', 
                  borderRadius: '10px',
                  background: '#2563EB',
                  color: '#fff',
                  border: 'none',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
                onClick={() => handleSimulatedGoogleRegister('patron')}
              >
                Register as Customer
              </button>
              
              <button 
                type="button" 
                style={{ 
                  width: '100%',
                  padding: '0.8rem', 
                  borderRadius: '10px',
                  background: '#FF6B00',
                  color: '#fff',
                  border: 'none',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
                onClick={() => handleSimulatedGoogleRegister('service_partner')}
              >
                Register as Worker
              </button>
            </div>

            <button 
              type="button" 
              style={{ 
                width: '100%', 
                padding: '0.65rem', 
                borderRadius: '10px', 
                marginTop: '1.25rem', 
                fontSize: '0.85rem',
                background: '#F1F5F9',
                border: '1px solid #E2E8F0',
                color: '#475569',
                cursor: 'pointer',
                fontWeight: '600'
              }}
              onClick={() => setShowGoogleSimulator(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
