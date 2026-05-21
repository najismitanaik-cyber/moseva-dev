import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobById, clearCurrentJob } from '../store/slices/jobSlice';
import { createBooking, fetchBookings } from '../store/slices/bookingSlice';
import { createConversation, selectConversation } from '../store/slices/chatSlice';
import { fetchPartnerRatings } from '../store/slices/ratingSlice';
import api from '../services/api';

export default function JobDetails() {
  const { jobId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { currentJob, loading: jobLoading, error: jobError } = useSelector((state) => state.jobs);
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { bookings, loading: bookingLoading, error: bookingError } = useSelector((state) => state.bookings || { bookings: [] });
  const { partnerRatings, loading: ratingsLoading } = useSelector((state) => state.ratings || { partnerRatings: [] });

  // Proposal form fields
  const [proposalText, setProposalText] = useState('');
  const [proposedPrice, setProposedPrice] = useState('');
  const [proposedTimeline, setProposedTimeline] = useState('');
  const [appliedSuccessfully, setAppliedSuccessfully] = useState(false);

  // Partner Profile Modal states
  const [showPartnerModal, setShowPartnerModal] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState(null);

  // Appointed Partner Ratings local state
  const [appointedRatings, setAppointedRatings] = useState([]);
  const [appointedRatingsLoading, setAppointedRatingsLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchJobById(jobId));
    if (isAuthenticated) {
      dispatch(fetchBookings());
    }
    return () => {
      dispatch(clearCurrentJob());
    };
  }, [jobId, dispatch, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !bookings || bookings.length === 0) {
      setAppointedRatings([]);
      return;
    }
    const appointedBooking = bookings.find(b => b.jobId === jobId && (b.status === 'accepted' || b.status === 'completed' || b.status === 'in_progress'));
    const appointedPartner = appointedBooking?.servicePartner;

    if (appointedPartner?.userId) {
      setAppointedRatingsLoading(true);
      api.get(`/ratings/partner/${appointedPartner.userId}`)
        .then(res => {
          setAppointedRatings(res.data?.data || []);
        })
        .catch(err => {
          console.error('Failed to fetch appointed partner ratings:', err);
        })
        .finally(() => {
          setAppointedRatingsLoading(false);
        });
    } else {
      setAppointedRatings([]);
    }
  }, [bookings, jobId, isAuthenticated]);

  const handleViewPartnerProfile = (partner) => {
    setSelectedPartner(partner);
    dispatch(fetchPartnerRatings(partner.userId));
    setShowPartnerModal(true);
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!proposedPrice || !proposedTimeline || !proposalText) return;

    const resultAction = await dispatch(createBooking({
      jobId,
      proposalText,
      proposedPrice: parseFloat(proposedPrice),
      proposedTimeline: parseInt(proposedTimeline, 10)
    }));

    if (createBooking.fulfilled.match(resultAction)) {
      setAppliedSuccessfully(true);
    }
  };

  const handleChatWithPatron = async () => {
    if (!currentJob?.patronId) return;

    try {
      const resultAction = await dispatch(createConversation({ 
        participant2Id: currentJob.patronId 
      }));
      
      if (createConversation.fulfilled.match(resultAction)) {
        const conversation = resultAction.payload;
        dispatch(selectConversation(conversation.conversationId));
        navigate('/chat');
      }
    } catch (err) {
      console.error('Failed to start chat', err);
    }
  };

  if (jobLoading) {
    return <div style={{ padding: '4rem', textAlign: 'center', fontSize: '1.2rem' }}>Loading job details...</div>;
  }

  if (jobError) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <div className="badge badge-error" style={{ padding: '1rem', marginBottom: '1.5rem' }}>{jobError}</div>
        <div><Link to="/marketplace" className="btn btn-secondary">Back to Marketplace</Link></div>
      </div>
    );
  }

  if (!currentJob) return null;

  const isOwner = user?.userId === currentJob.patronId;
  const isServicePartner = user?.role === 'service_partner';

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', padding: '1rem 0', textAlign: 'left' }} className="animate-fade-in">
      
      {/* Left Column: Job Description & Details */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <span className="badge badge-success" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>
              {currentJob.category?.name}
            </span>
            <span className={`badge ${
              currentJob.status === 'approved' ? 'badge-success' : 
              currentJob.status === 'pending' ? 'badge-warning' : 'badge-error'
            }`} style={{ textTransform: 'capitalize' }}>
              Status: {currentJob.status}
            </span>
          </div>

          <h1 style={{ fontSize: '2.2rem', marginBottom: '1rem' }}>{currentJob.title}</h1>
          
          <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '1rem' }}>
            <div>
              <span style={{ display: 'block', fontSize: '0.8rem', color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Location Type</span>
              <span style={{ fontWeight: '600', textTransform: 'capitalize' }}>{currentJob.locationType}</span>
            </div>
            {currentJob.location && (
              <div>
                <span style={{ display: 'block', fontSize: '0.8rem', color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Address/City</span>
                <span style={{ fontWeight: '600' }}>{currentJob.location}</span>
              </div>
            )}
            <div>
              <span style={{ display: 'block', fontSize: '0.8rem', color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Priority Level</span>
              <span style={{ fontWeight: '600', textTransform: 'capitalize' }}>{currentJob.priority}</span>
            </div>
          </div>

          <h3 style={{ marginBottom: '0.75rem' }}>Job Description</h3>
          <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.7', fontSize: '1.05rem', color: 'hsl(var(--text-primary))' }}>
            {currentJob.description}
          </p>
        </div>

        {/* Applied Successfully State */}
        {appliedSuccessfully && (
          <div className="glass-card" style={{ background: 'hsla(var(--success), 0.08)', borderColor: 'hsl(var(--success))' }}>
            <h3 style={{ color: 'hsl(var(--success))', marginBottom: '0.5rem' }}>✓ Application Submitted!</h3>
            <p>Your proposal was logged successfully. You can track this application inside your Dashboard.</p>
            <Link to="/dashboard" className="btn btn-secondary" style={{ marginTop: '1.5rem' }}>Go to Dashboard</Link>
          </div>
        )}

        {/* Application / Proposal Form for Service Partners */}
        {isServicePartner && currentJob.status === 'approved' && !appliedSuccessfully && (
          <div className="glass-card">
            <h3 style={{ marginBottom: '1.5rem' }}>Apply for this Job</h3>
            
            {bookingError && (
              <div className="badge badge-error" style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', marginBottom: '1.5rem', justifyContent: 'center' }}>
                {bookingError}
              </div>
            )}

            <form onSubmit={handleApply}>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                  <label className="form-label">Your Bid Price ($)</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    placeholder="Enter bid amount"
                    value={proposedPrice}
                    onChange={(e) => setProposedPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                  <label className="form-label">Timeline (In Days)</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    placeholder="e.g. 3 days"
                    value={proposedTimeline}
                    onChange={(e) => setProposedTimeline(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Proposal Cover Letter</label>
                <textarea 
                  className="form-control" 
                  rows="4" 
                  placeholder="Explain why you are qualified, how you plan to execute the job, etc."
                  value={proposalText}
                  onChange={(e) => setProposalText(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }} disabled={bookingLoading}>
                {bookingLoading ? 'Submitting proposal...' : 'Submit Application'}
              </button>
            </form>
          </div>
        )}

        {!isAuthenticated && (
          <div className="glass-card" style={{ textAlign: 'center', padding: '2rem' }}>
            <h3>Sign in to Apply</h3>
            <p style={{ marginTop: '0.5rem', marginBottom: '1.5rem' }}>Are you a service provider? Sign in to submit a proposal.</p>
            <Link to="/login" className="btn btn-primary">Sign In Now</Link>
          </div>
        )}
      </div>

      {/* Right Column: Sidebar (Budget, Customer Info, Deadline) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <span style={{ display: 'block', fontSize: '0.8rem', color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Budget Cap</span>
            <span style={{ fontSize: '1.8rem', fontWeight: '800', color: 'hsl(var(--primary))' }}>
              ${parseFloat(currentJob.budgetMax || currentJob.budgetMin || 0).toLocaleString()}
            </span>
          </div>

          <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1.25rem' }}>
            <span style={{ display: 'block', fontSize: '0.8rem', color: 'hsl(var(--text-muted))', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Posted By</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {currentJob.patron?.avatarUrl ? (
                <img 
                  src={currentJob.patron.avatarUrl} 
                  alt="avatar" 
                  style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} 
                />
              ) : (
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  {currentJob.patron?.username?.substring(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <span style={{ display: 'block', fontWeight: '600', fontSize: '0.95rem' }}>
                  {currentJob.patron?.firstName ? `${currentJob.patron.firstName} ${currentJob.patron.lastName || ''}` : currentJob.patron?.username}
                </span>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>
                  Patron Client
                </span>
              </div>
            </div>
            {isServicePartner && (
              <button 
                className="btn btn-secondary" 
                style={{ 
                  marginTop: '1rem', 
                  width: '100%', 
                  padding: '0.45rem 1rem', 
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.35rem',
                  borderColor: 'hsla(var(--primary), 0.3)'
                }}
                onClick={handleChatWithPatron}
              >
                💬 Chat with Patron
              </button>
            )}
          </div>

          {(() => {
            const appointedBooking = bookings.find(b => b.jobId === jobId && (b.status === 'accepted' || b.status === 'completed' || b.status === 'in_progress'));
            const appointedPartner = appointedBooking?.servicePartner;

            if (!appointedPartner) return null;

            const ratedReviews = appointedRatings.filter(r => r.patronRating !== null);
            const averageRating = ratedReviews.length > 0 
              ? (ratedReviews.reduce((sum, r) => sum + r.patronRating, 0) / ratedReviews.length).toFixed(1)
              : null;

            return (
              <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1.25rem' }}>
                <span style={{ display: 'block', fontSize: '0.8rem', color: 'hsl(var(--text-muted))', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Appointed Partner</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {appointedPartner.avatarUrl ? (
                    <img 
                      src={appointedPartner.avatarUrl} 
                      alt="avatar" 
                      style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} 
                    />
                  ) : (
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                      {appointedPartner.username?.substring(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <span style={{ display: 'block', fontWeight: '600', fontSize: '0.95rem' }}>
                      {appointedPartner.firstName ? `${appointedPartner.firstName} ${appointedPartner.lastName || ''}` : appointedPartner.username}
                    </span>
                    {appointedRatingsLoading ? (
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'hsl(var(--text-muted))', marginTop: '0.1rem' }}>Loading rating...</span>
                    ) : averageRating ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.1rem', marginBottom: '0.25rem' }}>
                        <span style={{ color: 'gold', fontSize: '0.85rem' }}>★</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'hsl(var(--text-primary))' }}>
                          {averageRating}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>
                          ({ratedReviews.length})
                        </span>
                      </div>
                    ) : (
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'hsl(var(--text-muted))', marginTop: '0.1rem', marginBottom: '0.25rem' }}>
                        ⭐ New Partner (No ratings)
                      </span>
                    )}
                    <button 
                      onClick={() => handleViewPartnerProfile(appointedPartner)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'hsl(var(--primary))',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        padding: 0,
                        textDecoration: 'underline',
                        display: 'block',
                        marginTop: '0.1rem',
                        textAlign: 'left'
                      }}
                    >
                      View Reviews & Bio
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {currentJob.deadline && (
            <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1.25rem' }}>
              <span style={{ display: 'block', fontSize: '0.8rem', color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Deadline</span>
              <span style={{ fontWeight: '600' }}>
                {new Date(currentJob.deadline).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
          )}
        </div>

        <Link to="/marketplace" className="btn btn-secondary" style={{ width: '100%' }}>
          ← Back to Marketplace
        </Link>
      </div>

      {/* Partner Profile & Reviews Modal */}
      {showPartnerModal && selectedPartner && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '1.5rem'
        }}>
          <div className="glass-card animate-fade-in" style={{
            maxWidth: '600px',
            width: '100%',
            maxHeight: '85vh',
            overflowY: 'auto',
            backgroundColor: 'hsl(var(--bg-surface))',
            border: '1px solid hsla(var(--primary), 0.3)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
            transform: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.5rem', margin: 0 }}>👤 Service Partner Profile</h2>
              <button 
                style={{ background: 'none', border: 'none', color: 'hsl(var(--text-muted))', fontSize: '1.5rem', cursor: 'pointer' }}
                onClick={() => setShowPartnerModal(false)}
              >
                &times;
              </button>
            </div>

            {/* Partner Details */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
              {selectedPartner.avatarUrl ? (
                <img 
                  src={selectedPartner.avatarUrl} 
                  alt="avatar" 
                  style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover' }} 
                />
              ) : (
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {selectedPartner.username?.substring(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <h3 style={{ margin: 0 }}>
                  {selectedPartner.firstName ? `${selectedPartner.firstName} ${selectedPartner.lastName || ''}` : selectedPartner.username}
                </h3>
                <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>
                  @{selectedPartner.username}
                </span>
                {selectedPartner.phone && (
                  <span style={{ display: 'block', fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', marginTop: '0.2rem' }}>
                    📞 {selectedPartner.phone}
                  </span>
                )}
              </div>
            </div>

            {/* Professional Biography */}
            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: 'hsl(var(--text-muted))', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                Professional Biography
              </span>
              <p style={{ fontSize: '0.95rem', background: 'rgba(0,0,0,0.15)', padding: '0.75rem', borderRadius: '8px', margin: 0, whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                {selectedPartner.bio || "No professional biography provided yet."}
              </p>
            </div>

            {/* Ratings Section */}
            <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1rem' }}>
              <span style={{ display: 'block', fontSize: '0.75rem', color: 'hsl(var(--text-muted))', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                Rating & Reviews History
              </span>

              {ratingsLoading ? (
                <p style={{ margin: '1rem 0', color: 'hsl(var(--text-muted))' }}>Loading reviews...</p>
              ) : (
                <div>
                  {/* Summary Score */}
                  {partnerRatings.length > 0 ? (
                    (() => {
                      // Calculate average score using patronRating
                      const ratedReviews = partnerRatings.filter(r => r.patronRating !== null);
                      const average = ratedReviews.length > 0 
                        ? (ratedReviews.reduce((sum, r) => sum + r.patronRating, 0) / ratedReviews.length).toFixed(1)
                        : "0.0";
                      
                      return (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                          <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'hsl(var(--primary))' }}>
                            {average}
                          </span>
                          <div>
                            <div style={{ color: 'gold', fontSize: '1.2rem', lineHeight: 1 }}>
                              {'★'.repeat(Math.round(parseFloat(average)))}{'☆'.repeat(5 - Math.round(parseFloat(average)))}
                            </div>
                            <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>
                              Based on {ratedReviews.length} client {ratedReviews.length === 1 ? 'review' : 'reviews'}
                            </span>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div style={{ textAlign: 'center', padding: '1.5rem', color: 'hsl(var(--text-muted))', fontSize: '0.9rem' }}>
                      ⭐ No ratings received yet on this platform.
                    </div>
                  )}

                  {/* Reviews List */}
                  {partnerRatings.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '250px', overflowY: 'auto', paddingRight: '0.25rem' }}>
                      {partnerRatings.map(r => (
                        <div key={r.ratingId} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-glass)', padding: '0.75rem', borderRadius: '8px', fontSize: '0.85rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontWeight: '600', color: 'hsl(var(--text-primary))' }}>
                              {r.reviewer?.username || 'Client'}
                            </span>
                            <span style={{ color: 'gold', fontSize: '0.85rem' }}>
                              {'★'.repeat(r.patronRating || 0)}{'☆'.repeat(5 - (r.patronRating || 0))}
                            </span>
                          </div>
                          <div style={{ color: 'hsl(var(--text-secondary))', lineHeight: '1.4', fontStyle: 'italic', marginBottom: '0.25rem' }}>
                            "{r.patronComment || 'No comments provided.'}"
                          </div>
                          <div style={{ fontSize: '0.7rem', color: 'hsl(var(--text-muted))', display: 'flex', justifyContent: 'space-between' }}>
                            <span>Gig: {r.job?.title}</span>
                            <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem', borderTop: '1px solid var(--border-glass)', paddingTop: '1rem' }}>
              <button 
                className="btn btn-secondary" 
                style={{ padding: '0.5rem 1.5rem' }} 
                onClick={() => setShowPartnerModal(false)}
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
