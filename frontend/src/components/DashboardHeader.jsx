import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { updateLocalRole, logoutUser } from '../store/slices/authSlice';
import api from '../services/api';

export default function DashboardHeader({ setActiveTab }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { notifications } = useSelector((state) => state.notifications);

  const isPatron = user?.role === 'patron';
  const isDashboardPage = location.pathname === '/dashboard';
  
  const getBadgeStyle = () => {
    if (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') {
      return {
        background: '#F5F3FF',
        color: '#7C3AED',
        borderColor: '#E9D5FF',
        label: 'Admin'
      };
    } else if (user?.role === 'service_partner') {
      return {
        background: '#FFF7ED',
        color: '#FF6B00',
        borderColor: '#FFD8A8',
        label: 'Worker'
      };
    } else {
      return {
        background: '#EFF6FF',
        color: '#2563EB',
        borderColor: '#BFDBFE',
        label: 'Customer'
      };
    }
  };
  const badgeStyle = getBadgeStyle();

  const [isOnline, setIsOnline] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [currentLocationText, setCurrentLocationText] = useState(localStorage.getItem('currentLocation') || 'Noida, Sector 15');
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Address form states
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrArea, setAddrArea] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPincode, setAddrPincode] = useState('');
  const [addrLat, setAddrLat] = useState(null);
  const [addrLng, setAddrLng] = useState(null);

  const fetchAddresses = async () => {
    try {
      const res = await api.get('/addresses');
      const list = res.data.data || [];
      setAddresses(list);
      const active = list.find(a => a.isSelected);
      if (active) {
        setSelectedAddress(active);
        const text = `${active.addressLine}, ${active.area}, ${active.city} - ${active.pincode}`;
        setCurrentLocationText(text);
        localStorage.setItem('currentLocation', text);
        localStorage.setItem('selectedAddressId', active.addressId);
        window.dispatchEvent(new Event('locationChanged'));
      } else if (list.length > 0) {
        setSelectedAddress(list[0]);
        const text = `${list[0].addressLine}, ${list[0].area}, ${list[0].city} - ${list[0].pincode}`;
        setCurrentLocationText(text);
        localStorage.setItem('currentLocation', text);
        localStorage.setItem('selectedAddressId', list[0].addressId);
        window.dispatchEvent(new Event('locationChanged'));
      }
    } catch (err) {
      console.error('Failed to load user addresses', err);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  useEffect(() => {
    const handleEvent = () => {
      setCurrentLocationText(localStorage.getItem('currentLocation') || 'Noida, Sector 15');
      api.get('/addresses').then(res => {
        const list = res.data.data || [];
        setAddresses(list);
        const active = list.find(a => a.isSelected);
        if (active) {
          setSelectedAddress(active);
        }
      }).catch(() => {});
    };
    window.addEventListener('locationChanged', handleEvent);
    return () => window.removeEventListener('locationChanged', handleEvent);
  }, []);

  const handleSelectSavedAddress = async (addressId) => {
    try {
      const res = await api.post(`/addresses/${addressId}/select`);
      const updated = res.data.data;
      setSelectedAddress(updated);
      const text = `${updated.addressLine}, ${updated.area}, ${updated.city} - ${updated.pincode}`;
      setCurrentLocationText(text);
      localStorage.setItem('currentLocation', text);
      localStorage.setItem('selectedAddressId', updated.addressId);
      window.dispatchEvent(new Event('locationChanged'));
      
      const listRes = await api.get('/addresses');
      setAddresses(listRes.data.data || []);
    } catch (err) {
      console.error('Failed to select address', err);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      setAddrLabel('Home');
      setAddrLine('');
      setAddrArea('');
      setAddrCity('');
      setAddrPincode('');
      setShowAddressModal(true);
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setAddrLat(latitude);
        setAddrLng(longitude);

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
          );
          const data = await response.json();

          if (data && data.address) {
            const city = data.address.city || data.address.town || data.address.village || data.address.state_district || '';
            const area = data.address.suburb || data.address.neighbourhood || data.address.road || '';
            const pincode = data.address.postcode || '';
            
            setAddrCity(city);
            setAddrArea(area);
            setAddrPincode(pincode);
            setAddrLine(data.display_name || '');
          } else {
            setAddrCity('');
            setAddrArea('');
            setAddrPincode('');
            setAddrLine('');
          }
        } catch (err) {
          console.error('Reverse geocoding failed', err);
          setAddrCity('');
          setAddrArea('');
          setAddrPincode('');
          setAddrLine('');
        } finally {
          setIsLocating(false);
          setAddrLabel('Home');
          setShowAddressModal(true);
        }
      },
      (error) => {
        console.warn('Geolocation permission denied or failed:', error);
        setIsLocating(false);
        setAddrLabel('Home');
        setAddrLine('');
        setAddrArea('');
        setAddrCity('');
        setAddrPincode('');
        setAddrLat(null);
        setAddrLng(null);
        setShowAddressModal(true);
      },
      { timeout: 8000 }
    );
  };

  const handleAddAddressSubmit = async (e) => {
    e.preventDefault();
    if (!addrLine.trim() || !addrArea.trim() || !addrCity.trim() || !addrPincode.trim()) {
      alert('Please fill out all address fields.');
      return;
    }

    try {
      const res = await api.post('/addresses', {
        label: addrLabel,
        addressLine: addrLine.trim(),
        area: addrArea.trim(),
        city: addrCity.trim(),
        pincode: addrPincode.trim(),
        latitude: addrLat,
        longitude: addrLng,
        isSelected: true
      });

      const newAddress = res.data.data;
      setSelectedAddress(newAddress);
      const text = `${newAddress.addressLine}, ${newAddress.area}, ${newAddress.city} - ${newAddress.pincode}`;
      setCurrentLocationText(text);
      localStorage.setItem('currentLocation', text);
      localStorage.setItem('selectedAddressId', newAddress.addressId);
      window.dispatchEvent(new Event('locationChanged'));

      fetchAddresses();
      setShowAddressModal(false);
    } catch (err) {
      console.error('Failed to create address', err);
      alert('Failed to save address.');
    }
  };

  const unreadNotificationsCount = notifications.filter(n => !n.isRead).length || 3;

  const roleSwitcher = (targetRole) => {
    dispatch(updateLocalRole(targetRole));
    if (targetRole === 'superadmin' || targetRole === 'admin') {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  const handleHeaderAction = (tabId) => {
    if (isDashboardPage) {
      if (setActiveTab) setActiveTab(tabId);
    } else {
      navigate('/dashboard', { state: { activeTab: tabId } });
    }
  };

  // Resolve display details
  const displayName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username : (isPatron ? 'Rohit Sharma' : 'Vijay Verma');
  const displaySub = user?.phone || (isPatron ? '+91 98765 43210' : 'Vijay Partner');

  return (
    <header style={{
      height: '70px',
      background: '#ffffff',
      borderBottom: '1px solid #E2E8F0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 2rem',
      position: 'sticky',
      top: 0,
      zIndex: 40
    }}>
      
      {/* Location Selector */}
      <div style={{ position: 'relative' }}>
        <div 
          onClick={() => setShowDropdown(!showDropdown)}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            cursor: 'pointer',
            padding: '4px 8px',
            borderRadius: '10px',
            background: showDropdown ? '#F1F5F9' : 'transparent',
            transition: 'background 0.2s ease'
          }}
        >
          <span style={{ fontSize: '1.1rem' }}>
            {selectedAddress?.label === 'Home' ? '🏠' : selectedAddress?.label === 'Office' ? '🏢' : '📍'}
          </span>
          <div style={{ textAlign: 'left' }}>
            <span style={{ fontSize: '0.65rem', color: '#64748B', display: 'block', fontWeight: '700', textTransform: 'uppercase' }}>
              Current Location ({selectedAddress?.label || 'Custom'})
            </span>
            <span style={{
              fontSize: '0.85rem',
              fontWeight: '700',
              color: '#0F172A',
              display: 'block',
              maxWidth: '180px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {selectedAddress ? `${selectedAddress.area}, ${selectedAddress.city}` : currentLocationText}
            </span>
          </div>
          <span style={{ fontSize: '0.7rem', color: '#64748B' }}>▼</span>
        </div>

        {/* Dropdown Menu */}
        {showDropdown && (
          <>
            <div 
              style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 98 }} 
              onClick={() => setShowDropdown(false)} 
            />
            <div style={{
              position: 'absolute',
              top: '45px',
              left: 0,
              width: '280px',
              background: '#ffffff',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.1)',
              padding: '0.75rem',
              zIndex: 99,
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem'
            }}>
              <button
                onClick={() => {
                  setShowDropdown(false);
                  handleUseCurrentLocation();
                }}
                disabled={isLocating}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: '#EFF6FF',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#2563EB',
                  fontSize: '0.8rem',
                  fontWeight: '750',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <span>🎯</span>
                {isLocating ? 'Detecting location...' : 'Use Current Location'}
              </button>

              <div style={{ borderTop: '1px solid #F1F5F9', margin: '4px 0' }} />

              <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase', paddingLeft: '0.5rem' }}>
                Saved Addresses
              </span>

              {addresses.map((addr) => (
                <div
                  key={addr.addressId}
                  onClick={() => {
                    handleSelectSavedAddress(addr.addressId);
                    setShowDropdown(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    background: addr.isSelected ? '#F8FAFC' : 'transparent',
                    border: addr.isSelected ? '1px solid #E2E8F0' : '1px solid transparent'
                  }}
                  onMouseOver={(e) => { if (!addr.isSelected) e.currentTarget.style.background = '#F8FAFC'; }}
                  onMouseOut={(e) => { if (!addr.isSelected) e.currentTarget.style.background = 'transparent'; }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
                    <span style={{ fontSize: '1rem' }}>
                      {addr.label === 'Home' ? '🏠' : addr.label === 'Office' ? '🏢' : '📍'}
                    </span>
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#1E293B' }}>{addr.label}</span>
                      <span style={{
                        fontSize: '0.65rem',
                        color: '#64748B',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {addr.addressLine}, {addr.area}
                      </span>
                    </div>
                  </div>
                  {addr.isSelected && <span style={{ color: '#2563EB', fontSize: '0.8rem', fontWeight: 'bold' }}>✓</span>}
                </div>
              ))}

              {addresses.length === 0 && (
                <span style={{ fontSize: '0.75rem', color: '#64748B', textAlign: 'center', display: 'block', padding: '0.5rem 0' }}>
                  No saved addresses yet.
                </span>
              )}

              <div style={{ borderTop: '1px solid #F1F5F9', margin: '4px 0' }} />

              <button
                onClick={() => {
                  setShowDropdown(false);
                  setAddrLabel('Home');
                  setAddrLine('');
                  setAddrArea('');
                  setAddrCity('');
                  setAddrPincode('');
                  setAddrLat(null);
                  setAddrLng(null);
                  setShowAddressModal(true);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  width: '100%',
                  padding: '0.6rem',
                  background: '#ffffff',
                  border: '1px dashed #CBD5E1',
                  borderRadius: '10px',
                  color: '#475569',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                <span>➕</span> Add New Address
              </button>
            </div>
          </>
        )}
      </div>

      {/* Search bar */}
      <div style={{ position: 'relative', width: '380px' }} className="header-search-desktop">
        <input 
          type="text" 
          placeholder="Search for household services..." 
          style={{
            width: '100%',
            padding: '0.6rem 1rem 0.6rem 2.25rem',
            border: '1px solid #CBD5E1',
            borderRadius: '12px',
            background: '#F8FAFC',
            fontSize: '0.85rem',
            outline: 'none',
            color: '#1E293B'
          }}
        />
        <span style={{ position: 'absolute', left: '10px', top: '9px', fontSize: '0.85rem', color: '#64748B' }}>🔍</span>
      </div>

      {/* Right Header Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        
        {/* Read-only role badge */}
        <span 
          style={{
            background: badgeStyle.background,
            color: badgeStyle.color,
            border: '1px solid',
            borderColor: badgeStyle.borderColor,
            borderRadius: '8px',
            fontSize: '0.75rem',
            fontWeight: '700',
            padding: '4px 10px',
            userSelect: 'none'
          }}
          className="quick-role-switch-badge"
        >
          Workspace: {badgeStyle.label} (Current Role: {user?.role})
        </span>

        {/* Shopping Cart Icon (Customer) or Online status bullet (Worker) */}
        {isPatron ? (
          <span style={{ fontSize: '1.2rem', cursor: 'pointer', position: 'relative' }}>
            🛒
          </span>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: isOnline ? '#10B981' : '#EF4444',
              display: 'inline-block'
            }}></span>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Online Mode</span>
            <input 
              type="checkbox" 
              checked={isOnline} 
              onChange={(e) => setIsOnline(e.target.checked)} 
              style={{ cursor: 'pointer', width: '28px', height: '14px' }}
            />
          </div>
        )}

        {/* Notifications */}
        <span 
          style={{ fontSize: '1.2rem', cursor: 'pointer', position: 'relative' }} 
          onClick={() => handleHeaderAction('notifications')}
        >
          🔔
          <span style={{
            position: 'absolute',
            top: '-5px',
            right: '-5px',
            background: '#EF4444',
            color: '#fff',
            fontSize: '0.55rem',
            borderRadius: '50%',
            width: '14px',
            height: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold'
          }}>
            {unreadNotificationsCount}
          </span>
        </span>

        {/* User Avatar & Dropdown - Now triggers the premium touch-optimized profile modal */}
        <div 
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} 
          onClick={() => setShowProfileModal(true)}
        >
          <img 
            src={user?.avatarUrl || (isPatron ? "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80" : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80")}
            alt="Avatar" 
            style={{ width: '36px', height: '36px', borderRadius: '50%', border: '2px solid #E2E8F0', objectFit: 'cover' }}
          />
          <div style={{ textAlign: 'left' }} className="header-username-desktop">
            <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#0F172A', display: 'block' }}>
              {displayName}
            </span>
            <span style={{ fontSize: '0.65rem', color: '#64748B', display: 'block' }}>
              {displaySub}
            </span>
          </div>
        </div>

      </div>

      {/* Glassmorphism Profile Modal Dialog */}
      {showProfileModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(12px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 99999,
          padding: '1.5rem'
        }} onClick={() => setShowProfileModal(false)}>
          
          <div style={{
            maxWidth: '480px',
            width: '100%',
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
            padding: '2.25rem',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '1.25rem',
            animation: 'fadeIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.15) forwards'
          }} onClick={(e) => e.stopPropagation()}>
            
            {/* Top Close Button */}
            <button 
              onClick={() => setShowProfileModal(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: '#F1F5F9',
                border: '1px solid #E2E8F0',
                color: '#64748B',
                fontSize: '1rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
                fontWeight: 'bold'
              }}
              onMouseOver={(e) => { e.currentTarget.style.background = '#E2E8F0'; e.currentTarget.style.color = '#0F172A'; }}
              onMouseOut={(e) => { e.currentTarget.style.background = '#F1F5F9'; e.currentTarget.style.color = '#64748B'; }}
            >
              ✕
            </button>

            {/* Glowing Large Profile Avatar */}
            <div style={{ position: 'relative', margin: '0.5rem 0 0 0' }}>
              <div style={{
                position: 'absolute',
                top: '-4px',
                left: '-4px',
                right: '-4px',
                bottom: '-4px',
                borderRadius: '50%',
                background: user?.role === 'service_partner' ? 'linear-gradient(135deg, #F97316, #FDBA74)' :
                            (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') ? 'linear-gradient(135deg, #7C3AED, #A78BFA)' :
                            'linear-gradient(135deg, #2563EB, #3B82F6)',
                zIndex: 1
              }} />
              <img 
                src={user?.avatarUrl || (isPatron ? "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80" : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80")}
                alt="Large Avatar" 
                style={{ 
                  width: '96px', 
                  height: '96px', 
                  borderRadius: '50%', 
                  border: '4px solid #ffffff', 
                  position: 'relative', 
                  zIndex: 2, 
                  objectFit: 'cover' 
                }}
              />
            </div>

            {/* Name and Role Title */}
            <div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#0F172A', marginBottom: '0.25rem', fontFamily: 'var(--font-display)' }}>
                {displayName}
              </h3>
              
              {/* Verified Shield Label */}
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: user?.role === 'service_partner' ? '#FFF7ED' :
                            (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') ? '#F5F3FF' :
                            '#EFF6FF',
                color: user?.role === 'service_partner' ? '#F97316' :
                       (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') ? '#7C3AED' :
                       '#2563EB',
                padding: '4px 12px',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: '700',
                marginTop: '0.25rem'
              }}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M6 1L1.5 3V6C1.5 8.78 3.42 10.74 6 11C8.58 10.74 10.5 8.78 10.5 6V3L6 1Z" fill="currentColor"/>
                  <path d="M4 6L5.25 7.25L8 4.5" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {user?.role === 'service_partner' ? 'Verified Specialist' :
                 (user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'steward') ? 'Platform Admin' :
                 'Verified Patron'}
              </div>
            </div>

            {/* Verified Bio Card */}
            <div style={{
              width: '100%',
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '1rem',
              textAlign: 'left'
            }}>
              <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#64748B', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
                Biography
              </span>
              <p style={{ fontSize: '0.825rem', color: '#334155', lineHeight: '1.4', margin: 0 }}>
                {user?.bio || 'Verified citizen of MoSeva, actively building a premium digital services marketplace ecosystem.'}
              </p>
            </div>

            {/* Profile Grid Details */}
            <div style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '0.75rem',
              textAlign: 'left'
            }}>
              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '0.65rem 0.85rem' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#94A3B8', display: 'block', textTransform: 'uppercase' }}>Username</span>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  @{user?.username || 'user'}
                </span>
              </div>
              
              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '0.65rem 0.85rem' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#94A3B8', display: 'block', textTransform: 'uppercase' }}>Phone</span>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A', display: 'block' }}>
                  {user?.phone || '+91 98765 43210'}
                </span>
              </div>

              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '0.65rem 0.85rem', gridColumn: 'span 2' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#94A3B8', display: 'block', textTransform: 'uppercase' }}>Verified Email</span>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0F172A', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.email || 'aarav@moseva.in'}
                </span>
              </div>
            </div>

            {/* Actions: Logout and Close */}
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.5rem' }}>
              <button
                onClick={() => {
                  dispatch(logoutUser());
                  setShowProfileModal(false);
                  navigate('/login');
                }}
                style={{
                  width: '100%',
                  background: 'linear-gradient(135deg, #EF4444, #DC2626)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '0.8rem 1rem',
                  fontSize: '0.9rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)',
                  transition: 'all 0.2s ease',
                  minHeight: '48px'
                }}
                onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                🚪 Logout Secure Session
              </button>
              
              <button
                onClick={() => setShowProfileModal(false)}
                style={{
                  width: '100%',
                  background: '#F1F5F9',
                  color: '#475569',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '0.75rem 1rem',
                  fontSize: '0.9rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  minHeight: '48px'
                }}
                onMouseOver={(e) => { e.currentTarget.style.background = '#E2E8F0'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = '#F1F5F9'; }}
              >
                Dismiss Profile Card
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Address Management Modal */}
      {showAddressModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100000,
          padding: '1.5rem'
        }} onClick={() => setShowAddressModal(false)}>
          <div style={{
            maxWidth: '450px',
            width: '100%',
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            boxShadow: '0 20px 40px -15px rgba(0,0,0,0.15)',
            padding: '2rem',
            position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '850', color: '#0F172A', margin: '0 0 0.5rem 0', fontFamily: 'var(--font-display)' }}>
              Add Delivery Address
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#64748B', margin: '0 0 1.5rem 0' }}>
              Save this address to your profile for faster checkout and accurate service matching.
            </p>
            
            <form onSubmit={handleAddAddressSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Address Label</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {['Home', 'Office', 'Other'].map((label) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setAddrLabel(label)}
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: addrLabel === label ? '#2563EB' : '#E2E8F0',
                        background: addrLabel === label ? '#EFF6FF' : '#ffffff',
                        color: addrLabel === label ? '#2563EB' : '#475569',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        transition: 'all 0.15s'
                      }}
                    >
                      {label === 'Home' ? '🏠 Home' : label === 'Office' ? '🏢 Office' : '📍 Other'}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Flat / House No. / Building / Street</label>
                <input 
                  type="text" 
                  placeholder="E.g. Flat 404, Silicon Towers" 
                  value={addrLine}
                  onChange={(e) => setAddrLine(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #CBD5E1',
                    borderRadius: '12px',
                    fontSize: '0.9rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Sector / Area</label>
                  <input 
                    type="text" 
                    placeholder="E.g. Sector 62" 
                    value={addrArea}
                    onChange={(e) => setAddrArea(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '1px solid #CBD5E1',
                      borderRadius: '12px',
                      fontSize: '0.9rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Pincode</label>
                  <input 
                    type="text" 
                    placeholder="E.g. 201301" 
                    value={addrPincode}
                    onChange={(e) => setAddrPincode(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '1px solid #CBD5E1',
                      borderRadius: '12px',
                      fontSize: '0.9rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>City / District</label>
                <input 
                  type="text" 
                  placeholder="E.g. Noida" 
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #CBD5E1',
                    borderRadius: '12px',
                    fontSize: '0.9rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                <button 
                  type="button" 
                  onClick={() => setShowAddressModal(false)}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    background: '#F1F5F9',
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    color: '#475569',
                    fontSize: '0.85rem',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    background: '#2563EB',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontSize: '0.85rem',
                    fontWeight: '850',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(37,99,235,0.2)'
                  }}
                >
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </header>
  );
}
