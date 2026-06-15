import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { fetchBookings } from '../../store/slices/bookingSlice';
import api from '../../services/api';

// Redesigned Reusable Components
import EmptyState from '../../components/EmptyState';
import WhyChooseUs from '../../components/WhyChooseUs';
import HowItWorks from '../../components/HowItWorks';

export default function CustomerHome() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { bookings } = useSelector((state) => state.bookings);

  // States
  const [serviceProviders, setServiceProviders] = useState([]);
  const [realReviews, setRealReviews] = useState([]);
  const [trackingPercent, setTrackingPercent] = useState(45);
  const [etaTimer, setEtaTimer] = useState(8);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(localStorage.getItem('currentLocation') || 'Noida, Sector 15');
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Search and Suggestions
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Promo Banner Carousel
  const [currentPromoIdx, setCurrentPromoIdx] = useState(0);

  // Address form states
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrArea, setAddrArea] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPincode, setAddrPincode] = useState('');
  const [addrLat, setAddrLat] = useState(null);
  const [addrLng, setAddrLng] = useState(null);

  const exactCategories = [
    { name: 'Cleaning', icon: '🧹', searchKey: 'cleaning' },
    { name: 'Cooking', icon: '🍳', searchKey: 'cooking' },
    { name: 'Babysitting', icon: '🍼', searchKey: 'baby' },
    { name: 'Elderly Care', icon: '👵', searchKey: 'elder' },
    { name: 'Laundry', icon: '🧺', searchKey: 'laundry' },
    { name: 'Tutoring', icon: '💻', searchKey: 'tutor' },
    { name: 'Driver', icon: '🚗', searchKey: 'driver' },
    { name: 'Home Repair', icon: '🛠️', searchKey: 'repair' }
  ];

  const quickChips = [
    { label: 'Deep Cleaning', query: 'Cleaning' },
    { label: 'Daily Cook', query: 'Cooking' },
    { label: 'Childcare Assistance', query: 'Babysitting' },
    { label: 'AC & Electric Repair', query: 'Home Repair' }
  ];

  const promoBanners = [
    {
      title: 'Steward-Verified Professionals',
      subtitle: 'Background-checked partners at flat-rate bookings.',
      tag: 'TRUST & SAFETY',
      illustration: 'https://cdni.iconscout.com/illustration/premium/thumb/plumber-doing-repairing-work-5464456-4566373.png',
      ctaText: 'Explore Categories',
      action: () => document.getElementById('categories-section')?.scrollIntoView({ behavior: 'smooth' })
    },
    {
      title: 'Interactive Real-Time Tracking',
      subtitle: 'Monitor helper transit and route statuses in real-time.',
      tag: 'NEW FEATURE',
      illustration: 'https://cdni.iconscout.com/illustration/premium/thumb/delivery-guy-riding-scooter-4384976-3640024.png',
      ctaText: 'Track Active Bookings',
      action: () => document.getElementById('bookings-section')?.scrollIntoView({ behavior: 'smooth' })
    },
    {
      title: 'Digital Privacy Protection',
      subtitle: 'DPDP-compliant grievance logs and secure data practices.',
      tag: 'DPDP COMPLIANCE',
      illustration: 'https://cdni.iconscout.com/illustration/premium/thumb/online-security-4033990-3337090.png',
      ctaText: 'Contact Support Desk',
      action: () => navigate('/customer/support')
    }
  ];

  // Fetch saved addresses from server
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

  // Fetch bookings and service partners (workers)
  useEffect(() => {
    dispatch(fetchBookings());

    api.get('/users?role=service_partner')
      .then(res => setServiceProviders(res.data.data || []))
      .catch(err => console.error('Failed to load pros', err));
  }, [dispatch]);

  // Dynamically load real reviews for verified professionals
  useEffect(() => {
    if (serviceProviders.length > 0) {
      const fetchAllRatings = async () => {
        try {
          const reviewsPromises = serviceProviders.map(pro => 
            api.get(`/ratings/partner/${pro.userId}`)
              .then(res => res.data.data || [])
              .catch(() => [])
          );
          const results = await Promise.all(reviewsPromises);
          const flatReviews = results.flat();
          // Filter out duplicate or empty review objects
          const validReviews = flatReviews.filter(r => r && r.patronRating);
          setRealReviews(validReviews);
        } catch (err) {
          console.error('Failed to load real reviews', err);
        }
      };
      fetchAllRatings();
    }
  }, [serviceProviders]);

  // Helper to compute dynamic average rating for a provider
  const getProRating = (proId) => {
    const proReviews = realReviews.filter(r => r.servicePartnerId === proId && r.patronRating !== null && r.patronRating !== undefined);
    if (proReviews.length === 0) return 'New';
    return (proReviews.reduce((sum, r) => sum + r.patronRating, 0) / proReviews.length).toFixed(1);
  };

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

  // Promo Banner Carousel auto-cycle (5 seconds interval)
  useEffect(() => {
    const bannerTimer = setInterval(() => {
      setCurrentPromoIdx(prev => (prev + 1) % promoBanners.length);
    }, 5000);
    return () => clearInterval(bannerTimer);
  }, [promoBanners.length]);

  // Local filter for professionals in the location zone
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

  // Active bookings check (filter bookings that are pending or accepted)
  const activeBookings = bookings.filter(b => b.status === 'accepted' || b.status === 'pending');

  // Bezier coordinates for scooter transit visualization
  const t = trackingPercent / 100;
  const traceX = Math.round((1 - t) * (1 - t) * 20 + 2 * (1 - t) * t * 110 + t * t * 210);
  const traceY = Math.round((1 - t) * (1 - t) * 90 + 2 * (1 - t) * t * 15 + t * t * 65);

  const handleCategoryClick = (catName) => {
    const verifiedPros = serviceProviders.filter(p => p.isVerified);
    const dbPro = verifiedPros.find(p => 
      p.bio?.toLowerCase().includes(catName.toLowerCase()) || 
      p.bio?.toLowerCase().includes(catName.split(' ')[0].toLowerCase())
    ) || verifiedPros[0];
    
    if (dbPro) {
      navigate('/customer/service-details', {
        state: {
          worker: {
            userId: dbPro.userId,
            name: `${dbPro.firstName} ${dbPro.lastName || ''}`,
            service: dbPro.bio || `${catName} Specialist`,
            rating: getProRating(dbPro.userId),
            price: '₹350',
            image: dbPro.avatarUrl || 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=150&q=80',
            bio: 'Steward-Verified Professional Support'
          }
        }
      });
    } else {
      alert(`No verified professionals found for ${catName} in your area yet. Check the Admin Panel or register as a partner!`);
    }
  };

  // Filter categories based on search input
  const filteredSuggestions = exactCategories.filter(cat => 
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem',
      background: '#F8FAFC',
      minHeight: '100vh',
      textAlign: 'left',
      fontFamily: 'var(--font-sans)',
      boxSizing: 'border-box',
      paddingBottom: '90px'
    }} className="animate-fade-in">

      {/* 1. HEADER SECTION */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: '0.5rem',
        borderBottom: '1px solid #E2E8F0',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          {/* Location Selector Dropdown */}
          <div style={{ position: 'relative' }}>
            <div 
              onClick={() => setShowDropdown(!showDropdown)}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.65rem',
                cursor: 'pointer',
                padding: '6px 12px',
                borderRadius: '12px',
                background: showDropdown ? '#E2E8F0' : '#ffffff',
                border: '1px solid #E2E8F0',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 6px rgba(15,23,42,0.02)'
              }}
            >
              <span style={{ fontSize: '1.25rem' }}>
                {selectedAddress?.label === 'Home' ? '🏠' : selectedAddress?.label === 'Office' ? '🏢' : '📍'}
              </span>
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontSize: '0.65rem', color: '#64748B', display: 'block', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                  Current Zone ({selectedAddress?.label || 'Custom'})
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

            {showDropdown && (
              <>
                <div 
                  style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 98 }} 
                  onClick={() => setShowDropdown(false)} 
                />
                <div style={{
                  position: 'absolute',
                  top: '52px',
                  left: 0,
                  width: '300px',
                  background: '#ffffff',
                  border: '1px solid #E2E8F0',
                  borderRadius: '20px',
                  boxShadow: '0 10px 30px -5px rgba(15, 23, 42, 0.08)',
                  padding: '1rem',
                  zIndex: 99,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem'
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
                      gap: '0.65rem',
                      width: '100%',
                      padding: '0.75rem 1rem',
                      background: '#EFF6FF',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#2563EB',
                      fontSize: '0.825rem',
                      fontWeight: '800',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <span>🎯</span>
                    {isLocating ? 'Detecting coordinates...' : 'Detect Current Location'}
                  </button>

                  <div style={{ borderTop: '1px solid #F1F5F9', margin: '4px 0' }} />

                  <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase', paddingLeft: '0.5rem', letterSpacing: '0.04em' }}>
                    Saved Addresses
                  </span>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', maxHeight: '180px', overflowY: 'auto' }}>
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
                          padding: '0.6rem 0.85rem',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          background: addr.isSelected ? '#F8FAFC' : 'transparent',
                          border: addr.isSelected ? '1px solid #E2E8F0' : '1px solid transparent',
                          transition: 'all 0.15s'
                        }}
                        onMouseOver={(e) => { if (!addr.isSelected) e.currentTarget.style.background = '#F8FAFC'; }}
                        onMouseOut={(e) => { if (!addr.isSelected) e.currentTarget.style.background = 'transparent'; }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                          <span style={{ fontSize: '1.15rem' }}>
                            {addr.label === 'Home' ? '🏠' : addr.label === 'Office' ? '🏢' : '📍'}
                          </span>
                          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                            <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#1E293B' }}>{addr.label}</span>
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
                        {addr.isSelected && <span style={{ color: '#2563EB', fontSize: '0.85rem', fontWeight: 'bold' }}>✓</span>}
                      </div>
                    ))}

                    {addresses.length === 0 && (
                      <span style={{ fontSize: '0.75rem', color: '#64748B', textAlign: 'center', display: 'block', padding: '0.75rem 0' }}>
                        No saved locations.
                      </span>
                    )}
                  </div>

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
                      padding: '0.75rem',
                      background: '#ffffff',
                      border: '1px dashed #CBD5E1',
                      borderRadius: '12px',
                      color: '#475569',
                      fontSize: '0.8rem',
                      fontWeight: '800',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <span>➕</span> Add New Address
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Action icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div 
            style={{ 
              width: '42px', 
              height: '42px', 
              borderRadius: '14px', 
              background: '#FFFFFF', 
              border: '1px solid #E2E8F0', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              cursor: 'pointer', 
              boxShadow: '0 2px 6px rgba(15,23,42,0.01)',
              transition: 'all 0.2s'
            }}
            onClick={() => navigate('/customer/notifications')}
            onMouseOver={(e) => e.currentTarget.style.borderColor = '#2563EB'}
            onMouseOut={(e) => e.currentTarget.style.borderColor = '#E2E8F0'}
          >
            <span style={{ fontSize: '1.15rem' }}>🔔</span>
          </div>

          <div 
            style={{ 
              width: '42px', 
              height: '42px', 
              borderRadius: '14px', 
              background: '#FFFFFF', 
              border: '1px solid #E2E8F0', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              cursor: 'pointer', 
              boxShadow: '0 2px 6px rgba(15,23,42,0.01)',
              transition: 'all 0.2s',
              fontWeight: '800',
              fontSize: '0.85rem',
              color: '#2563EB'
            }}
            onClick={() => navigate('/customer/profile')}
            onMouseOver={(e) => e.currentTarget.style.borderColor = '#2563EB'}
            onMouseOut={(e) => e.currentTarget.style.borderColor = '#E2E8F0'}
          >
            {user?.firstName ? user.firstName.substring(0, 2).toUpperCase() : 'ME'}
          </div>
        </div>
      </header>

      {/* Greeting section */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.25rem' }}>
        <h2 style={{ fontSize: '1.75rem', color: '#0F172A', fontWeight: '900', fontFamily: 'var(--font-display)', margin: 0, letterSpacing: '-0.02em' }}>
          Hello, {user?.firstName || 'User'}
        </h2>
        <p style={{ color: '#64748B', fontSize: '0.9rem', margin: 0, fontWeight: '600' }}>What service do you need today?</p>
      </div>

      {/* 2. SEARCH BAR & SUGGESTIONS */}
      <div style={{ position: 'relative', width: '100%' }}>
        <div style={{ position: 'relative', width: '100%' }}>
          <input 
            type="text" 
            placeholder="Search for household services (e.g., cleaning, cooking)..." 
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(e.target.value.length > 0);
            }}
            onFocus={() => {
              if (searchQuery.length > 0) setShowSuggestions(true);
            }}
            style={{
              width: '100%',
              padding: '0.9rem 1rem 0.9rem 2.75rem',
              border: '1px solid #E2E8F0',
              borderRadius: '18px',
              background: '#ffffff',
              fontSize: '0.925rem',
              outline: 'none',
              color: '#0F172A',
              boxShadow: '0 4px 15px rgba(15,23,42,0.03)',
              boxSizing: 'border-box',
              fontWeight: '550',
              transition: 'all 0.25s'
            }}
          />
          <span style={{ position: 'absolute', left: '16px', top: '15px', fontSize: '1.1rem', color: '#64748B' }}>🔍</span>
          
          {searchQuery && (
            <span 
              onClick={() => {
                setSearchQuery('');
                setShowSuggestions(false);
              }}
              style={{ position: 'absolute', right: '16px', top: '14px', fontSize: '1.1rem', color: '#94A3B8', cursor: 'pointer' }}
            >
              ×
            </span>
          )}
        </div>

        {/* Dynamic suggestions dropdown */}
        {showSuggestions && (
          <>
            <div 
              style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 }} 
              onClick={() => setShowSuggestions(false)} 
            />
            <div style={{
              position: 'absolute',
              top: '56px',
              left: 0,
              right: 0,
              background: '#ffffff',
              border: '1px solid #E2E8F0',
              borderRadius: '20px',
              boxShadow: '0 10px 30px rgba(15,23,42,0.06)',
              zIndex: 11,
              overflow: 'hidden',
              padding: '0.5rem 0'
            }}>
              {filteredSuggestions.map((suggestion, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setSearchQuery(suggestion.name);
                    setShowSuggestions(false);
                    handleCategoryClick(suggestion.name);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1.25rem',
                    cursor: 'pointer',
                    transition: 'background 0.15s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = '#F8FAFC'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <span style={{ fontSize: '1.2rem' }}>{suggestion.icon}</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: '800', color: '#1E293B' }}>{suggestion.name}</span>
                </div>
              ))}

              {filteredSuggestions.length === 0 && (
                <div style={{ padding: '1rem', textAlign: 'center', color: '#64748B', fontSize: '0.85rem' }}>
                  No service matching "{searchQuery}" found.
                </div>
              )}
            </div>
          </>
        )}

        {/* Quick Search Chips */}
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
          {quickChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => {
                setSearchQuery(chip.query);
                handleCategoryClick(chip.query);
              }}
              style={{
                background: '#ffffff',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '6px 12px',
                fontSize: '0.75rem',
                color: '#475569',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 1px 3px rgba(0,0,0,0.01)',
                minHeight: '32px'
              }}
              onMouseOver={(e) => { e.currentTarget.style.borderColor = '#2563EB'; e.currentTarget.style.color = '#2563EB'; }}
              onMouseOut={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.color = '#475569'; }}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. HERO SECTION (PROMOTIONAL CAROUSEL) */}
      <section style={{
        position: 'relative',
        width: '100%',
        minHeight: '200px',
        borderRadius: '24px',
        overflow: 'hidden',
        boxShadow: '0 10px 25px -5px rgba(37,99,235,0.1)'
      }}>
        {promoBanners.map((banner, idx) => {
          const isActive = idx === currentPromoIdx;
          return (
            <div
              key={idx}
              style={{
                position: idx === 0 ? 'relative' : 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                width: '100%',
                height: '100%',
                opacity: isActive ? 1 : 0,
                visibility: isActive ? 'visible' : 'hidden',
                transition: 'opacity 0.6s ease-in-out, visibility 0.6s ease-in-out',
                background: 'linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%)',
                padding: '2.25rem 2rem',
                color: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxSizing: 'border-box',
                zIndex: isActive ? 2 : 1
              }}
            >
              <div style={{ zIndex: 2, textAlign: 'left', maxWidth: '62%' }}>
                <span style={{ 
                  background: 'rgba(255,255,255,0.2)', 
                  padding: '4px 10px', 
                  borderRadius: '20px', 
                  fontSize: '0.65rem', 
                  fontWeight: '800', 
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase'
                }}>
                  {banner.tag}
                </span>
                
                <h3 style={{ 
                  fontSize: '1.45rem', 
                  fontWeight: '900', 
                  color: '#fff', 
                  margin: '10px 0 6px 0', 
                  fontFamily: 'var(--font-display)', 
                  lineHeight: '1.2',
                  letterSpacing: '-0.01em'
                }}>
                  {banner.title}
                </h3>
                
                <p style={{ 
                  fontSize: '0.8rem', 
                  color: 'rgba(255,255,255,0.85)', 
                  margin: '0 0 1.25rem 0',
                  fontWeight: '550'
                }}>
                  {banner.subtitle}
                </p>
                
                <button 
                  onClick={banner.action}
                  style={{ 
                    background: '#ffffff', 
                    color: '#1E3A8A', 
                    padding: '8px 16px', 
                    borderRadius: '10px', 
                    fontSize: '0.75rem', 
                    fontWeight: '800', 
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    transition: 'transform 0.15s ease'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
                  onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  {banner.ctaText}
                </button>
              </div>
              
              {/* Illustration on Right Side */}
              <div style={{
                position: 'absolute',
                right: '12px',
                bottom: '0px',
                width: '135px',
                height: '190px',
                backgroundImage: `url('${banner.illustration}')`,
                backgroundSize: 'contain',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'bottom right',
                zIndex: 1
              }} />
            </div>
          );
        })}

        {/* Carousel indicators dots */}
        <div style={{
          position: 'absolute',
          bottom: '12px',
          left: '2rem',
          display: 'flex',
          gap: '6px',
          zIndex: 5
        }}>
          {promoBanners.map((_, idx) => (
            <span
              key={idx}
              onClick={() => setCurrentPromoIdx(idx)}
              style={{
                width: idx === currentPromoIdx ? '18px' : '6px',
                height: '6px',
                borderRadius: '3px',
                background: idx === currentPromoIdx ? '#ffffff' : 'rgba(255,255,255,0.4)',
                cursor: 'pointer',
                transition: 'all 0.25s'
              }}
            />
          ))}
        </div>
      </section>

      {/* 4. SERVICE CATEGORIES */}
      <section id="categories-section">
        <h3 style={{ 
          fontSize: '1.15rem', 
          fontWeight: '850', 
          color: '#0F172A', 
          fontFamily: 'var(--font-display)', 
          marginBottom: '0.85rem' 
        }}>
          Service Categories
        </h3>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
          gap: '0.85rem'
        }}>
          {exactCategories.map((cat, idx) => (
            <div 
              key={idx}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.65rem',
                background: '#ffffff',
                border: '1px solid #E2E8F0',
                borderRadius: '20px',
                padding: '1.25rem 0.5rem',
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 2px 6px rgba(15,23,42,0.01)'
              }}
              onMouseOver={(e) => { 
                e.currentTarget.style.borderColor = '#2563EB'; 
                e.currentTarget.style.transform = 'translateY(-2px)'; 
              }}
              onMouseOut={(e) => { 
                e.currentTarget.style.borderColor = '#E2E8F0'; 
                e.currentTarget.style.transform = 'translateY(0)'; 
              }}
              onClick={() => handleCategoryClick(cat.name)}
            >
              <span style={{ fontSize: '1.85rem' }}>{cat.icon}</span>
              <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#1E293B', textAlign: 'center' }}>
                {cat.name}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 5. WHY CHOOSE MOSEVA */}
      <section>
        <WhyChooseUs />
      </section>

      {/* 6. HOW IT WORKS */}
      <section>
        <HowItWorks />
      </section>

      {/* 7. ACTIVE BOOKINGS SECTION */}
      <section id="bookings-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
          <h3 style={{ 
            fontSize: '1.15rem', 
            fontWeight: '850', 
            color: '#0F172A', 
            fontFamily: 'var(--font-display)',
            margin: 0
          }}>
            Active Bookings
          </h3>
          {activeBookings.length > 0 && (
            <Link 
              to="/customer/bookings" 
              style={{ fontSize: '0.75rem', fontWeight: '800', color: '#2563EB', textDecoration: 'none' }}
            >
              View All ({activeBookings.length})
            </Link>
          )}
        </div>

        {activeBookings.length === 0 ? (
          <EmptyState 
            icon="📅"
            title="No Active Bookings"
            description="Book your first service to start tracking appointments."
            primaryCtaText="Explore Services"
            onPrimaryCtaClick={() => document.getElementById('categories-section')?.scrollIntoView({ behavior: 'smooth' })}
            illustrationType="bookings"
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            {activeBookings.map((b) => (
              <div 
                key={b.bookingId} 
                style={{ 
                  background: '#ffffff', 
                  border: '1px solid #E2E8F0', 
                  borderRadius: '24px', 
                  padding: '1.5rem', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '1rem',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.01)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span style={{ fontSize: '0.925rem', fontWeight: '850', color: '#0F172A', display: 'block' }}>
                      {b.job?.title || 'Household Service'}
                    </span>
                    <span style={{ fontSize: '0.675rem', color: '#94A3B8', fontWeight: '600' }}>
                      ID: #{b.bookingId.substring(0, 8).toUpperCase()}
                    </span>
                  </div>
                  <span style={{
                    background: b.status === 'accepted' ? '#E6F4EA' : '#FEF3C7',
                    color: b.status === 'accepted' ? '#137333' : '#D97706',
                    fontSize: '0.675rem',
                    fontWeight: '800',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    textTransform: 'uppercase'
                  }}>
                    {b.status}
                  </span>
                </div>

                <div style={{ 
                  background: '#F8FAFC', 
                  padding: '0.85rem', 
                  borderRadius: '16px', 
                  border: '1px solid #E2E8F0', 
                  fontSize: '0.75rem', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '6px' 
                }}>
                  <div><strong>Appointment Date:</strong> {b.job?.deadline || 'As scheduled'}</div>
                  <div><strong>Service Area:</strong> {b.job?.location || 'Specified address'}</div>
                  <div><strong>Total Amount:</strong> ₹{b.proposedPrice} (Escrow deposit)</div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                  <button 
                    onClick={() => {
                      // Trigger direct chat with partner
                      api.post('/conversations', { participant2Id: b.servicePartnerId, bookingId: b.bookingId })
                        .then(res => {
                          navigate('/chat');
                        })
                        .catch(() => navigate('/customer/support'));
                    }}
                    className="btn btn-secondary" 
                    style={{ padding: '6px 14px', fontSize: '0.75rem', minHeight: '36px' }}
                  >
                    💬 Chat Partner
                  </button>
                  
                  {b.status === 'accepted' && (
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '6px 14px', fontSize: '0.75rem', background: '#2563EB', color: '#fff', border: 'none', minHeight: '36px' }} 
                      onClick={() => navigate('/customer/live-tracking', { state: { trackingBooking: b } })}
                    >
                      🛵 Track Live
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 8. VERIFIED PROFESSIONALS */}
      <section>
        <h3 style={{ 
          fontSize: '1.15rem', 
          fontWeight: '850', 
          color: '#0F172A', 
          fontFamily: 'var(--font-display)', 
          marginBottom: '0.85rem' 
        }}>
          Verified Service Professionals
        </h3>

        {filteredProsList.length === 0 ? (
          <EmptyState 
            icon="👥"
            title="Verified Professionals Coming Soon"
            description="We are onboarding trusted service partners in your area."
            primaryCtaText="Become a Worker"
            onPrimaryCtaClick={() => navigate('/become-worker')}
            secondaryCtaText="Notify Me"
            onSecondaryCtaClick={() => alert('Thank you! We will notify you as soon as verified workers are active in your location.')}
            illustrationType="workers"
          />
        ) : (
          <div style={{
            display: 'flex',
            gap: '1rem',
            overflowX: 'auto',
            paddingBottom: '0.75rem',
            scrollbarWidth: 'none'
          }}>
            {filteredProsList.map((pro, idx) => {
              const name = `${pro.firstName} ${pro.lastName || ''}`;
              const service = pro.bio || 'Verified Pro Household Specialist';
              const rating = getProRating(pro.userId);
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
                    borderRadius: '24px',
                    padding: '1.25rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    cursor: 'pointer',
                    flexShrink: 0,
                    width: '280px',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: '0 2px 8px rgba(15,23,42,0.01)'
                  }}
                  onMouseOver={(e) => { 
                    e.currentTarget.style.transform = 'translateY(-2px)'; 
                    e.currentTarget.style.borderColor = '#2563EB'; 
                  }}
                  onMouseOut={(e) => { 
                    e.currentTarget.style.transform = 'translateY(0)'; 
                    e.currentTarget.style.borderColor = '#E2E8F0'; 
                  }}
                >
                  <img 
                    src={image} 
                    alt={name} 
                    style={{ width: '54px', height: '54px', borderRadius: '14px', objectFit: 'cover' }} 
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: '850', color: '#0F172A', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {name}
                    </span>
                    <span style={{ fontSize: '0.725rem', color: '#64748B', display: 'block', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {service}
                    </span>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                      <span style={{ fontSize: '0.7rem', color: '#F59E0B', fontWeight: '800' }}>★ {rating}</span>
                      <span style={{ fontSize: '0.85rem', color: '#2563EB', fontWeight: '900' }}>{price}/hr</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 9. WALLET, SUPPORT, & INTERACTIVE TRANSIT UTILITIES */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
        
        {/* Visual Scooter Transit Animation Card */}
        <div 
          onClick={() => navigate('/customer/live-tracking')}
          style={{ 
            background: '#ffffff', 
            border: '1px solid #E2E8F0', 
            borderRadius: '24px', 
            padding: '1.5rem', 
            display: 'flex', 
            flexDirection: 'column', 
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(15,23,42,0.01)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '850', color: '#0F172A', fontFamily: 'var(--font-display)' }}>
              Transit Simulator
            </span>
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
            marginBottom: '0.75rem'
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
              fontSize: '1.5rem',
              transform: 'translate(-50%, -50%)',
              transition: 'left 0.8s linear, top 0.8s linear',
              zIndex: 10
            }}>
              🛵
            </span>
          </div>
          <span style={{ fontSize: '0.725rem', color: '#64748B', textAlign: 'center', fontWeight: '600' }}>
            Local partner is in transit • ETA: {etaTimer} mins
          </span>
        </div>

        {/* Wallet & Support Center Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {/* Wallet Section (No fake balances) */}
          <div style={{ 
            background: '#ffffff', 
            border: '1px solid #E2E8F0', 
            borderRadius: '20px', 
            padding: '1.25rem', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            boxShadow: '0 2px 8px rgba(15,23,42,0.01)'
          }}>
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '850', color: '#0F172A' }}>Wallet & Rewards</span>
              <span style={{ fontSize: '0.7rem', color: '#64748B', display: 'block', marginTop: '2px', fontWeight: '500' }}>
                Coming Soon • Stripe integrated balance deposits
              </span>
            </div>
            <span style={{ fontSize: '1.4rem' }}>💵</span>
          </div>

          {/* Support Section (No fake unread messages) */}
          <div 
            onClick={() => navigate('/customer/support')}
            style={{ 
              background: '#ffffff', 
              border: '1px solid #E2E8F0', 
              borderRadius: '20px', 
              padding: '1.25rem', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(15,23,42,0.01)',
              transition: 'border-color 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.borderColor = '#2563EB'}
            onMouseOut={(e) => e.currentTarget.style.borderColor = '#E2E8F0'}
          >
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '850', color: '#0F172A' }}>Support Center</span>
              <span style={{ fontSize: '0.7rem', color: '#64748B', display: 'block', marginTop: '2px', fontWeight: '500' }}>
                Need help? Contact MoSeva Support Desk
              </span>
            </div>
            <span style={{ fontSize: '1.4rem' }}>💬</span>
          </div>
        </div>

      </section>

      {/* 10. REVIEWS SECTION */}
      <section>
        <h3 style={{ 
          fontSize: '1.15rem', 
          fontWeight: '850', 
          color: '#0F172A', 
          fontFamily: 'var(--font-display)', 
          marginBottom: '0.85rem' 
        }}>
          Customer Reviews
        </h3>

        {realReviews.length === 0 ? (
          <EmptyState 
            icon="⭐"
            title="Customer Reviews Coming Soon"
            description="Real reviews from completed bookings will appear here once submitted."
            illustrationType="reviews"
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            {realReviews.map((r, idx) => (
              <div 
                key={r.ratingId || idx}
                style={{ 
                  background: '#ffffff', 
                  border: '1px solid #E2E8F0', 
                  borderRadius: '20px', 
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  boxShadow: '0 2px 8px rgba(15,23,42,0.01)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#1E293B' }}>
                    {r.reviewer ? `${r.reviewer.firstName} ${r.reviewer.lastName || ''}` : 'Customer'}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#F59E0B', fontWeight: '800' }}>
                    {'★'.repeat(r.patronRating)}{'☆'.repeat(5 - r.patronRating)}
                  </span>
                </div>
                {r.job && (
                  <span style={{ fontSize: '0.7rem', color: '#64748B', background: '#F8FAFC', padding: '2px 8px', borderRadius: '6px', alignSelf: 'flex-start', fontWeight: '600' }}>
                    Service: {r.job.title}
                  </span>
                )}
                <p style={{ fontSize: '0.775rem', color: '#475569', margin: 0, lineHeight: '1.4', fontWeight: '500', fontStyle: 'italic' }}>
                  "{r.patronComment || 'Professional service delivered.'}"
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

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
                        transition: 'all 0.15s',
                        minHeight: '38px'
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
                    boxSizing: 'border-box',
                    minHeight: '44px'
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
                      boxSizing: 'border-box',
                      minHeight: '44px'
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
                      boxSizing: 'border-box',
                      minHeight: '44px'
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
                    boxSizing: 'border-box',
                    minHeight: '44px'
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
                    cursor: 'pointer',
                    minHeight: '44px'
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
                    boxShadow: '0 4px 12px rgba(37,99,235,0.2)',
                    minHeight: '44px'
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
