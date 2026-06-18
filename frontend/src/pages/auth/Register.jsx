import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { registerUser, loginWithGoogle } from '../../store/slices/authSlice';
import { auth, googleProvider } from '../../config/firebase';
import { signInWithPopup } from 'firebase/auth';

export default function Register() {
  const location = useLocation();
  const [role, setRole] = useState(() => {
    const prefilled = location.state?.prefilledRole;
    return prefilled === 'service_partner' ? 'service_partner' : 'patron';
  });
  const [usernameInput, setUsernameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [firstNameInput, setFirstNameInput] = useState('');
  const [lastNameInput, setLastNameInput] = useState('');
  
  // Worker-specific onboarding fields
  const [serviceCategory, setServiceCategory] = useState('Cleaning Services');
  const [skills, setSkills] = useState('');
  const [experience, setExperience] = useState('');
  const [address, setAddress] = useState('');
  const [idProofUrl, setIdProofUrl] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  
  const [localError, setLocalError] = useState('');
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  const handleGoogleLogin = async () => {
    setLocalError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      dispatch(loginWithGoogle({ idToken, role: role }));
    } catch (err) {
      console.error('Google Sign-In Error:', err);
      setLocalError(err.message || 'Google Sign-In failed');
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);


  const handleFormRegister = (e) => {
    e.preventDefault();
    if (!usernameInput || !emailInput || !passwordInput || !firstNameInput) return;
    
    console.log('[Register.jsx] Selected Role:', role);
    
    const registrationData = {
      username: usernameInput,
      email: emailInput,
      phone: phoneInput,
      password: passwordInput,
      role: role,
      firstName: firstNameInput,
      lastName: lastNameInput,
      avatarUrl: role === 'service_partner' ? (avatarUrl || 'https://images.unsplash.com/photo-1521791136368-1a8beb06a131?auto=format&fit=crop&w=150&q=80') : undefined
    };
    
    if (role === 'service_partner') {
      registrationData.serviceCategory = serviceCategory;
      registrationData.skills = skills;
      registrationData.experience = experience;
      registrationData.address = address;
      registrationData.idProofUrl = idProofUrl || 'https://moseva-dev.s3.amazonaws.com/id_proofs/default-proof.pdf';
    }
    
    console.log('[Register.jsx] Signup payload being sent:', registrationData);
    dispatch(registerUser(registrationData));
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
      background: role === 'patron' ? 
        'radial-gradient(circle at 10% 20%, rgba(37, 99, 235, 0.05) 0%, transparent 40%)' : 
        'radial-gradient(circle at 10% 20%, rgba(255, 107, 0, 0.05) 0%, transparent 40%)',
      position: 'relative',
      fontFamily: 'var(--font-sans)',
      transition: 'background 0.5s ease'
    }}>
      
      {/* Container Card */}
      <div style={{
        maxWidth: role === 'service_partner' ? '640px' : '460px',
        width: '100%',
        background: '#ffffff',
        border: '1px solid #E2E8F0',
        borderRadius: '24px',
        padding: '2.5rem',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.03), 0 8px 16px -6px rgba(0, 0, 0, 0.02)',
        zIndex: 1,
        transition: 'max-width 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.15)'
      }}>
        
        {/* Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <img src="/logo.png" alt="MoSeva Logo" style={{ width: '38px', height: '38px', borderRadius: '8px' }} />
          <span style={{ fontSize: '1.6rem', fontWeight: '800', fontFamily: 'var(--font-display)', color: '#0F172A', letterSpacing: '-0.02em' }}>
            MoSeva
          </span>
        </div>

        {/* Text Headers */}
        <h2 style={{ 
          fontSize: '1.6rem', 
          fontWeight: '700', 
          color: '#0F172A', 
          textAlign: 'center',
          marginBottom: '0.25rem',
          fontFamily: 'var(--font-display)'
        }}>
          Create Account
        </h2>
        <p style={{ 
          fontSize: '0.85rem', 
          color: '#64748B', 
          textAlign: 'center', 
          marginBottom: '1.75rem' 
        }}>
          Sign up to access smart on-demand gigs
        </p>

        {/* Role Quick Selection Switch */}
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
              background: role === 'patron' ? '#2563EB' : 'transparent',
              color: role === 'patron' ? '#ffffff' : '#475569',
              transition: 'all 0.2s ease'
            }}
            onClick={() => setRole('patron')}
          >
            Customer Profile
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
              background: role === 'service_partner' ? '#FF6B00' : 'transparent',
              color: role === 'service_partner' ? '#ffffff' : '#475569',
              transition: 'all 0.2s ease'
            }}
            onClick={() => setRole('service_partner')}
          >
            Worker Profile
          </button>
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

        {/* Email Form Signup */}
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
                  style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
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
                  style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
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
                style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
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
                style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Phone Number</label>
              <input 
                type="text" 
                placeholder="9876543210" 
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Password</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                required
              />
            </div>

            {role === 'service_partner' && (
              <>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Service Category</label>
                    <select
                      value={serviceCategory}
                      onChange={(e) => setServiceCategory(e.target.value)}
                      style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                      required
                    >
                      <option value="Cleaning Services">Cleaning Services</option>
                      <option value="Cooking Services">Cooking Services</option>
                      <option value="Babysitting & Childcare">Babysitting & Childcare</option>
                      <option value="Elderly Care">Elderly Care</option>
                      <option value="Laundry & Washing">Laundry & Washing</option>
                      <option value="Driving Assistance">Driving Assistance</option>
                      <option value="Tutoring Services">Tutoring Services</option>
                      <option value="Home Maintenance">Home Maintenance</option>
                      <option value="Domestic Support Services">Domestic Support Services</option>
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Experience</label>
                    <input 
                      type="text" 
                      placeholder="e.g. 3 years" 
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Skills Description</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Deep cleaning, disinfection, carpet vacuuming" 
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Operational Address</label>
                  <textarea 
                    placeholder="Enter your complete operational address" 
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box', minHeight: '80px', resize: 'vertical' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Profile Photo URL</label>
                    <input 
                      type="text" 
                      placeholder="https://images.unsplash.com/... or blank" 
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>ID Proof URL</label>
                    <input 
                      type="text" 
                      placeholder="https://... or blank" 
                      value={idProofUrl}
                      onChange={(e) => setIdProofUrl(e.target.value)}
                      style={{ width: '100%', padding: '0.7rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          <button 
            type="submit"
            style={{ 
              width: '100%', 
              background: role === 'patron' ? '#2563EB' : '#FF6B00', 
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
            {loading ? 'Creating Account...' : 'Continue with Email'}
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

        {/* Redirect */}
        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem' }}>
          <span style={{ color: '#64748B' }}>Already have an account? </span>
          <Link 
            to="/login"
            state={{ prefilledRole: role }}
            style={{
              fontWeight: '700', 
              color: role === 'patron' ? '#2563EB' : '#FF6B00',
              textDecoration: 'none'
            }}
          >
            Sign In
          </Link>
        </div>

      </div>
    </div>
  );
}
