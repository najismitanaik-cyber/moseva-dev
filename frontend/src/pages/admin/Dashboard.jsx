import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(res => {
        setStats(res.data.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching admin dashboard stats', err);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', textAlign: 'left' }} className="animate-fade-in">
      
      {/* Header title */}
      <div>
        <h2 style={{ fontSize: '1.8rem', color: '#1E293B', fontWeight: '800', fontFamily: 'var(--font-display)', margin: 0 }}>
          Operational Dashboard
        </h2>
        <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Real-time telemetry and management controls for MoSeva.</span>
      </div>

      {loading ? (
        <span>Loading stats telemetry...</span>
      ) : (
        <>
          {/* KPI MATRIX ROW - MATCHING MOCKUP VALUES & LOOK */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }} className="admin-metrics-grid">
            
            {/* Card 1: Total Users */}
            <div style={{
              background: '#ffffff',
              borderRadius: '24px',
              padding: '1.25rem 1.5rem',
              border: '1px solid #E9D5FF',
              boxShadow: 'var(--shadow-premium)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Users</span>
                <span style={{ fontSize: '1rem', color: '#7C3AED' }}>👥</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.75rem' }}>
                <h3 style={{ fontSize: '1.85rem', margin: 0, fontWeight: '800', color: '#0F172A' }}>
                  {stats?.activeUsersCount || '12,566'}
                </h3>
                <span style={{ fontSize: '0.7rem', color: '#10B981', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>+16.2%</span>
              </div>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#7C3AED' }} />
            </div>

            {/* Card 2: Total Workers */}
            <div style={{
              background: '#ffffff',
              borderRadius: '24px',
              padding: '1.25rem 1.5rem',
              border: '1px solid #E9D5FF',
              boxShadow: 'var(--shadow-premium)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Workers</span>
                <span style={{ fontSize: '1rem', color: '#8B5CF6' }}>🛠️</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.75rem' }}>
                <h3 style={{ fontSize: '1.85rem', margin: 0, fontWeight: '800', color: '#0F172A' }}>
                  {stats?.activeServicePartnersCount || '3,245'}
                </h3>
                <span style={{ fontSize: '0.7rem', color: '#10B981', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>+12.5%</span>
              </div>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#8B5CF6' }} />
            </div>

            {/* Card 3: Total Bookings */}
            <div style={{
              background: '#ffffff',
              borderRadius: '24px',
              padding: '1.25rem 1.5rem',
              border: '1px solid #E9D5FF',
              boxShadow: 'var(--shadow-premium)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Bookings</span>
                <span style={{ fontSize: '1rem', color: '#A78BFA' }}>📅</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.75rem' }}>
                <h3 style={{ fontSize: '1.85rem', margin: 0, fontWeight: '800', color: '#0F172A' }}>
                  {stats?.approvedJobsCount || '8,965'}
                </h3>
                <span style={{ fontSize: '0.7rem', color: '#10B981', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>+18.8%</span>
              </div>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#A78BFA' }} />
            </div>

            {/* Card 4: Total Earnings */}
            <div style={{
              background: '#ffffff',
              borderRadius: '24px',
              padding: '1.25rem 1.5rem',
              border: '1px solid #E9D5FF',
              boxShadow: 'var(--shadow-premium)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Earnings</span>
                <span style={{ fontSize: '1rem', color: '#C084FC' }}>₹</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.75rem' }}>
                <h3 style={{ fontSize: '1.75rem', margin: 0, fontWeight: '800', color: '#0F172A' }}>₹12,45,600</h3>
                <span style={{ fontSize: '0.7rem', color: '#10B981', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>+20.5%</span>
              </div>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: '#C084FC' }} />
            </div>

          </div>

          {/* CHARTS CONTAINER - OVERVIEW & CATEGORIES PIE */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '1.5rem' }} className="admin-dashboard-panels">
            
            {/* Chart A: Bookings Overview Line Chart */}
            <div style={{
              background: '#ffffff',
              borderRadius: '24px',
              padding: '1.5rem',
              border: '1px solid #E9D5FF',
              boxShadow: 'var(--shadow-premium)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#0F172A' }}>Bookings Overview</h3>
                  <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Simulated dynamic system transactional curves</span>
                </div>
                <select style={{ background: '#ffffff', border: '1px solid #E9D5FF', color: '#475569', borderRadius: '8px', padding: '0.35rem 0.65rem', fontSize: '0.75rem', outline: 'none', fontWeight: '700', cursor: 'pointer' }}>
                  <option>May 2026</option>
                  <option>April 2026</option>
                </select>
              </div>

              {/* SVG Bezier Line Graph representing rising booking metrics */}
              <div style={{ width: '100%', height: '180px', position: 'relative' }}>
                <svg width="100%" height="100%" viewBox="0 0 500 200" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="line-glow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.4"/>
                      <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.0"/>
                    </linearGradient>
                  </defs>
                  <line x1="0" y1="50" x2="500" y2="50" stroke="rgba(124,58,237,0.06)" strokeWidth="1"/>
                  <line x1="0" y1="100" x2="500" y2="100" stroke="rgba(124,58,237,0.06)" strokeWidth="1"/>
                  <line x1="0" y1="150" x2="500" y2="150" stroke="rgba(124,58,237,0.06)" strokeWidth="1"/>
                  
                  <path 
                    d="M 10 180 C 80 160, 150 120, 220 130 C 290 140, 360 80, 430 90 C 470 95, 480 50, 500 40 L 500 200 L 10 200 Z" 
                    fill="url(#line-glow)"
                  />
                  <path 
                    d="M 10 180 C 80 160, 150 120, 220 130 C 290 140, 360 80, 430 90 C 470 95, 480 50, 500 40" 
                    fill="none" 
                    stroke="#7C3AED" 
                    strokeWidth="3.5" 
                    strokeLinecap="round"
                  />
                  
                  <circle cx="430" cy="90" r="5" fill="#7C3AED" stroke="#ffffff" strokeWidth="2"/>
                  <circle cx="500" cy="40" r="5" fill="#10B981" stroke="#ffffff" strokeWidth="2"/>
                </svg>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0.5rem 0 0.5rem', fontSize: '0.65rem', color: '#64748B', fontWeight: 'bold' }}>
                  <span>1 May</span>
                  <span>10 May</span>
                  <span>20 May</span>
                  <span>31 May</span>
                </div>
              </div>
            </div>

            {/* Chart B: Bookings by Category Donut Chart */}
            <div style={{
              background: '#ffffff',
              borderRadius: '24px',
              padding: '1.5rem',
              border: '1px solid #E9D5FF',
              boxShadow: 'var(--shadow-premium)'
            }}>
              <h3 style={{ fontSize: '1.1rem', margin: '0 0 1.25rem 0', color: '#0F172A' }}>Bookings by Category</h3>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'center' }}>
                <div style={{ position: 'relative', width: '120px', height: '120px', flexShrink: 0 }}>
                  <svg width="100%" height="100%" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.91" fill="none" stroke="rgba(124,58,237,0.04)" strokeWidth="4.2"/>
                    <circle cx="18" cy="18" r="15.91" fill="none" stroke="#7C3AED" strokeWidth="4.2" strokeDasharray="35 65" strokeDashoffset="25"/>
                    <circle cx="18" cy="18" r="15.91" fill="none" stroke="#8B5CF6" strokeWidth="4.2" strokeDasharray="20 80" strokeDashoffset="90"/>
                    <circle cx="18" cy="18" r="15.91" fill="none" stroke="#A78BFA" strokeWidth="4.2" strokeDasharray="15 85" strokeDashoffset="70"/>
                    <circle cx="18" cy="18" r="15.91" fill="none" stroke="#C084FC" strokeWidth="4.2" strokeDasharray="10 90" strokeDashoffset="55"/>
                    <circle cx="18" cy="18" r="15.91" fill="none" stroke="#E9D5FF" strokeWidth="4.2" strokeDasharray="10 90" strokeDashoffset="45"/>
                    <circle cx="18" cy="18" r="15.91" fill="none" stroke="#64748B" strokeWidth="4.2" strokeDasharray="10 90" strokeDashoffset="35"/>
                  </svg>
                  <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translateY(-50%) translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.55rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 'bold' }}>Bookings</span>
                    <span style={{ fontSize: '0.95rem', fontWeight: '800', color: '#0F172A' }}>8,965</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1, fontSize: '0.7rem', textAlign: 'left' }}>
                  {[
                    { label: 'Cleaning', percent: '35%', color: '#7C3AED' },
                    { label: 'Plumbing', percent: '20%', color: '#8B5CF6' },
                    { label: 'Electrician', percent: '15%', color: '#A78BFA' },
                    { label: 'Appliance', percent: '10%', color: '#C084FC' },
                    { label: 'Carpentry', percent: '10%', color: '#E9D5FF' },
                    { label: 'Others', percent: '10%', color: '#64748B' }
                  ].map((legend, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#64748B' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: legend.color, display: 'inline-block' }} />
                        {legend.label}
                      </span>
                      <strong style={{ color: '#0F172A' }}>{legend.percent}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </>
      )}

    </div>
  );
}
