import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateLocalRole } from '../../store/slices/authSlice';

export default function WorkerProfile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  // Availability Settings
  const [workingDays, setWorkingDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [workingHours, setWorkingHours] = useState('09:00 AM - 06:00 PM');
  const [selectedZones, setSelectedZones] = useState(['Sector 15', 'Sector 62', 'Sector 45']);

  const daysList = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const zonesList = ['Sector 15', 'Sector 62', 'Sector 45', 'Sector 11', 'Sector 22', 'Indirapuram'];

  const toggleDay = (day) => {
    setWorkingDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const toggleZone = (zone) => {
    setSelectedZones(prev => 
      prev.includes(zone) ? prev.filter(z => z !== zone) : [...prev, zone]
    );
  };

  const handleRoleSwitch = () => {
    const targetRole = user?.role === 'patron' ? 'service_partner' : 'patron';
    dispatch(updateLocalRole(targetRole));
    if (targetRole === 'service_partner') {
      navigate('/worker/dashboard');
    } else {
      navigate('/customer/dashboard');
    }
  };

  const handleLogout = () => {
    dispatch({ type: 'auth/logout' });
    navigate('/login');
  };

  const handleSaveSettings = () => {
    alert("Scheduler and work availability parameters updated successfully!");
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1.5rem', textAlign: 'left', maxWidth: '640px' }} className="animate-fade-in">
      <div>
        <h3 style={{ fontSize: '1.35rem', color: '#0F172A', fontWeight: '800', fontFamily: 'var(--font-display)', margin: 0 }}>
          Profile & Work Availability
        </h3>
        <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Configure operational service parameters and active zones.</span>
      </div>

      {/* Profile summary */}
      <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <img 
          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80" 
          alt="Vijay Verma" 
          style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #FF6B00' }} 
        />
        <div>
          <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>
            {user?.firstName} {user?.lastName}
          </h4>
          <span style={{ fontSize: '0.8rem', color: '#64748B', display: 'block' }}>★ 4.8 (156 Jobs Completed)</span>
          <span style={{ fontSize: '0.8rem', color: '#64748B', display: 'block' }}>{user?.email || 'partner@moseva.dev'}</span>
        </div>
      </div>

      {/* Configuration Panels */}
      <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '24px', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Working Days Checkbox */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem' }}>
          <strong style={{ fontSize: '0.9rem', color: '#0F172A' }}>Select Operational Workdays</strong>
          <span style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: '0.5rem', display: 'block' }}>Choose the days you are available to receive client direct assignments.</span>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {daysList.map(day => {
              const active = workingDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: active ? '#FF6B00' : '#E2E8F0',
                    background: active ? '#FFF7ED' : '#ffffff',
                    color: active ? '#FF6B00' : '#475569',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Working Hours Input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem' }}>
          <strong style={{ fontSize: '0.9rem', color: '#0F172A' }}>Operational Work Hours</strong>
          <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block' }}>Define start and close slot thresholds.</span>
          <input 
            type="text" 
            value={workingHours}
            onChange={(e) => setWorkingHours(e.target.value)}
            style={{ width: '100%', maxWidth: '250px', padding: '0.65rem', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', fontSize: '0.85rem' }} 
            placeholder="E.g. 09:00 AM - 06:00 PM"
          />
        </div>

        {/* Serviced Zones Checkbox */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem' }}>
          <strong style={{ fontSize: '0.9rem', color: '#0F172A' }}>Serviced Location Zones</strong>
          <span style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: '0.5rem', display: 'block' }}>Select areas where you are willing to deliver onsite services.</span>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {zonesList.map(zone => {
              const active = selectedZones.includes(zone);
              return (
                <button
                  key={zone}
                  type="button"
                  onClick={() => toggleZone(zone)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: active ? '#FF6B00' : '#E2E8F0',
                    background: active ? '#FFF7ED' : '#ffffff',
                    color: active ? '#FF6B00' : '#475569',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  {zone}
                </button>
              );
            })}
          </div>
        </div>

        {/* Workspace Swapper */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem' }}>
          <div>
            <strong style={{ fontSize: '0.9rem', color: '#0F172A', display: 'block' }}>Switch Workspace Space</strong>
            <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Transition from Worker to Customer view dashboard</span>
          </div>
          <button 
            type="button"
            onClick={handleRoleSwitch}
            style={{ padding: '6px 14px', borderRadius: '10px', border: 'none', background: '#FF6B00', color: '#fff', fontSize: '0.75rem', fontWeight: '800', cursor: 'pointer' }}
          >
            Switch to Customer 👤
          </button>
        </div>

        {/* Save and Logout */}
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
          <button 
            type="button"
            style={{ padding: '0.75rem 1.5rem', borderRadius: '12px', border: 'none', background: '#FF6B00', color: '#fff', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
            onClick={handleSaveSettings}
          >
            Save Profile Settings
          </button>
          <button 
            type="button"
            style={{ background: '#F1F5F9', color: '#EF4444', border: '1px solid #E2E8F0', borderRadius: '12px', fontWeight: '700', padding: '0.75rem 1.5rem', cursor: 'pointer', fontSize: '0.85rem' }}
            onClick={handleLogout}
          >
            🚪 Logout Secure Session
          </button>
        </div>

      </div>
    </div>
  );
}
