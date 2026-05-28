import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, loginWithGoogle } from '../store/slices/authSlice';

export default function Login() {
  const [activeRole, setActiveRole] = useState('patron'); // patron, service_partner, superadmin
  const [showGoogleSimulator, setShowGoogleSimulator] = useState(false);
  const [showAppleSimulator, setShowAppleSimulator] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'superadmin' || user.role === 'steward' || user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  }, [isAuthenticated, user, navigate]);

  // Handle local container role class
  useEffect(() => {
    const container = document.querySelector('.app-container');
    if (container) {
      container.className = 'app-container';
      if (activeRole === 'patron') {
        container.classList.add('role-patron');
      } else if (activeRole === 'service_partner') {
        container.classList.add('role-service_partner');
      } else {
        container.classList.add('role-admin');
      }
    }
  }, [activeRole]);

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  // Handle credential response from real Google OAuth
  const handleGoogleCredentialResponse = (response) => {
    if (response.credential) {
      console.log('Google credential response received:', response);
      dispatch(loginWithGoogle({ idToken: response.credential, role: activeRole }));
    }
  };

  useEffect(() => {
    // If the GIS SDK is loaded and client ID exists, render the real Google login button
    if (window.google && window.google.accounts && googleClientId) {
      try {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: handleGoogleCredentialResponse,
          auto_select: false
        });

        window.google.accounts.id.renderButton(
          document.getElementById('google-signin-button-container'),
          {
            theme: 'outline',
            size: 'large',
            width: 338, // Fits the card perfectly
            text: 'signin_with',
            shape: 'rectangular',
            logo_alignment: 'left'
          }
        );
      } catch (err) {
        console.error('Error rendering real Google Sign-In button:', err);
      }
    }
  }, [googleClientId, activeRole]);

  // Submit standard credentials or simulation
  const handleEmailLogin = (e) => {
    e.preventDefault();
    if (!emailInput || !passwordInput) return;
    dispatch(loginUser({ email: emailInput, password: passwordInput }));
  };

  // Google Simulation handler
  const handleSimulatedGoogleLogin = (email, password = 'password123') => {
    dispatch(loginUser({ email, password }));
    setShowGoogleSimulator(false);
  };

  // Apple Simulation handler
  const handleSimulatedAppleLogin = (email, password = 'password123') => {
    dispatch(loginUser({ email, password }));
    setShowAppleSimulator(false);
  };

  const handleAppleClick = () => {
    setShowAppleSimulator(true);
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
      
      {/* AUTH PAGES CONTAINER */}
      <div style={{
        maxWidth: '420px',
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

        {/* Welcome Text */}
        <h2 style={{ 
          fontSize: '1.8rem', 
          fontWeight: '700', 
          color: '#0F172A', 
          textAlign: 'center',
          marginBottom: '0.25rem',
          fontFamily: 'var(--font-display)'
        }}>
          Welcome Back
        </h2>
        <p style={{ 
          fontSize: '0.9rem', 
          color: '#64748B', 
          textAlign: 'center', 
          marginBottom: '2rem' 
        }}>
          Sign in to continue
        </p>

        {/* Role Segment Selector */}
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
                fontFamily: 'var(--font-sans)',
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

        {/* Social Authentication */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem', alignItems: 'center' }}>
          
          {/* Real Google Button Container */}
          <div id="google-signin-button-container" style={{ width: '100%', minHeight: '40px', display: 'flex', justifyContent: 'center' }}></div>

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
            Open Gmail / Google Account Simulator
          </button>

          {/* Continue with Apple */}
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
            Continue with Apple
          </button>
        </div>

        {/* Separator */}
        <div style={{ display: 'flex', alignItems: 'center', margin: '1.5rem 0', gap: '0.75rem' }}>
          <div style={{ flex: 1, height: '1px', background: '#E2E8F0' }} />
          <span style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase', fontWeight: '700' }}>or</span>
          <div style={{ flex: 1, height: '1px', background: '#E2E8F0' }} />
        </div>

        {/* Form Login (Direct Credentials Input) */}
        <form onSubmit={handleEmailLogin}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Email Address</label>
              <input 
                type="email" 
                placeholder="name@gmail.com" 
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
                  transition: 'border-color 0.2s',
                  minHeight: '48px'
                }}
                onFocus={(e) => e.target.style.borderColor = '#2563EB'}
                onBlur={(e) => e.target.style.borderColor = '#D1D5DB'}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Password</label>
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
                  transition: 'border-color 0.2s',
                  minHeight: '48px'
                }}
                onFocus={(e) => e.target.style.borderColor = '#2563EB'}
                onBlur={(e) => e.target.style.borderColor = '#D1D5DB'}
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
              boxShadow: '0 4px 12px rgba(37,99,235,0.2)',
              transition: 'all 0.2s ease',
              marginBottom: '1rem',
              minHeight: '48px'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            disabled={loading}
          >
            {loading ? 'Signing In...' : 'Continue with Email'}
          </button>
        </form>

        {/* Footer */}
        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem' }}>
          <span style={{ color: '#64748B' }}>Don't have an account? </span>
          <Link 
            to="/register" 
            style={{ 
              fontWeight: '700', 
              color: '#2563EB',
              textDecoration: 'none'
            }}
          >
            Sign Up
          </Link>
        </div>

      </div>

      {/* Google Login Simulator Modal */}
      {showGoogleSimulator && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
          padding: '1.5rem'
        }}>
          <div style={{
            maxWidth: '850px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '2rem',
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.2)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem'
          }} className="touch-scroller">
            
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ fontSize: '1.5rem', color: '#0F172A', fontWeight: '800', fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
                🚀 Gmail / Google Social Account Simulator
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748B', maxWidth: '600px', margin: '0 auto' }}>
                Select a test account below to simulate high-fidelity secure Google SSO login. We provide exactly two pre-configured profiles for each system role.
              </p>
            </div>

            {/* Grid Container */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '1rem',
              marginTop: '0.5rem'
            }}>
              
              {/* patron Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: '800',
                  color: '#2563EB',
                  background: '#EFF6FF',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  textAlign: 'center',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Customers / Patrons
                </div>
                
                {[
                  { name: 'Aarav Patnaik', email: 'aarav@moseva.in', initial: 'AP', desc: 'Tikiri Farm Owner' },
                  { name: 'Nisha Tripathy', email: 'nisha@moseva.in', initial: 'NT', desc: 'School Headmaster' }
                ].map((account) => (
                  <div
                    key={account.email}
                    onClick={() => handleSimulatedGoogleLogin(account.email)}
                    style={{
                      padding: '0.85rem',
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      minHeight: '64px'
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#2563EB'; e.currentTarget.style.background = '#EFF6FF'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#fff', fontSize: '0.8rem' }}>
                      {account.initial}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.name} 🛡️</div>
                      <div style={{ fontSize: '0.65rem', color: '#64748B', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.email}</div>
                      <div style={{ fontSize: '0.6rem', color: '#2563EB', fontWeight: '500', marginTop: '2px' }}>{account.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* service_partner Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: '800',
                  color: '#FF6B00',
                  background: '#FFF7ED',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  textAlign: 'center',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Service Partners
                </div>
                
                {[
                  { name: 'Rajesh Naik', email: 'rajesh@moseva.in', initial: 'RN', desc: 'Certified Electrician' },
                  { name: 'Sunita Majhi', email: 'sunita@moseva.in', initial: 'SM', desc: 'Household Sanitizer' }
                ].map((account) => (
                  <div
                    key={account.email}
                    onClick={() => handleSimulatedGoogleLogin(account.email)}
                    style={{
                      padding: '0.85rem',
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      minHeight: '64px'
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#FF6B00'; e.currentTarget.style.background = '#FFF7ED'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#FF6B00', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#fff', fontSize: '0.8rem' }}>
                      {account.initial}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.name} ⭐</div>
                      <div style={{ fontSize: '0.65rem', color: '#64748B', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.email}</div>
                      <div style={{ fontSize: '0.6rem', color: '#FF6B00', fontWeight: '500', marginTop: '2px' }}>{account.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* steward Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: '800',
                  color: '#059669',
                  background: '#ECFDF5',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  textAlign: 'center',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Stewards / Mods
                </div>
                
                {[
                  { name: 'Devendra Mohanty', email: 'devendra@moseva.in', initial: 'DM', desc: 'Rayagada Supervisor' },
                  { name: 'Gitanjali Panda', email: 'gitanjali@moseva.in', initial: 'GP', desc: 'Listings Manager' }
                ].map((account) => (
                  <div
                    key={account.email}
                    onClick={() => handleSimulatedGoogleLogin(account.email)}
                    style={{
                      padding: '0.85rem',
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      minHeight: '64px'
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#059669'; e.currentTarget.style.background = '#ECFDF5'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#fff', fontSize: '0.8rem' }}>
                      {account.initial}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.name} 👁️</div>
                      <div style={{ fontSize: '0.65rem', color: '#64748B', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.email}</div>
                      <div style={{ fontSize: '0.6rem', color: '#059669', fontWeight: '500', marginTop: '2px' }}>{account.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* superadmin Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: '800',
                  color: '#7C3AED',
                  background: '#F5F3FF',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  textAlign: 'center',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Super Admins
                </div>
                
                {[
                  { name: 'Super Admin', email: 'superadmin@moseva.com', initial: 'SA', desc: 'System Administrator' },
                  { name: 'System Admin', email: 'admin@moseva.in', initial: 'SY', desc: 'Lead Operations' }
                ].map((account) => (
                  <div
                    key={account.email}
                    onClick={() => handleSimulatedGoogleLogin(account.email)}
                    style={{
                      padding: '0.85rem',
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      minHeight: '64px'
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#7C3AED'; e.currentTarget.style.background = '#F5F3FF'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#fff', fontSize: '0.8rem' }}>
                      {account.initial}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.name} 👑</div>
                      <div style={{ fontSize: '0.65rem', color: '#64748B', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.email}</div>
                      <div style={{ fontSize: '0.6rem', color: '#7C3AED', fontWeight: '500', marginTop: '2px' }}>{account.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

            </div>

            <button 
              type="button" 
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                borderRadius: '12px', 
                marginTop: '0.75rem', 
                fontSize: '0.9rem',
                background: '#F1F5F9',
                border: '1px solid #E2E8F0',
                color: '#475569',
                cursor: 'pointer',
                fontWeight: '700',
                transition: 'var(--transition-smooth)',
                minHeight: '48px'
              }}
              onClick={() => setShowGoogleSimulator(false)}
              onMouseOver={(e) => { e.currentTarget.style.background = '#E2E8F0'; }}
              onMouseOut={(e) => { e.currentTarget.style.background = '#F1F5F9'; }}
            >
              Cancel Authorization
            </button>
          </div>
        </div>
      )}

      {/* Apple Login Simulator Modal */}
      {showAppleSimulator && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(9, 13, 22, 0.65)',
          backdropFilter: 'blur(12px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
          padding: '1.5rem'
        }}>
          <div style={{
            maxWidth: '850px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '2rem',
            background: '#090D16',
            border: '1px solid #1E293B',
            borderRadius: '24px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
            color: '#FFFFFF'
          }} className="touch-scroller">
            
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.25rem', color: '#FFFFFF' }}></div>
              <h3 style={{ fontSize: '1.5rem', color: '#FFFFFF', fontWeight: '800', fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
                Apple ID Social Account Simulator
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#94A3B8', maxWidth: '600px', margin: '0 auto' }}>
                Select an Apple ID profile below to simulate high-fidelity secure Apple Sign-In. Zero OTP required, authenticated instantly with system roles.
              </p>
            </div>

            {/* Grid Container */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '1rem',
              marginTop: '0.5rem'
            }}>
              
              {/* patron Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: '800',
                  color: '#38BDF8',
                  background: 'rgba(56, 189, 248, 0.1)',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  textAlign: 'center',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  border: '1px solid rgba(56, 189, 248, 0.2)'
                }}>
                  Customers / Patrons
                </div>
                
                {[
                  { name: 'Aarav Patnaik', email: 'aarav@moseva.in', initial: 'AP', desc: 'Tikiri Farm Owner' },
                  { name: 'Nisha Tripathy', email: 'nisha@moseva.in', initial: 'NT', desc: 'School Headmaster' }
                ].map((account) => (
                  <div
                    key={account.email}
                    onClick={() => handleSimulatedAppleLogin(account.email)}
                    style={{
                      padding: '0.85rem',
                      background: '#111827',
                      border: '1px solid #1E293B',
                      borderRadius: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      minHeight: '64px'
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#38BDF8'; e.currentTarget.style.background = '#1F2937'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#1E293B'; e.currentTarget.style.background = '#111827'; e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#38BDF8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#fff', fontSize: '0.8rem' }}>
                      {account.initial}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#FFFFFF', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.name} </div>
                      <div style={{ fontSize: '0.65rem', color: '#94A3B8', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.email}</div>
                      <div style={{ fontSize: '0.6rem', color: '#38BDF8', fontWeight: '500', marginTop: '2px' }}>{account.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* service_partner Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: '800',
                  color: '#F97316',
                  background: 'rgba(249, 115, 22, 0.1)',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  textAlign: 'center',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  border: '1px solid rgba(249, 115, 22, 0.2)'
                }}>
                  Service Partners
                </div>
                
                {[
                  { name: 'Rajesh Naik', email: 'rajesh@moseva.in', initial: 'RN', desc: 'Certified Electrician' },
                  { name: 'Sunita Majhi', email: 'sunita@moseva.in', initial: 'SM', desc: 'Household Sanitizer' }
                ].map((account) => (
                  <div
                    key={account.email}
                    onClick={() => handleSimulatedAppleLogin(account.email)}
                    style={{
                      padding: '0.85rem',
                      background: '#111827',
                      border: '1px solid #1E293B',
                      borderRadius: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      minHeight: '64px'
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#F97316'; e.currentTarget.style.background = '#1F2937'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#1E293B'; e.currentTarget.style.background = '#111827'; e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#F97316', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#fff', fontSize: '0.8rem' }}>
                      {account.initial}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#FFFFFF', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.name} </div>
                      <div style={{ fontSize: '0.65rem', color: '#94A3B8', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.email}</div>
                      <div style={{ fontSize: '0.6rem', color: '#F97316', fontWeight: '500', marginTop: '2px' }}>{account.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* steward Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: '800',
                  color: '#10B981',
                  background: 'rgba(16, 185, 129, 0.1)',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  textAlign: 'center',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  border: '1px solid rgba(16, 185, 129, 0.2)'
                }}>
                  Stewards / Mods
                </div>
                
                {[
                  { name: 'Devendra Mohanty', email: 'devendra@moseva.in', initial: 'DM', desc: 'Rayagada Supervisor' },
                  { name: 'Gitanjali Panda', email: 'gitanjali@moseva.in', initial: 'GP', desc: 'Listings Manager' }
                ].map((account) => (
                  <div
                    key={account.email}
                    onClick={() => handleSimulatedAppleLogin(account.email)}
                    style={{
                      padding: '0.85rem',
                      background: '#111827',
                      border: '1px solid #1E293B',
                      borderRadius: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      minHeight: '64px'
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#10B981'; e.currentTarget.style.background = '#1F2937'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#1E293B'; e.currentTarget.style.background = '#111827'; e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#fff', fontSize: '0.8rem' }}>
                      {account.initial}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#FFFFFF', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.name} </div>
                      <div style={{ fontSize: '0.65rem', color: '#94A3B8', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.email}</div>
                      <div style={{ fontSize: '0.6rem', color: '#10B981', fontWeight: '500', marginTop: '2px' }}>{account.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* superadmin Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: '800',
                  color: '#A855F7',
                  background: 'rgba(168, 85, 247, 0.1)',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  textAlign: 'center',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  border: '1px solid rgba(168, 85, 247, 0.2)'
                }}>
                  Super Admins
                </div>
                
                {[
                  { name: 'Super Admin', email: 'superadmin@moseva.com', initial: 'SA', desc: 'System Administrator' },
                  { name: 'System Admin', email: 'admin@moseva.in', initial: 'SY', desc: 'Lead Operations' }
                ].map((account) => (
                  <div
                    key={account.email}
                    onClick={() => handleSimulatedAppleLogin(account.email)}
                    style={{
                      padding: '0.85rem',
                      background: '#111827',
                      border: '1px solid #1E293B',
                      borderRadius: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      minHeight: '64px'
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.borderColor = '#A855F7'; e.currentTarget.style.background = '#1F2937'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#1E293B'; e.currentTarget.style.background = '#111827'; e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#A855F7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#fff', fontSize: '0.8rem' }}>
                      {account.initial}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#FFFFFF', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.name} </div>
                      <div style={{ fontSize: '0.65rem', color: '#94A3B8', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{account.email}</div>
                      <div style={{ fontSize: '0.6rem', color: '#A855F7', fontWeight: '500', marginTop: '2px' }}>{account.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

            </div>

            <button 
              type="button" 
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                borderRadius: '12px', 
                marginTop: '0.75rem', 
                fontSize: '0.9rem',
                background: '#1F2937',
                border: '1px solid #374151',
                color: '#E5E7EB',
                cursor: 'pointer',
                fontWeight: '700',
                transition: 'var(--transition-smooth)',
                minHeight: '48px'
              }}
              onClick={() => setShowAppleSimulator(false)}
              onMouseOver={(e) => { e.currentTarget.style.background = '#374151'; }}
              onMouseOut={(e) => { e.currentTarget.style.background = '#1F2937'; }}
            >
              Cancel Authorization
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
