import React from 'react';

export default function AdminReports() {
  const financialLogs = [
    { date: '25 May 2026', ref: 'SETTLE_84930', revenue: '₹12,450', tax: '₹2,241', profit: '₹10,209', status: 'Cleared' },
    { date: '24 May 2026', ref: 'SETTLE_84929', revenue: '₹18,900', tax: '₹3,402', profit: '₹15,498', status: 'Cleared' },
    { date: '23 May 2026', ref: 'SETTLE_84928', revenue: '₹9,800', tax: '₹1,764', profit: '₹8,036', status: 'Cleared' },
    { date: '22 May 2026', ref: 'SETTLE_84927', revenue: '₹15,400', tax: '₹2,772', profit: '₹12,628', status: 'Cleared' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', textAlign: 'left' }} className="animate-fade-in">
      <div>
        <h2 style={{ fontSize: '1.8rem', color: '#1E293B', fontWeight: '800', fontFamily: 'var(--font-display)', margin: 0 }}>
          Revenue & Analytics Reports
        </h2>
        <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Audit financial settlement distributions, platform tax, and profit gains.</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.75rem' }} className="admin-dashboard-panels">
        
        {/* Settlement records */}
        <div style={{
          background: '#ffffff',
          borderRadius: '24px',
          padding: '2rem',
          border: '1px solid #E9D5FF',
          boxShadow: 'var(--shadow-premium)'
        }}>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 1.25rem 0', color: '#0F172A' }}>Platform Transaction Ledger</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E9D5FF', color: '#64748B' }}>
                  <th style={{ padding: '0.75rem 0.25rem' }}>Date</th>
                  <th style={{ padding: '0.75rem 0.25rem' }}>Reference ID</th>
                  <th style={{ padding: '0.75rem 0.25rem' }}>Gross Revenue</th>
                  <th style={{ padding: '0.75rem 0.25rem' }}>GST Tax (18%)</th>
                  <th style={{ padding: '0.75rem 0.25rem' }}>Net Profit</th>
                  <th style={{ padding: '0.75rem 0.25rem', textAlign: 'right' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {financialLogs.map((log, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #F3E8FF', color: '#334155' }}>
                    <td style={{ padding: '0.85rem 0.25rem' }}>{log.date}</td>
                    <td style={{ padding: '0.85rem 0.25rem', fontFamily: 'monospace', color: '#7C3AED', fontWeight: 'bold' }}>{log.ref}</td>
                    <td style={{ padding: '0.85rem 0.25rem' }}>{log.revenue}</td>
                    <td style={{ padding: '0.85rem 0.25rem', color: '#F59E0B', fontWeight: '600' }}>{log.tax}</td>
                    <td style={{ padding: '0.85rem 0.25rem', fontWeight: 'bold', color: '#10B981' }}>{log.profit}</td>
                    <td style={{ padding: '0.85rem 0.25rem', textAlign: 'right' }}>
                      <span style={{ fontSize: '0.65rem', padding: '2px 8px', borderRadius: '20px', background: 'rgba(16,185,129,0.1)', color: '#10B981', fontWeight: '700' }}>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Profit share Donut */}
        <div style={{
          background: '#ffffff',
          borderRadius: '24px',
          padding: '2rem',
          border: '1px solid #E9D5FF',
          boxShadow: 'var(--shadow-premium)'
        }}>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 1.25rem 0', color: '#0F172A' }}>Gross Profit Allocation</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', marginTop: '1rem' }}>
            <div style={{ position: 'relative', width: '130px', height: '130px' }}>
              <svg width="100%" height="100%" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="rgba(124,58,237,0.04)" strokeWidth="4.2"/>
                {/* Partner share: 70% */}
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="#7C3AED" strokeWidth="4.2" strokeDasharray="70 30" strokeDashoffset="25"/>
                {/* Platform share: 20% */}
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="#8B5CF6" strokeWidth="4.2" strokeDasharray="20 80" strokeDashoffset="55"/>
                {/* System maintenance / taxes: 10% */}
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="#C084FC" strokeWidth="4.2" strokeDasharray="10 90" strokeDashoffset="35"/>
              </svg>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translateY(-50%) translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '0.5rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 'bold' }}>Revenue</span>
                <span style={{ fontSize: '0.9rem', fontWeight: '800', color: '#0F172A' }}>₹12.4L</span>
              </div>
            </div>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.75rem', textAlign: 'left' }}>
              {[
                { label: 'Service Partners Share', percent: '70%', color: '#7C3AED' },
                { label: 'MoSeva Commission (20%)', percent: '20%', color: '#8B5CF6' },
                { label: 'Platform Tax & Operations (10%)', percent: '10%', color: '#C084FC' }
              ].map((item, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.color, display: 'inline-block' }} />
                    {item.label}
                  </span>
                  <strong style={{ color: '#0F172A' }}>{item.percent}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
