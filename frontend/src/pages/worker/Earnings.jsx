import { useState, useEffect } from 'react';
import api from '../../services/api';

export default function WorkerEarnings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEarnings = (active = true) => {
    api.get('/bookings')
      .then(res => {
        if (active) {
          setBookings(res.data.data || []);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error('Error fetching bookings for earnings', err);
        if (active) {
          setLoading(false);
        }
      });
  };

  useEffect(() => {
    let active = true;
    fetchEarnings(active);
    return () => {
      active = false;
    };
  }, []);

  const handleRetry = () => {
    setLoading(true);
    fetchEarnings(true);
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
        <span style={{ fontSize: '0.9rem', fontWeight: '700' }}>Fetching earnings statistics...</span>
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  const completedBookings = bookings.filter(b => b.status === 'completed');

  // Compute last 7 calendar days statistics
  const days = [];
  const earningsPerDay = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    days.push(d);

    const nextDay = new Date(d);
    nextDay.setDate(nextDay.getDate() + 1);

    const dayEarnings = completedBookings
      .filter(b => {
        const bDate = new Date(b.updated_at || b.createdAt);
        return bDate >= d && bDate < nextDay;
      })
      .reduce((sum, b) => sum + parseFloat(b.proposedPrice || 0), 0);
    earningsPerDay.push(dayEarnings);
  }

  // Earnings computations
  const todayEarnings = earningsPerDay[6];
  const weeklyEarnings = earningsPerDay.reduce((sum, val) => sum + val, 0);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyEarnings = completedBookings
    .filter(b => {
      const d = new Date(b.updated_at || b.createdAt);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((sum, b) => sum + parseFloat(b.proposedPrice || 0), 0);

  const totalEarnings = completedBookings.reduce((sum, b) => sum + parseFloat(b.proposedPrice || 0), 0);
  const completedJobsCount = completedBookings.length;

  // Chart rendering math
  const maxVal = Math.max(100, ...earningsPerDay);
  const chartPoints = earningsPerDay.map((val, i) => {
    const x = i * 50;
    const y = 140 - (val / maxVal) * 120;
    return `${x},${y}`;
  });
  const linePath = `M ${chartPoints.join(' L ')}`;
  const areaPath = chartPoints.length > 0 ? `${linePath} L 300,150 L 0,150 Z` : '';
  const dayLabels = days.map(d => d.toLocaleDateString('en-US', { weekday: 'short' }));

  // Recent settlement logs mappings
  const earningsLogs = completedBookings.slice(0, 5).map((b) => ({
    id: b.bookingId,
    date: new Date(b.updated_at || b.createdAt).toLocaleDateString(),
    type: b.job?.title?.replace('Direct Booking: ', '') || b.job?.category?.name || 'Household Service',
    amount: parseFloat(b.proposedPrice) || 0,
    status: 'Credited'
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', padding: '1.5rem', textAlign: 'left' }} className="animate-fade-in">
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.35rem', color: '#0F172A', fontWeight: '800', fontFamily: 'var(--font-display)', margin: 0 }}>
            Earnings Workspace
          </h3>
          <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Track payouts, weekly settlements, and completed gig summaries.</span>
        </div>
        <button 
          style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#FF6B00', fontSize: '0.8rem', cursor: 'pointer', fontWeight: '700', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }} 
          onClick={handleRetry}
        >
          🔄 Refresh Earnings
        </button>
      </div>

      {/* Stats Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }} className="worker-metrics-grid">
        {/* Today's Revenue */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '20px', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', fontWeight: '700' }}>Today's Revenue</span>
            <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', margin: '4px 0', display: 'block', fontFamily: 'var(--font-display)' }}>
              {formatCurrency(todayEarnings)}
            </span>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.15rem', color: '#FF6B00' }}>
            💵
          </div>
        </div>

        {/* Weekly Revenue */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '20px', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', fontWeight: '700' }}>Weekly Revenue</span>
            <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', margin: '4px 0', display: 'block', fontFamily: 'var(--font-display)' }}>
              {formatCurrency(weeklyEarnings)}
            </span>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.15rem', color: '#10B981' }}>
            🗓️
          </div>
        </div>

        {/* Monthly Revenue */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '20px', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', fontWeight: '700' }}>Monthly Revenue</span>
            <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', margin: '4px 0', display: 'block', fontFamily: 'var(--font-display)' }}>
              {formatCurrency(monthlyEarnings)}
            </span>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.15rem', color: '#6366F1' }}>
            📈
          </div>
        </div>

        {/* Total Settled / Completed */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '20px', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', fontWeight: '700' }}>Total Settled ({completedJobsCount} Gigs)</span>
            <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', margin: '4px 0', display: 'block', fontFamily: 'var(--font-display)' }}>
              {formatCurrency(totalEarnings)}
            </span>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.15rem', color: '#10B981' }}>
            ✓
          </div>
        </div>
      </div>

      {/* Double Panels */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' }} className="worker-dashboard-panels">
        
        {/* Weekly growth curve */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', fontWeight: '700', textTransform: 'uppercase' }}>Weekly Growth Curve</span>
              <h3 style={{ fontSize: '1.8rem', color: '#FF6B00', margin: '2px 0 0 0', fontWeight: '800', fontFamily: 'var(--font-display)' }}>
                {formatCurrency(weeklyEarnings)}
              </h3>
            </div>
            <span style={{ background: '#FFF7ED', border: '1px solid #FFD8A8', fontSize: '0.65rem', padding: '4px 10px', borderRadius: '8px', fontWeight: '700', color: '#FF6B00' }}>
              Weekly
            </span>
          </div>

          <div style={{ position: 'relative', height: '180px', borderBottom: '2px solid #CBD5E1', borderLeft: '2px solid #CBD5E1', margin: '2rem 1rem 1rem 2rem', padding: '10px' }}>
            {weeklyEarnings > 0 ? (
              <>
                <svg width="100%" height="100%" viewBox="0 0 300 150" style={{ overflow: 'visible' }}>
                  <defs>
                    <linearGradient id="chartGlowWorker" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#FF6B00" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path d={areaPath} fill="url(#chartGlowWorker)" />
                  <path d={linePath} fill="none" stroke="#FF6B00" strokeWidth="4" />
                  
                  {chartPoints.map((pt, idx) => {
                    const [cx, cy] = pt.split(',');
                    return (
                      <circle key={`pt-${idx}`} cx={cx} cy={cy} r="4" fill="#FF6B00" stroke="#ffffff" strokeWidth="1.5" />
                    );
                  })}
                </svg>

                {/* Day labels */}
                {dayLabels.map((lbl, idx) => {
                  const pct = `${(idx / 6) * 92}%`;
                  return (
                    <span key={idx} style={{ position: 'absolute', bottom: '-22px', left: pct, fontSize: '0.6rem', color: '#64748B', fontWeight: '700' }}>
                      {lbl}
                    </span>
                  );
                })}
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94A3B8', fontSize: '0.85rem' }}>
                No completed earnings recorded this week
              </div>
            )}
          </div>
        </div>

        {/* Payout Settlements List */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0F172A', marginBottom: '1.25rem', fontFamily: 'var(--font-display)', margin: 0 }}>
            Recent Settlement Logs
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.25rem', overflowY: 'auto', maxHeight: '230px' }}>
            {earningsLogs.map((log) => (
              <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F8FAFC', padding: '0.75rem 1rem', borderRadius: '14px', border: '1px solid #E2E8F0', fontSize: '0.8rem' }}>
                <div style={{ textAlign: 'left', minWidth: 0, flex: 1 }}>
                  <span style={{ fontWeight: '800', color: '#1E293B', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.type}</span>
                  <span style={{ fontSize: '0.65rem', color: '#64748B' }}>{log.date} • #{log.id.substring(0, 8).toUpperCase()}</span>
                </div>
                <div style={{ textAlign: 'right', marginLeft: '10px' }}>
                  <span style={{ fontWeight: '800', color: '#10B981', display: 'block' }}>+{formatCurrency(log.amount)}</span>
                  <span style={{ fontSize: '0.65rem', color: '#10B981', fontWeight: '700' }}>{log.status}</span>
                </div>
              </div>
            ))}

            {earningsLogs.length === 0 && (
              <div style={{ padding: '3rem 1rem', textAlign: 'center', color: '#94A3B8', fontSize: '0.85rem', background: '#F8FAFC', border: '1px dashed #CBD5E1', borderRadius: '16px' }}>
                No payout logs found
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
