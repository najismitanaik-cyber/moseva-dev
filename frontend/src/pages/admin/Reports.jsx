import { useState, useEffect } from 'react';
import api from '../../services/api';

export default function AdminReports() {
  const [reportsData, setReportsData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReports = (active = true) => {
    api.get('/admin/reports')
      .then(res => {
        if (active) {
          setReportsData(res.data.data);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error('Error fetching admin reports', err);
        if (active) {
          setLoading(false);
        }
      });
  };

  useEffect(() => {
    let active = true;
    fetchReports(active);
    return () => {
      active = false;
    };
  }, []);

  const handleRetry = () => {
    setLoading(true);
    fetchReports(true);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', gap: '1rem', color: '#64748B' }}>
        <span style={{ fontSize: '2rem', animation: 'spin 1.5s linear infinite' }}>🔄</span>
        <span style={{ fontSize: '0.9rem', fontWeight: '700' }}>Loading financial intelligence...</span>
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!reportsData) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#EF4444' }}>
        <h3>Failed to load platform reports.</h3>
        <button onClick={handleRetry} style={{ marginTop: '1rem', padding: '0.5rem 1rem', background: '#2563EB', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
          Retry
        </button>
      </div>
    );
  }

  const { metrics, ledger, charts, topWorkers } = reportsData;

  // Revenue by Month calculations
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const maxRevenue = Math.max(1, ...charts.revenueByMonth.map(m => m.revenue));
  const revenuePoints = charts.revenueByMonth.map((m, i) => {
    const x = 30 + i * (440 / 11);
    const y = 150 - (m.revenue / maxRevenue) * 110;
    return `${x},${y}`;
  });
  const revenuePath = `M ${revenuePoints.join(' L ')}`;
  const revenueAreaPath = revenuePoints.length > 0 ? `${revenuePath} L 470,160 L 30,160 Z` : '';

  // Customer Registration Trends calculations
  const maxRegistration = Math.max(1, ...charts.customerRegistrationTrends.map(m => m.count));
  const registrationPoints = charts.customerRegistrationTrends.map((m, i) => {
    const x = 30 + i * (440 / 11);
    const y = 150 - (m.count / maxRegistration) * 110;
    return `${x},${y}`;
  });
  const registrationPath = `M ${registrationPoints.join(' L ')}`;
  const registrationAreaPath = registrationPoints.length > 0 ? `${registrationPath} L 470,160 L 30,160 Z` : '';

  // Bookings by Category calculations
  const totalBookingsCount = charts.bookingsByCategory.reduce((acc, curr) => acc + curr.count, 0) || 1;
  const bookingsByCategorySorted = [...charts.bookingsByCategory].sort((a, b) => b.count - a.count);
  const maxCatCount = Math.max(1, ...bookingsByCategorySorted.map(c => c.count));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', textAlign: 'left', paddingBottom: '3rem' }} className="animate-fade-in">
      
      {/* Header title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.85rem', color: '#0F172A', fontWeight: '900', fontFamily: 'var(--font-display)', margin: 0 }}>
            Platform Revenue & Audit Reports
          </h2>
          <span style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: '500' }}>
            Audit financial settlement logs, commission distributions, and service performance trends.
          </span>
        </div>
        <button 
          style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#7C3AED', fontSize: '0.8rem', cursor: 'pointer', fontWeight: '700', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }} 
          onClick={handleRetry}
        >
          🔄 Refresh Reports
        </button>
      </div>

      {/* 1. REVENUE METRICS ROW */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }} className="admin-metrics-grid">
        {/* Total Revenue */}
        <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Gross Revenue</span>
            <span style={{ fontSize: '1.2rem' }}>💰</span>
          </div>
          <h3 style={{ fontSize: '1.75rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
            {formatCurrency(metrics.totalRevenue)}
          </h3>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#7C3AED' }} />
        </div>

        {/* Today's Revenue */}
        <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Today's Revenue</span>
            <span style={{ fontSize: '1.2rem' }}>⚡</span>
          </div>
          <h3 style={{ fontSize: '1.75rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
            {formatCurrency(metrics.todayRevenue)}
          </h3>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#3B82F6' }} />
        </div>

        {/* Monthly Revenue */}
        <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Monthly Revenue</span>
            <span style={{ fontSize: '1.2rem' }}>🗓️</span>
          </div>
          <h3 style={{ fontSize: '1.75rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
            {formatCurrency(metrics.monthlyRevenue)}
          </h3>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#10B981' }} />
        </div>

        {/* Platform Commission */}
        <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '750', textTransform: 'uppercase' }}>Platform Commission (20%)</span>
            <span style={{ fontSize: '1.2rem' }}>🏦</span>
          </div>
          <h3 style={{ fontSize: '1.75rem', margin: '0.5rem 0 0 0', fontWeight: '900', color: '#0F172A' }}>
            {formatCurrency(metrics.totalCommission)}
          </h3>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#F59E0B' }} />
        </div>
      </div>

      {/* 2. CHARTS GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.9fr 0.9fr', gap: '1.5rem' }} className="admin-dashboard-panels">
        {/* Monthly Revenue Chart */}
        <div style={{ background: '#ffffff', borderRadius: '24px', padding: '1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)' }}>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 0.25rem 0', color: '#0F172A', fontFamily: 'var(--font-display)' }}>Revenue Earnings Trend (2026)</h3>
          <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', marginBottom: '1.5rem' }}>Completed booking volume represented in INR (₹)</span>

          <div style={{ width: '100%', height: '180px', position: 'relative' }}>
            {metrics.totalRevenue > 0 ? (
              <svg width="100%" height="100%" viewBox="0 0 500 180" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="revenue-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.25"/>
                    <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.0"/>
                  </linearGradient>
                </defs>
                <line x1="20" y1="30" x2="480" y2="30" stroke="#F1F5F9" strokeWidth="1"/>
                <line x1="20" y1="80" x2="480" y2="80" stroke="#F1F5F9" strokeWidth="1"/>
                <line x1="20" y1="130" x2="480" y2="130" stroke="#F1F5F9" strokeWidth="1"/>
                <line x1="20" y1="160" x2="480" y2="160" stroke="#E2E8F0" strokeWidth="1.5"/>

                <path d={revenueAreaPath} fill="url(#revenue-gradient)"/>
                <path d={revenuePath} fill="none" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round"/>

                {revenuePoints.map((pt, idx) => {
                  const [cx, cy] = pt.split(',');
                  return (
                    <circle key={`rev-${idx}`} cx={cx} cy={cy} r="4" fill="#7C3AED" stroke="#ffffff" strokeWidth="1.5"/>
                  );
                })}
              </svg>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94A3B8', fontSize: '0.85rem' }}>
                No platform transactions completed
              </div>
            )}
            
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 1rem 0 1rem', fontSize: '0.65rem', color: '#64748B', fontWeight: 'bold' }}>
              {months.map(m => <span key={m}>{m}</span>)}
            </div>
          </div>
        </div>

        {/* Bookings by Category */}
        <div style={{ background: '#ffffff', borderRadius: '24px', padding: '1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 1.25rem 0', color: '#0F172A', fontFamily: 'var(--font-display)' }}>Volume by Category</h3>
          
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
                    <div style={{ width: widthPct, height: '100%', background: 'linear-gradient(90deg, #10B981, #34D399)', borderRadius: '999px' }} />
                  </div>
                </div>
              );
            })}

            {bookingsByCategorySorted.length === 0 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: '#94A3B8', fontSize: '0.85rem' }}>
                No completed categories found
              </div>
            )}
          </div>
        </div>

        {/* Gross Profit Allocation Donut */}
        <div style={{
          background: '#ffffff',
          borderRadius: '24px',
          padding: '1.5rem',
          border: '1px solid #E2E8F0',
          boxShadow: 'var(--shadow-premium)',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 0.25rem 0', color: '#0F172A', fontFamily: 'var(--font-display)' }}>Profit Allocation</h3>
          <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', marginBottom: '1.25rem' }}>Dynamic commission & revenue splits</span>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem', justifyContent: 'center', flex: 1 }}>
            <div style={{ position: 'relative', width: '110px', height: '110px' }}>
              <svg width="100%" height="100%" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="rgba(124,58,237,0.04)" strokeWidth="4.2"/>
                {/* Worker Share: 80% */}
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="#7C3AED" strokeWidth="4.2" strokeDasharray="80 20" strokeDashoffset="25"/>
                {/* Platform Share: 10% */}
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="#3B82F6" strokeWidth="4.2" strokeDasharray="10 90" strokeDashoffset="45"/>
                {/* Operational Allocation: 10% */}
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="#F59E0B" strokeWidth="4.2" strokeDasharray="10 90" strokeDashoffset="35"/>
              </svg>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translateY(-50%) translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '80%' }}>
                <span style={{ fontSize: '0.55rem', color: '#64748B', textTransform: 'uppercase', fontWeight: '800' }}>Revenue</span>
                <span style={{ fontSize: '0.75rem', fontWeight: '900', color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%', textAlign: 'center' }}>
                  {formatCurrency(metrics.totalRevenue)}
                </span>
              </div>
            </div>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.725rem', textAlign: 'left' }}>
              {[
                { label: 'Worker Share (80%)', value: metrics.totalRevenue * 0.80, color: '#7C3AED' },
                { label: 'Commission (10%)', value: metrics.totalRevenue * 0.10, color: '#3B82F6' },
                { label: 'Operational (10%)', value: metrics.totalRevenue * 0.10, color: '#F59E0B' }
              ].map((item, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.color, display: 'inline-block' }} />
                    {item.label}
                  </span>
                  <strong style={{ color: '#0F172A' }}>{formatCurrency(item.value)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. TOP WORKERS & CUSTOMER REGISTRATIONS ROW */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '1.5rem' }} className="admin-activity-panels">
        {/* Top Workers List */}
        <div style={{ background: '#ffffff', borderRadius: '24px', padding: '1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)' }}>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 0.25rem 0', color: '#0F172A', fontFamily: 'var(--font-display)' }}>Top Performers</h3>
          <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', marginBottom: '1rem' }}>Workers sorted by completed job volume</span>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {topWorkers.map((w, i) => (
              <div key={w.userId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: i < topWorkers.length - 1 ? '1px solid #F1F5F9' : 'none', paddingBottom: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0, border: '1px solid #E2E8F0', overflow: 'hidden' }}>
                    {w.avatarUrl ? <img src={w.avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '👤'}
                  </div>
                  <div style={{ textAlign: 'left', minWidth: 0 }}>
                    <strong style={{ fontSize: '0.85rem', color: '#0F172A', display: 'block' }}>{w.firstName} {w.lastName}</strong>
                    <span style={{ fontSize: '0.7rem', color: '#64748B', display: 'block' }}>@{w.username}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'end', gap: '2px' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#10B981' }}>{formatCurrency(w.totalEarnings)}</span>
                  <span style={{ fontSize: '0.65rem', color: '#94A3B8', fontWeight: '600' }}>{w.completedJobsCount} Gigs</span>
                </div>
              </div>
            ))}

            {topWorkers.length === 0 && (
              <div style={{ textAlign: 'center', padding: '2rem 0', color: '#94A3B8', fontSize: '0.85rem' }}>
                No worker performance records found
              </div>
            )}
          </div>
        </div>

        {/* Customer Registration Trends Chart */}
        <div style={{ background: '#ffffff', borderRadius: '24px', padding: '1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-premium)' }}>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 0.25rem 0', color: '#0F172A', fontFamily: 'var(--font-display)' }}>Customer Signup Trends</h3>
          <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', marginBottom: '1.5rem' }}>Monthly client account creation metrics (2026)</span>

          <div style={{ width: '100%', height: '160px', position: 'relative' }}>
            {maxRegistration > 0 ? (
              <svg width="100%" height="100%" viewBox="0 0 500 180" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="customer-reg-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.25"/>
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0"/>
                  </linearGradient>
                </defs>
                <line x1="20" y1="30" x2="480" y2="30" stroke="#F1F5F9" strokeWidth="1"/>
                <line x1="20" y1="80" x2="480" y2="80" stroke="#F1F5F9" strokeWidth="1"/>
                <line x1="20" y1="130" x2="480" y2="130" stroke="#F1F5F9" strokeWidth="1"/>
                <line x1="20" y1="160" x2="480" y2="160" stroke="#E2E8F0" strokeWidth="1.5"/>

                <path d={registrationAreaPath} fill="url(#customer-reg-gradient)"/>
                <path d={registrationPath} fill="none" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round"/>

                {registrationPoints.map((pt, idx) => {
                  const [cx, cy] = pt.split(',');
                  return (
                    <circle key={`reg-${idx}`} cx={cx} cy={cy} r="4" fill="#3B82F6" stroke="#ffffff" strokeWidth="1.5"/>
                  );
                })}
              </svg>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94A3B8', fontSize: '0.85rem' }}>
                No customer registration logs available
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 1rem 0 1rem', fontSize: '0.65rem', color: '#64748B', fontWeight: 'bold' }}>
              {months.map(m => <span key={m}>{m}</span>)}
            </div>
          </div>
        </div>
      </div>

      {/* 4. TRANSACTION LEDGER TABLE */}
      <div style={{
        background: '#ffffff',
        borderRadius: '24px',
        padding: '2rem',
        border: '1px solid #E2E8F0',
        boxShadow: 'var(--shadow-premium)'
      }}>
        <h3 style={{ fontSize: '1.1rem', margin: '0 0 0.25rem 0', color: '#0F172A', fontFamily: 'var(--font-display)' }}>Platform Transaction Ledger</h3>
        <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', marginBottom: '1.25rem' }}>Audited completed agreements requiring settlement distribution.</span>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B' }}>
                <th style={{ padding: '0.75rem 0.5rem' }}>Date</th>
                <th style={{ padding: '0.75rem 0.5rem' }}>Booking ID</th>
                <th style={{ padding: '0.75rem 0.5rem' }}>Customer</th>
                <th style={{ padding: '0.75rem 0.5rem' }}>Service Partner</th>
                <th style={{ padding: '0.75rem 0.5rem' }}>Category</th>
                <th style={{ padding: '0.75rem 0.5rem' }}>Booking Amount</th>
                <th style={{ padding: '0.75rem 0.5rem' }}>Commission (20%)</th>
                <th style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>Payment Status</th>
              </tr>
            </thead>
            <tbody>
              {ledger.map((log) => (
                <tr key={log.bookingId} style={{ borderBottom: '1px solid #F8FAFC', color: '#334155' }}>
                  <td style={{ padding: '0.85rem 0.5rem', whiteSpace: 'nowrap' }}>
                    {new Date(log.transactionDate).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '0.85rem 0.5rem', fontFamily: 'monospace', color: '#7C3AED', fontWeight: 'bold' }}>
                    #{log.bookingId.substring(0, 8).toUpperCase()}
                  </td>
                  <td style={{ padding: '0.85rem 0.5rem', fontWeight: '600', color: '#0F172A' }}>
                    {log.customerName}
                  </td>
                  <td style={{ padding: '0.85rem 0.5rem' }}>
                    {log.workerName}
                  </td>
                  <td style={{ padding: '0.85rem 0.5rem', color: '#475569' }}>
                    {log.category}
                  </td>
                  <td style={{ padding: '0.85rem 0.5rem', fontWeight: '700', color: '#0F172A' }}>
                    {formatCurrency(log.bookingAmount)}
                  </td>
                  <td style={{ padding: '0.85rem 0.5rem', color: '#F59E0B', fontWeight: '700' }}>
                    {formatCurrency(log.commission)}
                  </td>
                  <td style={{ padding: '0.85rem 0.5rem', textAlign: 'right' }}>
                    <span style={{ fontSize: '0.65rem', padding: '2px 8px', borderRadius: '20px', background: 'rgba(16,185,129,0.1)', color: '#10B981', fontWeight: '700' }}>
                      {log.paymentStatus}
                    </span>
                  </td>
                </tr>
              ))}
              
              {ledger.length === 0 && (
                <tr>
                  <td colSpan="8" style={{ padding: '2.5rem 0.5rem', textAlign: 'center', color: '#94A3B8', fontSize: '0.85rem' }}>
                    No transactions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
