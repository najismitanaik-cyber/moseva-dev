import React, { useState } from 'react';

export default function ContactUs() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Query');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    // Simulate premium contact submission
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div style={{
      padding: '3rem 1.5rem',
      maxWidth: '900px',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '3rem',
      fontFamily: 'var(--font-sans)',
      textAlign: 'left'
    }} className="animate-fade-in">
      
      {/* Intro header */}
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '600px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.8rem', fontWeight: '900', letterSpacing: '-0.02em' }}>
          Contact Our <span style={{ color: 'hsl(var(--primary))' }}>Stewards</span>
        </h1>
        <p style={{ color: '#64748B', fontSize: '1.05rem', lineHeight: '1.6' }}>
          Have questions about verification, custom service requirements, or platform moderation? Fill out the form below or contact our operations desk.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '2.5rem',
        alignItems: 'start'
      }}>
        
        {/* Contact Form */}
        <div className="glass-card" style={{
          padding: '2.5rem',
          borderRadius: '24px',
          border: '1px solid var(--border-glass)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.02)'
        }}>
          {submitted ? (
            <div style={{
              textAlign: 'center',
              padding: '2rem 1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              alignItems: 'center'
            }}>
              <span style={{ fontSize: '3rem' }}>✅</span>
              <h3 style={{ fontSize: '1.4rem', fontWeight: '800' }}>Message Dispatched!</h3>
              <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: '1.6' }}>
                Thank you for reaching out. A MoSeva platform Steward will review your inquiry and get back to you at your registered email in 12-24 hours.
              </p>
              <button onClick={() => setSubmitted(false)} className="btn btn-secondary" style={{ padding: '0.6rem 1.5rem', fontSize: '0.85rem', marginTop: '1rem' }}>
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Your Name</label>
                <input 
                  type="text" 
                  placeholder="Jane Smith" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Email Address</label>
                <input 
                  type="email" 
                  placeholder="janesmith@gmail.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Inquiry Category</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }}
                >
                  <option value="General Query">General Query</option>
                  <option value="Worker Verification Support">Worker Verification Support</option>
                  <option value="Customer Billing Dispute">Customer Billing Dispute</option>
                  <option value="DPDP Privacy / Data Removal">DPDP Privacy / Data Removal</option>
                  <option value="System Complaint">System Complaint</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Your Message</label>
                <textarea 
                  placeholder="How can we assist you today?" 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#F9FAFB', color: '#1F2937', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box', minHeight: '120px', resize: 'vertical' }}
                  required
                />
              </div>

              <button 
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.8rem 1rem', fontSize: '0.95rem', fontWeight: '700', minHeight: '48px', marginTop: '0.5rem' }}
              >
                Send Message
              </button>
            </form>
          )}
        </div>

        {/* Contact Info Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-card" style={{ padding: '1.75rem', border: '1px solid var(--border-glass)', borderRadius: '20px' }}>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '0.75rem' }}>Operations Desk</h4>
            <p style={{ fontSize: '0.85rem', color: '#64748B', lineHeight: '1.6' }}>
              📍 404, Silicon Towers, Sector 62, Noida, Uttar Pradesh, India
            </p>
            <p style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.5rem' }}>
              📧 support@moseva.in
            </p>
            <p style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.25rem' }}>
              📞 +91 120 4455 6677
            </p>
          </div>

          <div className="glass-card" style={{ padding: '1.75rem', border: '1px solid var(--border-glass)', borderRadius: '20px' }}>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '0.75rem' }}>Compliance & Privacy</h4>
            <p style={{ fontSize: '0.85rem', color: '#64748B', lineHeight: '1.6' }}>
              DPDP compliance officer contact for data portability requests, user registry removal, or platform auditing complaints.
            </p>
            <p style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.5rem', fontWeight: '700' }}>
              📧 privacy@moseva.in
            </p>
          </div>

          <div className="glass-card" style={{ padding: '1.75rem', border: '1px solid var(--border-glass)', borderRadius: '20px', background: 'rgba(37, 99, 235, 0.02)' }}>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '0.5rem' }}>Steward Desk Hours</h4>
            <p style={{ fontSize: '0.8rem', color: '#64748B', lineHeight: '1.5' }}>
              Our admin moderation and review desk operates standard hours:
            </p>
            <p style={{ fontSize: '0.8rem', fontWeight: '700', color: 'hsl(var(--primary))', marginTop: '0.5rem' }}>
              Monday – Saturday: 9:00 AM – 7:00 PM IST
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
