import { useState, useEffect } from 'react';
import api from '../../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get('/admin/dashboard')
      .then(res => {
        if (active) {
          setStats(res.data.data);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error('Error fetching admin dashboard stats', err);
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRetry = () => {
    setLoading(true);
    api.get('/admin/dashboard')
      .then(res => {
        setStats(res.data.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching admin dashboard stats', err);
        setLoading(false);
      });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', gap: '1rem', color: '#64748B' }}>
        <span style={{ fontSize: '2rem', animation: 'spin 1.5s linear infinite' }}>🔄</span>
        <span style={{ fontSize: '0.9rem', fontWeight: '700' }}>Fetching system telemetry...</span>
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!stats) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#EF4444' }}>
        <h3>Failed to load operational statistics.</h3>
        <button onClick={handleRetry} style={{ marginTop: '1rem', padding: '0.5rem 1rem', background: '#2563EB', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
          Retry
        </button>
      </div>
    );
  }

  // Format currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Math for Registrations by Month SVG Chart
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const maxRegCount = Math.max(1, ...stats.charts.registrationsByMonth.map(m => Math.max(m.customers, m.workers)));

  const customerPoints = stats.charts.registrationsByMonth.map((m, i) => {
    const x = 30 + i * (440 / 11);
    const y = 150 - (m.customers / maxRegCount) * 110;
    return `${x},${y}`;
  });

  const workerPoints = stats.charts.registrationsByMonth.map((m, i) => {
    const x = 30 + i * (440 / 11);
    const y = 150 - (m.workers / maxRegCount) * 110;
    return `${x},${y}`;
  });

  const customerPath = `M ${customerPoints.join(' L ')}`;
  const workerPath = `M ${workerPoints.join(' L ')}`;
  
  const customerAreaPath = customerPoints.length > 0 ? `${customerPath} L 470,160 L 30,160 Z` : '';
  const workerAreaPath = workerPoints.length > 0 ? `${workerPath} L 470,160 L 30,160 Z` : '';

  // Bookings by Category calculations
  const totalBookingsCount = stats.bookingStats.totalBookings || 1;
  const bookingsByCategorySorted = [...stats.charts.bookingsByCategory].sort((a, b) => b.count - a.count);
  const maxCatCount = Math.max(1, ...bookingsByCategorySorted.map(c => c.count));

  // Booking Status Distribution data
  const statusColors = {
    pending: '#F59E0B',
    accepted: '#3B82F6',
    in_progress: '#8B5CF6',
    completed: '#10B981',
    rejected: '#EF4444',
    cancelled: '#DC2626'
  };

  const statusLabels = {
    pending: 'Pending',
    accepted: 'Accepted',
    in_progress: 'In Progress',
    completed: 'Completed',
    rejected: 'Rejected',
    cancelled: 'Cancelled'
  };

  const maxStatusCount = Math.max(1, ...Object.values(stats.charts.bookingStatusDistribution));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', textAlign: 'left', paddingBottom: '3rem' }} className="animate-fade-in">
      
      {/* Header title */}
      <div>
        <h2 style={{ fontSize: '1.85rem', color: '#0F172A', fontWeight: '900', fontFamily: 'var(--font-display)', margin: 0 }}>
          Operational Dashboard
        </h2>
        <span style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: '500' }}>
          Real-time system telemetry and transactional monitoring workspace.
        </span>
      </div>

      {/* 1. USER STATISTICS GRID */}
      <div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '850', color: '#1E293B', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
          User Registrations & Verification
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }} className="admin-metrics-grid">
          {/* Customers */}
          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Registered Customers</span>
              <span style={{ fontSize: '1.2rem' }}>👤</span>
            </div>
            <h3 style={{ fontSize: '1.85rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
              {stats.userStats.totalCustomers}
            </h3>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#3B82F6' }} />
          </div>

          {/* Workers */}
          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Registered Workers</span>
              <span style={{ fontSize: '1.2rem' }}>🛠️</span>
            </div>
            <h3 style={{ fontSize: '1.85rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
              {stats.userStats.totalWorkers}
            </h3>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#F97316' }} />
          </div>

          {/* Pending Approvals */}
          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Pending Approvals</span>
              <span style={{ fontSize: '1.2rem' }}>⏳</span>
            </div>
            <h3 style={{ fontSize: '1.85rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: stats.userStats.pendingWorkerApprovals > 0 ? '#EF4444' : '#0F172A' }}>
              {stats.userStats.pendingWorkerApprovals}
            </h3>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#EF4444' }} />
          </div>

          {/* Active Users */}
          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Active Telemetry Accounts</span>
              <span style={{ fontSize: '1.2rem' }}>🟢</span>
            </div>
            <h3 style={{ fontSize: '1.85rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
              {stats.userStats.activeUsers}
            </h3>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#10B981' }} />
          </div>
        </div>
      </div>

      {/* 2. BOOKING STATISTICS GRID */}
      <div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '850', color: '#1E293B', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
          Job Bookings & Schedules
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }} className="admin-metrics-grid">
          {/* Total Bookings */}
          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Total Bookings</span>
              <span style={{ fontSize: '1.2rem' }}>📅</span>
            </div>
            <h3 style={{ fontSize: '1.85rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
              {stats.bookingStats.totalBookings}
            </h3>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#8B5CF6' }} />
          </div>

          {/* Pending Bookings */}
          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Pending Requests</span>
              <span style={{ fontSize: '1.2rem' }}>🕒</span>
            </div>
            <h3 style={{ fontSize: '1.85rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
              {stats.bookingStats.pendingBookings}
            </h3>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#F59E0B' }} />
          </div>

          {/* Completed Bookings */}
          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Completed Bookings</span>
              <span style={{ fontSize: '1.2rem' }}>✅</span>
            </div>
            <h3 style={{ fontSize: '1.85rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
              {stats.bookingStats.completedBookings}
            </h3>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#10B981' }} />
          </div>

          {/* Cancelled Bookings */}
          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Cancelled Bookings</span>
              <span style={{ fontSize: '1.2rem' }}>❌</span>
            </div>
            <h3 style={{ fontSize: '1.85rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
              {stats.bookingStats.cancelledBookings}
            </h3>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#DC2626' }} />
          </div>
        </div>
      </div>

      {/* 3. REVENUE STATISTICS GRID */}
      <div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '850', color: '#1E293B', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
          System Gross Revenue (INR)
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }} className="admin-revenue-grid">
          {/* Total Revenue */}
          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Gross Revenue</span>
              <span style={{ fontSize: '1.2rem' }}>💰</span>
            </div>
            <h3 style={{ fontSize: '1.85rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
              {formatCurrency(stats.revenueStats.totalRevenue)}
            </h3>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#7C3AED' }} />
          </div>

          {/* Today's Revenue */}
          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Today's Earnings</span>
              <span style={{ fontSize: '1.2rem' }}>📈</span>
            </div>
            <h3 style={{ fontSize: '1.85rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
              {formatCurrency(stats.revenueStats.todayRevenue)}
            </h3>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#3B82F6' }} />
          </div>

          {/* Monthly Revenue */}
          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Monthly Earnings</span>
              <span style={{ fontSize: '1.2rem' }}>🗓️</span>
            </div>
            <h3 style={{ fontSize: '1.85rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
              {formatCurrency(stats.revenueStats.monthlyRevenue)}
            </h3>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#10B981' }} />
          </div>
        </div>
      </div>

      {/* 4. CHARTS PANELS */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '1.5rem' }} className="admin-dashboard-panels">
        {/* Chart A: Registrations by Month */}
        <div style={{ background: '#ffffff', borderRadius: '24px', padding: '1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)' }}>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 0.25rem 0', color: '#0F172A', fontFamily: 'var(--font-display)' }}>Registrations Trend (2026)</h3>
          <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', marginBottom: '1.5rem' }}>Customers (Blue) vs Workers (Orange)</span>
          
          <div style={{ width: '100%', height: '200px', position: 'relative' }}>
            {maxRegCount > 0 ? (
              <svg width="100%" height="100%" viewBox="0 0 500 180" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="customer-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.25"/>
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0"/>
                  </linearGradient>
                  <linearGradient id="worker-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F97316" stopOpacity="0.25"/>
                    <stop offset="100%" stopColor="#F97316" stopOpacity="0.0"/>
                  </linearGradient>
                </defs>
                <line x1="20" y1="30" x2="480" y2="30" stroke="#F1F5F9" strokeWidth="1"/>
                <line x1="20" y1="80" x2="480" y2="80" stroke="#F1F5F9" strokeWidth="1"/>
                <line x1="20" y1="130" x2="480" y2="130" stroke="#F1F5F9" strokeWidth="1"/>
                <line x1="20" y1="160" x2="480" y2="160" stroke="#E2E8F0" strokeWidth="1.5"/>

                <path d={customerAreaPath} fill="url(#customer-gradient)"/>
                <path d={workerAreaPath} fill="url(#worker-gradient)"/>

                <path d={customerPath} fill="none" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round"/>
                <path d={workerPath} fill="none" stroke="#F97316" strokeWidth="3" strokeLinecap="round"/>

                {customerPoints.map((pt, idx) => {
                  const [cx, cy] = pt.split(',');
                  return <circle key={`c-${idx}`} cx={cx} cy={cy} r="4" fill="#3B82F6" stroke="#ffffff" strokeWidth="1.5"/>
                })}
                {workerPoints.map((pt, idx) => {
                  const [cx, cy] = pt.split(',');
                  return <circle key={`w-${idx}`} cx={cx} cy={cy} r="4" fill="#F97316" stroke="#ffffff" strokeWidth="1.5"/>
                })}
              </svg>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94A3B8', fontSize: '0.8rem' }}>
                No registration data available for this year
              </div>
            )}
            
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 1rem 0 1rem', fontSize: '0.65rem', color: '#64748B', fontWeight: 'bold' }}>
              {months.map(m => <span key={m}>{m}</span>)}
            </div>
          </div>
        </div>

        {/* Chart B: Bookings by Category */}
        <div style={{ background: '#ffffff', borderRadius: '24px', padding: '1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 1.25rem 0', color: '#0F172A', fontFamily: 'var(--font-display)' }}>Bookings by Category</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', flex: 1, overflowY: 'auto' }}>
            {bookingsByCategorySorted.map((cat, i) => {
              const widthPct = `${(cat.count / maxCatCount) * 100}%`;
              return (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#1E293B', fontWeight: '700' }}>
                    <span>{cat.category}</span>
                    <span style={{ color: '#64748B' }}>{cat.count} ({((cat.count / totalBookingsCount) * 100).toFixed(0)}%)</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: widthPct, height: '100%', background: 'linear-gradient(90deg, #7C3AED, #A78BFA)', borderRadius: '999px' }} />
                  </div>
                </div>
              );
            })}

            {bookingsByCategorySorted.length === 0 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: '#94A3B8', fontSize: '0.8rem' }}>
                No category metrics recorded
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 5. BOOKING STATUS DISTRIBUTION BAR CHART */}
      <div style={{ background: '#ffffff', borderRadius: '24px', padding: '1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)' }}>
        <h3 style={{ fontSize: '1.1rem', margin: '0 0 1.5rem 0', color: '#0F172A', fontFamily: 'var(--font-display)' }}>Booking Status Distribution</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '1rem', height: '140px', alignItems: 'end', paddingBottom: '0.5rem', borderBottom: '1px solid #F1F5F9' }} className="admin-status-bars">
          {Object.keys(stats.charts.bookingStatusDistribution).map((status) => {
            const count = stats.charts.bookingStatusDistribution[status];
            const heightPct = maxStatusCount > 0 ? `${(count / maxStatusCount) * 90}%` : '0%';
            return (
              <div key={status} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', height: '100%', justifyContent: 'end' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: '750', color: '#0F172A' }}>{count}</span>
                <div style={{
                  width: '32px',
                  height: heightPct,
                  background: statusColors[status] || '#CBD5E1',
                  borderRadius: '6px 6px 0 0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                  transition: 'height 0.3s ease-out'
                }} />
                <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#64748B' }}>{statusLabels[status] || status}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. RECENT ACTIVITY LISTS */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '1.5rem' }} className="admin-activity-panels">
        
        {/* Recent Registrations */}
        <div style={{ background: '#ffffff', borderRadius: '24px', padding: '1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)' }}>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 1rem 0', color: '#0F172A', fontFamily: 'var(--font-display)' }}>Recent Registrations</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {stats.recentUsers.map((u, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: i < stats.recentUsers.length - 1 ? '1px solid #F1F5F9' : 'none', paddingBottom: '0.5rem' }}>
                <div style={{ textAlign: 'left', minWidth: 0, flex: 1 }}>
                  <strong style={{ fontSize: '0.85rem', color: '#0F172A', display: 'block' }}>@{u.username}</strong>
                  <span style={{ fontSize: '0.7rem', color: '#64748B', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'end', gap: '4px' }}>
                  <span style={{
                    fontSize: '0.65rem',
                    fontWeight: '800',
                    textTransform: 'uppercase',
                    padding: '2px 8px',
                    borderRadius: '20px',
                    background: u.role === 'service_partner' ? '#FFF7ED' : '#EFF6FF',
                    color: u.role === 'service_partner' ? '#F97316' : '#3B82F6'
                  }}>
                    {u.role === 'service_partner' ? 'Worker' : 'Customer'}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: '#94A3B8' }}>{new Date(u.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))}

            {stats.recentUsers.length === 0 && (
              <div style={{ textAlign: 'center', padding: '2rem 0', color: '#94A3B8', fontSize: '0.85rem' }}>
                No recent user registrations found
              </div>
            )}
          </div>
        </div>

        {/* Recent Job Requests */}
        <div style={{ background: '#ffffff', borderRadius: '24px', padding: '1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)' }}>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 1rem 0', color: '#0F172A', fontFamily: 'var(--font-display)' }}>Recent Service Postings</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {stats.recentJobs.map((j, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: i < stats.recentJobs.length - 1 ? '1px solid #F1F5F9' : 'none', paddingBottom: '0.5rem' }}>
                <div style={{ textAlign: 'left', minWidth: 0, flex: 1 }}>
                  <strong style={{ fontSize: '0.85rem', color: '#0F172A', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{j.title}</strong>
                  <span style={{ fontSize: '0.7rem', color: '#64748B' }}>Posted by @{j.patron?.username || 'Client'}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'end', gap: '4px' }}>
                  <span style={{
                    fontSize: '0.65rem',
                    fontWeight: '800',
                    textTransform: 'uppercase',
                    padding: '2px 8px',
                    borderRadius: '20px',
                    background: j.status === 'approved' ? '#E1F5FE' : '#FFF3E0',
                    color: j.status === 'approved' ? '#0288D1' : '#F57C00'
                  }}>
                    {j.status}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: '#94A3B8' }}>{new Date(j.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))}

            {stats.recentJobs.length === 0 && (
              <div style={{ textAlign: 'center', padding: '2rem 0', color: '#94A3B8', fontSize: '0.85rem' }}>
                No recent service postings found
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
