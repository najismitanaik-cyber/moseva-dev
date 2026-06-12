import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchBookings } from '../../store/slices/bookingSlice';
import api from '../../services/api';

export default function CustomerHome() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { bookings } = useSelector((state) => state.bookings);

  // States
  const [serviceProviders, setServiceProviders] = useState([]);
  const [trackingPercent, setTrackingPercent] = useState(45);
  const [etaTimer, setEtaTimer] = useState(8);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(localStorage.getItem('currentLocation') || 'Noida, Sector 15');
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
        setCurrentLocation(text);
        localStorage.setItem('currentLocation', text);
      }
    } catch (err) {
      console.error('Failed to fetch addresses', err);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  useEffect(() => {
    const handleEvent = () => {
      const text = localStorage.getItem('currentLocation') || 'Noida, Sector 15';
      setCurrentLocation(text);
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
      setCurrentLocation(text);
      localStorage.setItem('currentLocation', text);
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
      setCurrentLocation(text);
      localStorage.setItem('currentLocation', text);
      window.dispatchEvent(new Event('locationChanged'));

      fetchAddresses();
      setShowAddressModal(false);
    } catch (err) {
      console.error('Failed to create address', err);
      alert('Failed to save address.');
    }
  };

  useEffect(() => {
    dispatch(fetchBookings());

    // Fetch service partners (workers)
    api.get('/users?role=service_partner')
      .then(res => setServiceProviders(res.data.data || []))
      .catch(err => console.error('Failed to load pros', err));
  }, [dispatch]);

  const getFilteredPros = () => {
    const verified = serviceProviders.filter(p => p.isVerified);
    if (!currentLocation) return verified;

    const locStr = currentLocation.toLowerCase();
    
    return verified.filter(p => {
      const addr = (p.address || '').toLowerCase();
      const bio = (p.bio || '').toLowerCase();

      if (locStr.includes('rayagada') || locStr.includes('sunger') || locStr.includes('hadiguda') || locStr.includes('kashipur')) {
        return addr.includes('rayagada') || bio.includes('rayagada') || addr.includes('sunger') || bio.includes('sunger') || addr.includes('hadiguda') || bio.includes('hadiguda') || addr.includes('kashipur') || bio.includes('kashipur');
      }

      if (locStr.includes('noida') && (addr.includes('noida') || bio.includes('noida') || addr.includes('sector') || bio.includes('sector'))) {
        return true;
      }
      if (locStr.includes('delhi') && (addr.includes('delhi') || bio.includes('delhi'))) {
        return true;
      }
      if (locStr.includes('gurugram') && (addr.includes('gurugram') || bio.includes('gurugram') || addr.includes('gurgaon') || bio.includes('gurgaon'))) {
        return true;
      }

      const words = locStr.replace(/[^a-zA-Z0-9 ]/g, '').split(' ').filter(w => w.length > 3);
      if (words.length > 0 && words.some(w => addr.includes(w) || bio.includes(w))) {
        return true;
      }

      if (locStr.includes('noida') || locStr.includes('sector')) {
        return addr.includes('noida') || bio.includes('noida') || (!addr && !bio);
      }

      if (addr && (locStr.includes(addr) || addr.includes(locStr))) {
        return true;
      }

      return false;
    });
  };

  const filteredProsList = getFilteredPros();

  // Live map tracker animation
  useEffect(() => {
    const timer = setInterval(() => {
      setTrackingPercent(prev => {
        if (prev >= 100) {
          setEtaTimer(8);
          return 0;
        }
        const next = prev + 5;
        setEtaTimer(Math.max(1, Math.round(8 * (1 - next / 100))));
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Bezier coordinates
  const t = trackingPercent / 100;
  const traceX = Math.round((1 - t) * (1 - t) * 20 + 2 * (1 - t) * t * 110 + t * t * 210);
  const traceY = Math.round((1 - t) * (1 - t) * 90 + 2 * (1 - t) * t * 15 + t * t * 65);

  const exactCategories = [
    { name: 'Cleaning', icon: '🧹' },
    { name: 'Cooking', icon: '🍳' },
    { name: 'Babysitting', icon: '🍼' },
    { name: 'Elderly Care', icon: '👵' },
    { name: 'Laundry', icon: '🧺' },
    { name: 'Tutor', icon: '💻' },
    { name: 'Driver', icon: '🚗' },
    { name: 'Home Repair', icon: '🛠️' }
  ];

  const mockSpecialties = {
    'Cleaning': 'Premium Deep Cleaning',
    'Cooking': 'Gourmet Chef Cook',
    'Babysitting': 'Newborn Babysitting',
    'Elderly Care': 'Gentle Elderly Support',
    'Laundry': 'Fresh Dry Laundry',
    'Tutor': 'Private Subject Tutoring',
    'Driver': 'Safe City Chauffeur',
    'Home Repair': 'Instant Home Repair'
  };

  const mockImages = [
    'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80'
  ];

  return (
    <div style={{
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.75rem',
      background: '#F8FAFC',
      minHeight: '100vh',
      textAlign: 'left',
      fontFamily: 'var(--font-sans)',
      boxSizing: 'border-box',
      paddingBottom: '90px'
    }} className="animate-fade-in">
      
      {/* TOP HEADER: Location & Notification */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
            <span style={{ fontSize: '1.15rem' }}>
              {selectedAddress?.label === 'Home' ? '🏠' : selectedAddress?.label === 'Office' ? '🏢' : '📍'}
            </span>
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.65rem', color: '#64748B', display: 'block', fontWeight: '700', textTransform: 'uppercase' }}>
                Current Location ({selectedAddress?.label || 'Custom'})
              </span>
              <span style={{
                fontSize: '0.85rem',
                fontWeight: '800',
                color: '#0F172A',
                display: 'block',
                maxWidth: '180px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {selectedAddress ? `${selectedAddress.area}, ${selectedAddress.city}` : currentLocation}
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

        <div 
          style={{ width: '42px', height: '42px', borderRadius: '50%', background: '#FFFFFF', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}
          onClick={() => navigate('/customer/notifications')}
        >
          <span style={{ fontSize: '1.2rem' }}>🔔</span>
        </div>
      </div>

      {/* GREETING SECTION */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <h2 style={{ fontSize: '1.85rem', color: '#0F172A', fontWeight: '900', fontFamily: 'var(--font-display)', margin: 0 }}>
          Hello, {user?.firstName || 'Rohit'} 👋
        </h2>
        <p style={{ color: '#64748B', fontSize: '0.9rem', margin: 0, fontWeight: '600' }}>What service can we help you with?</p>
      </div>

      {/* SEARCH BAR */}
      <div style={{ position: 'relative', width: '100%' }}>
        <input 
          type="text" 
          placeholder="Search for household services (e.g. cleaning)..." 
          style={{
            width: '100%',
            padding: '0.85rem 1rem 0.85rem 2.5rem',
            border: '1px solid #E2E8F0',
            borderRadius: '16px',
            background: '#ffffff',
            fontSize: '0.9rem',
            outline: 'none',
            color: '#0F172A',
            boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
            boxSizing: 'border-box'
          }}
        />
        <span style={{ position: 'absolute', left: '14px', top: '13px', fontSize: '1rem', color: '#64748B' }}>🔍</span>
      </div>

      {/* PROMO BANNER */}
      <div style={{
        background: 'linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%)',
        borderRadius: '24px',
        padding: '2rem 1.75rem',
        color: '#ffffff',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        minHeight: '180px',
        boxShadow: '0 10px 25px rgba(37,99,235,0.12)'
      }}>
        <div style={{ zIndex: 2, textAlign: 'left', maxWidth: '60%' }}>
          <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.05em' }}>PROMO DISCOUNT</span>
          <h3 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#fff', margin: '8px 0 4px 0', fontFamily: 'var(--font-display)', lineHeight: '1.2' }}>
            UPTO 30% OFF
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.85)', margin: '0 0 1rem 0' }}>On residential sanitation first slots</p>
          <span style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)', color: '#fff', padding: '6px 14px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: '800', display: 'inline-block', boxShadow: '0 4px 12px rgba(37,99,235,0.2)' }}>
            Code: MOSEVA30
          </span>
        </div>
        
        {/* Plumber vector illustration on right side */}
        <div style={{
          position: 'absolute',
          right: '8px',
          bottom: '0px',
          width: '140px',
          height: '180px',
          backgroundImage: `url('https://cdni.iconscout.com/illustration/premium/thumb/plumber-doing-repairing-work-5464456-4566373.png')`,
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'bottom right',
          zIndex: 1
        }} />
      </div>

      {/* CATEGORIES GRID (Exact placement) */}
      <div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '850', color: '#0F172A', fontFamily: 'var(--font-display)', marginBottom: '0.85rem' }}>
          Service Categories
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '0.75rem'
        }} className="categories-grid-container">
          {exactCategories.map((cat, idx) => (
            <div 
              key={idx}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                background: '#ffffff',
                border: '1px solid #E2E8F0',
                borderRadius: '20px',
                padding: '1rem 0.5rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 6px rgba(15,23,42,0.01)'
              }}
              onMouseOver={(e) => { e.currentTarget.style.borderColor = '#2563EB'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseOut={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.transform = 'translateY(0)'; }}
              onClick={() => {
                // Find verified worker matching category
                const verifiedPros = serviceProviders.filter(p => p.isVerified);
                const dbPro = verifiedPros.find(p => p.bio?.toLowerCase().includes(cat.name.toLowerCase()) || p.bio?.toLowerCase().includes(cat.name.split(' ')[0].toLowerCase())) || verifiedPros[0];
                
                if (dbPro) {
                  navigate('/customer/service-details', {
                    state: {
                      worker: {
                        userId: dbPro.userId,
                        name: `${dbPro.firstName} ${dbPro.lastName || ''}`,
                        service: dbPro.bio || `${cat.name} Specialist`,
                        rating: '4.9',
                        price: '₹350',
                        image: dbPro.avatarUrl || 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=150&q=80',
                        bio: 'Steward-Verified Professional Support'
                      }
                    }
                  });
                } else {
                  alert(`No verified professionals found for ${cat.name} in your area yet. Go to admin panel or register to create one!`);
                }
              }}
            >
              <span style={{ fontSize: '1.75rem' }}>{cat.icon}</span>
              <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#1E293B', textAlign: 'center' }}>{cat.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* FEATURED PROFESSIONALS SECTION */}
      <div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '850', color: '#0F172A', fontFamily: 'var(--font-display)', marginBottom: '0.85rem' }}>
          Featured Professionals
        </h3>
        <div style={{
          display: 'flex',
          gap: '1rem',
          overflowX: 'auto',
          paddingBottom: '0.5rem',
          scrollbarWidth: 'none'
        }}>
          {filteredProsList.map((pro, idx) => {
            const name = `${pro.firstName} ${pro.lastName || ''}`;
            const service = pro.bio || 'Verified Pro Household Specialist';
            const rating = '4.9';
            const price = '₹350';
            const image = pro.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80';
            
            const resolvedPro = {
              userId: pro.userId,
              name,
              service,
              rating,
              price,
              image,
              bio: 'Steward-Verified Professional Support'
            };
            
            return (
              <div 
                key={pro.userId || idx}
                onClick={() => navigate('/customer/service-details', { state: { worker: resolvedPro } })}
                style={{
                  background: '#ffffff',
                  border: '1px solid #E2E8F0',
                  borderRadius: '20px',
                  padding: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  cursor: 'pointer',
                  flexShrink: 0,
                  width: '260px',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 6px rgba(15,23,42,0.01)'
                }}
                onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = '#2563EB'; }}
                onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = '#E2E8F0'; }}
              >
                <img 
                  src={image} 
                  alt={name} 
                  style={{ width: '48px', height: '48px', borderRadius: '12px', objectFit: 'cover' }} 
                />
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0F172A', display: 'block' }}>{name}</span>
                  <span style={{ fontSize: '0.7rem', color: '#64748B', display: 'block', marginTop: '2px' }}>{service}</span>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                    <span style={{ fontSize: '0.7rem', color: '#F59E0B', fontWeight: '700' }}>★ {rating}</span>
                    <span style={{ fontSize: '0.85rem', color: '#2563EB', fontWeight: '900' }}>{price}</span>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredProsList.length === 0 && (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#64748B', width: '100%', background: '#ffffff', border: '1px dashed #CBD5E1', borderRadius: '16px' }}>
              <span style={{ fontSize: '1.5rem', display: 'block', marginBottom: '0.5rem' }}>👥</span>
              <span style={{ fontSize: '0.8rem', fontWeight: '750', color: '#475569' }}>No verified professionals active in this location today.</span>
              <span style={{ fontSize: '0.7rem', display: 'block', marginTop: '2px', color: '#94A3B8' }}>Try adding or selecting a different service zone.</span>
            </div>
          )}
        </div>
      </div>

      {/* Extra Premium Utilities Grid (Live Map Tracker, Recent Bookings, Balance) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.25rem' }} className="customer-extra-grid">
        
        {/* Visual Live Tracker Canvas */}
        <div 
          onClick={() => navigate('/customer/live-tracking')}
          style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.25rem', display: 'flex', flexDirection: 'column', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0F172A', fontFamily: 'var(--font-display)' }}>Booking Tracking</span>
            <span style={{ background: '#EFF6FF', color: '#2563EB', fontSize: '0.55rem', padding: '2px 8px', borderRadius: '20px', fontWeight: '800', textTransform: 'uppercase' }}>
              Live
            </span>
          </div>

          <div style={{
            height: '100px',
            background: '#E0F2FE',
            borderRadius: '16px',
            border: '1px solid #BAE6FD',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '0.5rem'
          }}>
            <svg width="220" height="90" style={{ position: 'absolute', top: '10px', left: '10px' }}>
              <path d="M 20 80 Q 110 15, 200 55" fill="none" stroke="#2563EB" strokeWidth="3" strokeDasharray="5" />
              <circle cx="20" cy="80" r="5" fill="#10B981" />
              <circle cx="200" cy="55" r="5" fill="#EF4444" />
            </svg>
            <span style={{
              position: 'absolute',
              left: `${traceX}px`,
              top: `${traceY - 10}px`,
              fontSize: '1.4rem',
              transform: 'translate(-50%, -50%)',
              transition: 'left 0.8s linear, top 0.8s linear',
              zIndex: 10
            }}>
              🛵
            </span>
          </div>
          <span style={{ fontSize: '0.7rem', color: '#64748B', textAlign: 'center', fontWeight: '600' }}>
            Vijay Verma is in transit • ETA: {etaTimer} mins
          </span>
        </div>

        {/* Wallet & Quick Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '20px', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#0F172A' }}>Wallet & Payments</span>
              <span style={{ fontSize: '0.65rem', color: '#64748B', display: 'block', marginTop: '2px' }}>Coming Soon</span>
            </div>
            <span style={{ fontSize: '1.25rem' }}>💵</span>
          </div>
          <div 
            onClick={() => navigate('/customer/support')}
            style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '20px', padding: '1rem', display: 'flex', justifyBetween: 'space-between', alignItems: 'center', cursor: 'pointer' }}
          >
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#0F172A' }}>24/7 Redressal</span>
              <span style={{ fontSize: '0.65rem', color: '#64748B', display: 'block', marginTop: '2px' }}>Disputes & DPDP Support</span>
            </div>
            <span style={{ fontSize: '1.25rem' }}>💬</span>
          </div>
        </div>

      </div>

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

    </div>
  );
}
