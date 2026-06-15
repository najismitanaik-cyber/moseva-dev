import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';
import EmptyState from '../../components/EmptyState';

export default function RatingsReviews() {
  const navigate = useNavigate();
  const location = useLocation();

  const worker = location.state?.worker || {
    name: 'Pending Allocation',
    service: 'Service Category'
  };

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (worker.userId) {
      api.get(`/ratings/partner/${worker.userId}`)
        .then(res => {
          setReviews(res.data?.data || []);
          setLoading(false);
        })
        .catch(err => {
          console.error('Failed to load partner reviews:', err);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [worker.userId]);

  const ratedReviews = reviews.filter(r => r.patronRating !== null && r.patronRating !== undefined);
  const averageRating = ratedReviews.length > 0 
    ? (ratedReviews.reduce((sum, r) => sum + r.patronRating, 0) / ratedReviews.length).toFixed(1)
    : '--';

  const stars = [5, 4, 3, 2, 1];
  const percentages = stars.map(star => {
    if (ratedReviews.length === 0) return 0;
    const count = ratedReviews.filter(r => r.patronRating === star).length;
    return Math.round((count / ratedReviews.length) * 100);
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '1rem', color: '#64748B' }}>
        <span style={{ fontSize: '2rem', animation: 'spin 1.5s linear infinite' }}>🔄</span>
        <span style={{ fontSize: '0.9rem', fontWeight: '700' }}>Loading Reviews...</span>
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
      background: '#F8FAFC',
      minHeight: '100vh',
      textAlign: 'left',
      fontFamily: 'var(--font-sans)',
      boxSizing: 'border-box'
    }} className="animate-fade-in">
      
      {/* Top navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button 
          onClick={() => navigate(-1)}
          style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#ffffff', border: '1px solid #E2E8F0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          ←
        </button>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '850', color: '#0F172A', margin: 0, fontFamily: 'var(--font-display)' }}>
          Ratings & Reviews
        </h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <h4 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#1E293B', margin: 0 }}>
          {worker.name}
        </h4>
        <span style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: '600' }}>
          {worker.service}
        </span>
      </div>

      {/* Main content split layout: Left and Right */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: reviews.length > 0 ? '1fr 1.5fr' : '1fr',
        gap: '1.5rem'
      }} className="ratings-reviews-grid">
        
        {/* LEFT Column: Large rating, Star breakdown bars */}
        <div style={{
          background: '#ffffff',
          border: '1px solid #E2E8F0',
          borderRadius: '24px',
          padding: '1.5rem',
          boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '1rem'
        }}>
          <div>
            <span style={{ fontSize: '3rem', fontWeight: '950', color: '#0F172A', display: 'block', lineHeight: '1.1', fontFamily: 'var(--font-display)' }}>
              {averageRating}
            </span>
            <div style={{ fontSize: '1.25rem', color: '#F59E0B', margin: '4px 0' }}>
              {averageRating !== '--' ? '★'.repeat(Math.round(parseFloat(averageRating))) + '☆'.repeat(5 - Math.round(parseFloat(averageRating))) : '☆☆☆☆☆'}
            </div>
            <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '600' }}>
              {ratedReviews.length === 0 ? 'Awaiting activity' : `Based on ${ratedReviews.length} review${ratedReviews.length !== 1 ? 's' : ''}`}
            </span>
          </div>

          {/* Breakdown bars */}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '0.5rem' }}>
            {stars.map((star, idx) => (
              <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: '#475569' }}>
                <span style={{ width: '8px', fontWeight: '700' }}>{star}</span>
                <span style={{ color: '#F59E0B' }}>★</span>
                <div style={{ flex: 1, height: '6px', background: '#F1F5F9', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: '#F59E0B', width: `${percentages[idx]}%`, borderRadius: '3px' }} />
                </div>
                <span style={{ width: '26px', textAlign: 'right', color: '#64748B', fontWeight: '600' }}>
                  {percentages[idx]}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT Column: Review Cards */}
        {reviews.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', maxHeight: '420px' }}>
            {reviews.map((rev, idx) => {
              const reviewerName = rev.reviewer 
                ? `${rev.reviewer.firstName || ''} ${rev.reviewer.lastName || ''}`.trim() || `@${rev.reviewer.username}`
                : 'Verified Customer';
              const reviewerImage = rev.reviewer?.avatarUrl || null;
              const ratingVal = rev.patronRating || 0;
              const dateStr = new Date(rev.createdAt || rev.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
              
              return (
                <div key={rev.ratingId || idx} style={{
                  background: '#ffffff',
                  border: '1px solid #E2E8F0',
                  borderRadius: '20px',
                  padding: '1.25rem',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  textAlign: 'left'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                    {reviewerImage ? (
                      <img 
                        src={reviewerImage} 
                        alt={reviewerName} 
                        style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} 
                      />
                    ) : (
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #2563EB, #FF6B00)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontSize: '0.8rem', fontWeight: 'bold' }}>
                        {reviewerName.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#0F172A', display: 'block' }}>
                        {reviewerName}
                      </span>
                      <span style={{ fontSize: '0.65rem', color: '#94A3B8', display: 'block' }}>
                        {dateStr}
                      </span>
                    </div>
                    <div style={{ color: '#F59E0B', fontSize: '0.85rem', fontWeight: '700' }}>
                      {'★'.repeat(ratingVal)}{'☆'.repeat(5 - ratingVal)}
                    </div>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#475569', lineHeight: '1.4', margin: 0 }}>
                    {rev.patronComment || 'No comment provided.'}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState 
            icon="⭐"
            title="Awaiting Activity"
            description="This service partner has not received any customer reviews yet. Be the first to rate their service after your completed booking!"
            illustrationType="reviews"
          />
        )}

      </div>

      {/* BOTTOM: Help message about reviews */}
      <div style={{ marginTop: 'auto', background: '#F8FAFC', border: '1px dashed #CBD5E1', borderRadius: '16px', padding: '1.25rem', textAlign: 'center' }}>
        <p style={{ fontSize: '0.8rem', color: '#475569', margin: 0, lineHeight: '1.5' }}>
          💡 <strong>Want to rate this partner?</strong> To ensure all reviews are authentic and verified, ratings can only be submitted from completed booking cards in your{' '}
          <span 
            onClick={() => navigate('/customer/bookings')}
            style={{ color: '#2563EB', fontWeight: '800', cursor: 'pointer', textDecoration: 'underline' }}
          >
            My Bookings
          </span>{' '}
          page.
        </p>
      </div>

    </div>
  );
}

