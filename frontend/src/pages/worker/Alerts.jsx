import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications, markNotificationAsRead, markAllNotificationsAsRead } from '../../store/slices/notificationSlice';

export default function WorkerAlerts() {
  const dispatch = useDispatch();
  const { notifications, loading } = useSelector((state) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleMarkRead = (id) => {
    dispatch(markNotificationAsRead(id));
  };

  const handleMarkAllRead = () => {
    dispatch(markAllNotificationsAsRead());
    alert("All worker alerts marked as read!");
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1.5rem', textAlign: 'left' }} className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.35rem', color: '#0F172A', fontWeight: '800', fontFamily: 'var(--font-display)', margin: 0 }}>
            Alerts & Notifications
          </h3>
          <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Real-time coordination on new gig bids and schedules.</span>
        </div>

        {notifications.some(n => !n.isRead) && (
          <button 
            style={{ padding: '6px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#ffffff', fontSize: '0.75rem', fontWeight: '700', color: '#FF6B00', cursor: 'pointer' }}
            onClick={handleMarkAllRead}
          >
            ✓ Mark All As Read
          </button>
        )}
      </div>

      {loading ? (
        <span>Loading alerts...</span>
      ) : notifications.length === 0 ? (
        <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '20px', padding: '3rem', textAlign: 'center' }}>
          <span style={{ fontSize: '3rem' }}>🔔</span>
          <h4 style={{ margin: '1rem 0 0.5rem 0' }}>All Caught Up!</h4>
          <p style={{ fontSize: '0.9rem', color: '#64748B' }}>Platform updates you instantly when clients match your location area.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {notifications.map((n) => (
            <div 
              key={n.notificationId} 
              style={{ 
                background: '#ffffff', 
                border: '1px solid #E2E8F0', 
                borderRadius: '16px', 
                padding: '1.25rem', 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                boxShadow: n.isRead ? 'none' : '0 4px 12px rgba(255,107,0,0.03)',
                borderColor: n.isRead ? '#E2E8F0' : '#FFD8A8'
              }}
            >
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <span style={{ 
                  width: '10px', 
                  height: '10px', 
                  borderRadius: '50%', 
                  background: n.isRead ? 'transparent' : '#FF6B00',
                  display: 'inline-block'
                }} />
                <div>
                  <span style={{ fontSize: '0.85rem', fontWeight: n.isRead ? '600' : '800', color: '#0F172A', display: 'block' }}>
                    {n.message}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: '#64748B' }}>
                    {new Date(n.createdAt || Date.now()).toLocaleTimeString()} - {new Date(n.createdAt || Date.now()).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {!n.isRead && (
                <button 
                  style={{ padding: '4px 10px', borderRadius: '6px', border: 'none', background: '#FFF7ED', color: '#FF6B00', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
                  onClick={() => handleMarkRead(n.notificationId)}
                >
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
