import React from 'react';

export default function WorkerEarnings() {
  const earningsLogs = [
    { id: 'tx_1', date: '25 May 2026', type: 'Residential Deep Clean', amount: 369.00, status: 'Credited' },
    { id: 'tx_2', date: '24 May 2026', type: 'AC Diagnostics & Repair', amount: 450.00, status: 'Credited' },
    { id: 'tx_3', date: '20 May 2026', type: 'Sanitization Scrub', amount: 369.00, status: 'Credited' },
    { id: 'tx_4', date: '18 May 2026', type: 'Kitchen Disinfection', amount: 550.00, status: 'Credited' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', padding: '1.5rem', textAlign: 'left' }} className="animate-fade-in">
      <div>
        <h3 style={{ fontSize: '1.35rem', color: '#0F172A', fontWeight: '800', fontFamily: 'var(--font-display)', margin: 0 }}>
          Earnings Summary
        </h3>
        <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Track payouts, wallet settlements, and business metrics.</span>
      </div>

      {/* Stats cards row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }} className="worker-metrics-grid">
        {[
          { title: "Today's Revenue", val: "₹1,250", color: "#FF6B00", icon: "💵" },
          { title: "This Week Revenue", val: "₹4,250", color: "#10B981", icon: "🗓️" },
          { title: "Platform Total Settled", val: "₹12,650", color: "#6366F1", icon: "🛡️" }
        ].map((metric, idx) => (
          <div key={idx} style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '20px', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', fontWeight: '700' }}>{metric.title}</span>
              <span style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0F172A', margin: '4px 0', display: 'block', fontFamily: 'var(--font-display)' }}>{metric.val}</span>
            </div>
            <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', color: metric.color }}>
              {metric.icon}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' }} className="worker-dashboard-panels">
        
        {/* SVG interactive chart */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', fontWeight: '700', textTransform: 'uppercase' }}>Weekly Growth Curve</span>
              <h3 style={{ fontSize: '1.8rem', color: '#FF6B00', margin: '2px 0 0 0', fontWeight: '800', fontFamily: 'var(--font-display)' }}>₹4,250</h3>
            </div>
            <span style={{ background: '#FFF7ED', border: '1px solid #FFD8A8', fontSize: '0.65rem', padding: '4px 10px', borderRadius: '8px', fontWeight: '700', color: '#FF6B00' }}>Weekly ▾</span>
          </div>

          <div style={{ position: 'relative', height: '180px', borderBottom: '2px solid #CBD5E1', borderLeft: '2px solid #CBD5E1', margin: '2rem 1rem 1rem 2rem', padding: '10px' }}>
            <svg width="100%" height="100%" viewBox="0 0 300 150" style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id="chartGlowWorker" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#FF6B00" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d="M 0 130 L 75 100 L 150 40 L 225 80 L 300 10" fill="none" stroke="#FF6B00" strokeWidth="4" />
              <path d="M 0 130 L 75 100 L 150 40 L 225 80 L 300 10 L 300 150 L 0 150 Z" fill="url(#chartGlowWorker)" />
              <circle cx="150" cy="40" r="5" fill="#FF6B00" />
              <circle cx="300" cy="10" r="5" fill="#FF6B00" />
            </svg>

            {/* Labels */}
            <span style={{ position: 'absolute', bottom: '-22px', left: '0%', fontSize: '0.6rem', color: '#64748B' }}>Mon</span>
            <span style={{ position: 'absolute', bottom: '-22px', left: '25%', fontSize: '0.6rem', color: '#64748B' }}>Tue</span>
            <span style={{ position: 'absolute', bottom: '-22px', left: '50%', fontSize: '0.6rem', color: '#64748B' }}>Wed</span>
            <span style={{ position: 'absolute', bottom: '-22px', left: '75%', fontSize: '0.6rem', color: '#64748B' }}>Thu</span>
            <span style={{ position: 'absolute', bottom: '-22px', left: '95%', fontSize: '0.6rem', color: '#64748B' }}>Fri</span>
          </div>
        </div>

        {/* Payout records */}
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0F172A', marginBottom: '1.25rem', fontFamily: 'var(--font-display)', margin: 0 }}>
            Recent Settlement Logs
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.25rem' }}>
            {earningsLogs.map((log) => (
              <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F8FAFC', padding: '0.75rem 1rem', borderRadius: '14px', border: '1px solid #E2E8F0', fontSize: '0.8rem' }}>
                <div style={{ textAlign: 'left' }}>
                  <span style={{ fontWeight: '800', color: '#1E293B', display: 'block' }}>{log.type}</span>
                  <span style={{ fontSize: '0.65rem', color: '#64748B' }}>{log.date} • {log.id.toUpperCase()}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontWeight: '800', color: '#10B981', display: 'block' }}>+₹{log.amount}</span>
                  <span style={{ fontSize: '0.65rem', color: '#10B981', fontWeight: '700' }}>{log.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
