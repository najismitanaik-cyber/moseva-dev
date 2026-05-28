import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function RatingsReviews() {
  const navigate = useNavigate();
  const location = useLocation();

  const worker = location.state?.worker || {
    name: 'Vijay Verma',
    service: 'Premium Deep Cleaning'
  };

  const initialReviews = [
    { name: 'Aarav Patnaik', rating: 5, date: 'May 24, 2026', text: 'Excellent service! Vijay arrived exactly on time and did an impeccable job cleaning our apartment. Highly recommended.', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80' },
    { name: 'Nisha Tripathy', rating: 4, date: 'May 20, 2026', text: 'Very thorough cleaning, highly satisfied. Vijay was extremely polite and professional. Will book again.', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80' },
    { name: 'Rohit Sharma', rating: 5, date: 'May 15, 2026', text: 'Amazing sanitation standards, left the bathrooms absolutely clean. 5-stars service for sure.', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80' }
  ];

  const [reviews, setReviews] = useState(initialReviews);
  const [showForm, setShowForm] = useState(false);
  const [ratingVal, setRatingVal] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewerName, setReviewerName] = useState('Rohit Sharma');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reviewText) return;
    const newRev = {
      name: reviewerName,
      rating: ratingVal,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      text: reviewText,
      image: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'
    };
    setReviews([newRev, ...reviews]);
    setReviewText('');
    setShowForm(false);
    alert('Thank you! Your verified rating has been logged.');
  };

  const stars = [5, 4, 3, 2, 1];
  const percentages = [85, 10, 3, 1, 1];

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
          onClick={() => navigate('/customer/bookings')}
          style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#ffffff', border: '1px solid #E2E8F0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          ←
        </button>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '850', color: '#0F172A', margin: 0, fontFamily: 'var(--font-display)' }}>
          Ratings & Reviews
        </h3>
      </div>

      {/* Main content split layout: Left and Right */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1.5fr',
        gap: '1.5rem'
      }} className="ratings-reviews-grid">
        
        {/* LEFT Column: Large 4.9 rating, Star breakdown bars */}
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
              4.9
            </span>
            <div style={{ fontSize: '1.25rem', color: '#F59E0B', margin: '4px 0' }}>
              ★★★★★
            </div>
            <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '600' }}>
              Based on 156 reviews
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', maxHeight: '420px' }}>
          {reviews.map((rev, idx) => (
            <div key={idx} style={{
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
              <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                <img 
                  src={rev.image} 
                  alt={rev.name} 
                  style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} 
                />
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#0F172A', display: 'block' }}>
                    {rev.name}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: '#94A3B8', display: 'block' }}>
                    {rev.date}
                  </span>
                </div>
                <div style={{ color: '#F59E0B', fontSize: '0.85rem', fontWeight: '700' }}>
                  {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                </div>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#475569', lineHeight: '1.4', margin: 0 }}>
                {rev.text}
              </p>
            </div>
          ))}
        </div>

      </div>

      {/* BOTTOM: Write a Review overlay & trigger button */}
      <div style={{ marginTop: 'auto' }}>
        
        {showForm ? (
          <form onSubmit={handleSubmit} style={{
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            padding: '1.5rem',
            boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
              Write your Review
            </h4>
            
            <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '4px', fontSize: '1.5rem', cursor: 'pointer' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <span 
                    key={star} 
                    onClick={() => setRatingVal(star)} 
                    style={{ color: star <= ratingVal ? '#F59E0B' : '#E2E8F0' }}
                  >
                    ★
                  </span>
                ))}
              </div>
              <input 
                type="text" 
                placeholder="Your name"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                required
                style={{
                  flex: 1, padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.8rem', outline: 'none'
                }}
              />
            </div>

            <textarea
              placeholder="Share details of your experience..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              required
              rows="3"
              style={{
                width: '100%', padding: '10px 12px', border: '1px solid #CBD5E1', borderRadius: '12px', fontSize: '0.85rem', outline: 'none', resize: 'none', boxSizing: 'border-box'
              }}
            />

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                type="button" 
                onClick={() => setShowForm(false)}
                style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid #E2E8F0', background: 'none', color: '#475569', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button 
                type="submit"
                style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', background: '#2563EB', color: '#ffffff', fontWeight: '800', fontSize: '0.8rem', cursor: 'pointer' }}
              >
                Submit Review
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowForm(true)}
            style={{
              width: '100%',
              padding: '1rem',
              background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '16px',
              fontSize: '1rem',
              fontWeight: '800',
              cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(37, 99, 235, 0.25)',
              transition: 'all 0.2s ease',
              minHeight: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            Write a Review
          </button>
        )}
      </div>

    </div>
  );
}
