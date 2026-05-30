import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile } from './store/slices/authSlice';
import { fetchNotifications } from './store/slices/notificationSlice';

// Components & Route Protectors
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import ProtectedCustomerRoute from './components/ProtectedCustomerRoute';
import ProtectedWorkerRoute from './components/ProtectedWorkerRoute';
import AccessDenied from './pages/auth/AccessDenied';

// Layout Wrappers
import CustomerLayout from './layouts/CustomerLayout';
import WorkerLayout from './layouts/WorkerLayout';
import AdminLayout from './layouts/AdminLayout';

// Shared Pages
import Welcome from './pages/auth/Welcome';
import RoleSelection from './pages/auth/RoleSelection';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Marketplace from './pages/Marketplace';
import JobDetails from './pages/JobDetails';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import BookingConfirmation from './pages/BookingConfirmation';
import AboutUs from './pages/AboutUs';
import Services from './pages/Services';
import BecomeWorker from './pages/BecomeWorker';
import ContactUs from './pages/ContactUs';

// Customer Pages
import CustomerHome from './pages/customer/Home';
import CustomerBookings from './pages/customer/Bookings';
import CustomerNotifications from './pages/customer/Notifications';
import CustomerSupport from './pages/customer/Support';
import CustomerProfile from './pages/customer/Profile';
import CustomerServiceDetails from './pages/customer/ServiceDetails';
import CustomerBookingSchedule from './pages/customer/BookingSchedule';
import CustomerLiveTracking from './pages/customer/LiveTracking';
import CustomerRatingsReviews from './pages/customer/RatingsReviews';

// Worker Pages
import WorkerDashboard from './pages/worker/Dashboard';
import WorkerGigs from './pages/worker/Gigs';
import WorkerEarnings from './pages/worker/Earnings';
import WorkerAlerts from './pages/worker/Alerts';
import WorkerProfile from './pages/worker/Profile';

// Admin Pages
import AdminHome from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminWorkers from './pages/admin/Workers';
import AdminBookings from './pages/admin/Bookings';
import AdminReports from './pages/admin/Reports';
import AdminComplaints from './pages/admin/Complaints';
import AdminSettings from './pages/admin/Settings';

// Premium landing page component
function Home() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem', padding: '2rem 0', textAlign: 'left' }} className="animate-fade-in">
      {/* Hero Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h1 style={{ fontSize: '3.5rem', lineHeight: '1.1' }}>
            Next-Gen <br />
            <span style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Service Gig
            </span> Marketplace
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'hsl(var(--text-secondary))' }}>
            Moseva connects patrons seeking top-tier help with professional partners offering local, flexible, or remote services on-demand.
          </p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <Link to="/marketplace" className="btn btn-primary" style={{ padding: '0.9rem 2rem' }}>
              Explore Marketplace
            </Link>
            <Link to="/register" className="btn btn-secondary" style={{ padding: '0.9rem 2rem' }}>
              Offer Your Services
            </Link>
          </div>
        </div>

        {/* Feature glass illustration */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '3rem', transform: 'rotate(1deg)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'hsla(var(--primary), 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
            ⚡
          </div>
          <h2 style={{ fontSize: '1.75rem' }}>Dynamic Schedule</h2>
          <p>
            Simply publish your request, receive custom bids from qualified taskers, and coordinate schedules via integrated chat channels.
          </p>
        </div>
      </div>

      {/* Categories overview */}
      <div>
        <h2 style={{ marginBottom: '1rem' }}>Explore Popular Gigs</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
            <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>🛠️</span>
            <h3>Home Repair</h3>
            <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Plumbing, electric & carpentry</p>
          </div>
          <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
            <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>🧹</span>
            <h3>Cleaning</h3>
            <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Deep residential & move-out help</p>
          </div>
          <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
            <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>💻</span>
            <h3>Tech & Remote</h3>
            <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Web dev, design & tutorship</p>
          </div>
          <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
            <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>📦</span>
            <h3>Delivery & Logistics</h3>
            <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Local courier, moves & packing</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [showSplash, setShowSplash] = useState(true);

  // Auto-resolve splash screen in 2.2 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2200);
    return () => clearTimeout(timer);
  }, []);

  // Load user profile & notification center on startup if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchProfile());
      dispatch(fetchNotifications());
    }
  }, [isAuthenticated, dispatch]);

  if (showSplash) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#F8FAFC',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 99999,
        background: 'radial-gradient(circle at center, #FFFFFF 0%, #F1F5F9 100%)',
        animation: 'fadeInSplash 0.5s ease-out forwards'
      }}>
        {/* Floating glow and centered logo */}
        <div style={{
          position: 'relative',
          marginBottom: '1.75rem',
          animation: 'floatGlow 2.5s infinite ease-in-out'
        }}>
          <div style={{
            position: 'absolute',
            top: '-6px', left: '-6px', right: '-6px', bottom: '-6px',
            borderRadius: '28px',
            background: 'linear-gradient(135deg, #2563EB, #06B6D4, #F97316)',
            filter: 'blur(15px)',
            opacity: 0.65,
            zIndex: 0,
            transform: 'scale(1.08)'
          }} />
          <img 
            src="/logo.png" 
            alt="MoSeva Logo" 
            style={{
              width: '110px',
              height: '110px',
              borderRadius: '24px',
              display: 'block',
              position: 'relative',
              zIndex: 1,
              border: '2px solid rgba(255,255,255,0.8)',
              objectFit: 'contain',
              background: 'transparent'
            }}
          />
        </div>
        
        {/* Poppins bold brand title */}
        <h1 style={{
          fontSize: '2.8rem',
          fontFamily: "'Poppins', sans-serif",
          fontWeight: 900,
          letterSpacing: '-0.03em',
          margin: 0,
          display: 'flex',
          gap: '2px',
          marginBottom: '0.25rem'
        }}>
          <span style={{ color: '#2563EB' }}>Mo</span>
          <span style={{ color: '#F97316' }}>Seva</span>
        </h1>
        <p style={{
          color: '#64748B',
          fontSize: '0.85rem',
          fontWeight: '700',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          margin: '0 0 2.5rem 0',
          fontFamily: "'Poppins', sans-serif"
        }}>
          Smart Household Services
        </p>

        {/* Dynamic Loading Bar */}
        <div style={{
          width: '180px',
          height: '4px',
          background: '#E2E8F0',
          borderRadius: '2px',
          overflow: 'hidden',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            left: 0,
            top: 0,
            height: '100%',
            background: 'linear-gradient(90deg, #2563EB, #06B6D4, #F97316)',
            borderRadius: '2px',
            animation: 'loadProgress 2.2s linear forwards'
          }} />
        </div>
        
        <style>{`
          @keyframes fadeInSplash {
            0% { opacity: 0; }
            100% { opacity: 1; }
          }
          @keyframes floatGlow {
            0% { transform: translateY(0px) scale(0.98); }
            50% { transform: translateY(-8px) scale(1.02); }
            100% { transform: translateY(0px) scale(0.98); }
          }
          @keyframes loadProgress {
            0% { width: 0%; }
            100% { width: 100%; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <Router>
      <div className={`app-container role-${user?.role || 'guest'}`}>
        <NavBar />
        
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/select-role" element={<RoleSelection />} />
          <Route path="/landing" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/jobs/:jobId" element={<JobDetails />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/services" element={<Services />} />
          <Route path="/become-worker" element={<BecomeWorker />} />
          <Route path="/contact" element={<ContactUs />} />
          
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Customer Multi-page Protected Routes */}
          <Route path="/customer" element={<ProtectedCustomerRoute><CustomerLayout /></ProtectedCustomerRoute>}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<CustomerHome />} />
            <Route path="bookings" element={<CustomerBookings />} />
            <Route path="notifications" element={<CustomerNotifications />} />
            <Route path="support" element={<CustomerSupport />} />
            <Route path="profile" element={<CustomerProfile />} />
            <Route path="service-details" element={<CustomerServiceDetails />} />
            <Route path="booking-schedule" element={<CustomerBookingSchedule />} />
            <Route path="live-tracking" element={<CustomerLiveTracking />} />
            <Route path="reviews" element={<CustomerRatingsReviews />} />
          </Route>

          {/* Worker Multi-page Protected Routes */}
          <Route path="/worker" element={<ProtectedWorkerRoute><WorkerLayout /></ProtectedWorkerRoute>}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<WorkerDashboard />} />
            <Route path="gigs" element={<WorkerGigs />} />
            <Route path="earnings" element={<WorkerEarnings />} />
            <Route path="alerts" element={<WorkerAlerts />} />
            <Route path="profile" element={<WorkerProfile />} />
          </Route>

          {/* Admin Multi-page Protected Routes */}
          <Route path="/admin" element={<ProtectedAdminRoute><AdminLayout /></ProtectedAdminRoute>}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminHome />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="workers" element={<AdminWorkers />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="complaints" element={<AdminComplaints />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          <Route path="/access-denied" element={<AccessDenied />} />

          <Route 
            path="/chat" 
            element={
              <ProtectedRoute>
                <Chat />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/booking-confirmation" 
            element={
              <ProtectedRoute>
                <BookingConfirmation />
              </ProtectedRoute>
            } 
          />
        </Routes>

      </div>
    </Router>
  );
}

export default App;
