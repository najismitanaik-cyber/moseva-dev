import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import EmptyState from '../../components/EmptyState';

export default function CustomerSupport() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  // Lists fetched from backend
  const [tickets, setTickets] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [servicePartners, setServicePartners] = useState([]);

  // Loading states
  const [loadingTickets, setLoadingTickets] = useState(true);

  // Modal selector: 'chat' | 'callback' | 'dispute' | 'emergency' | 'report' | 'faq' | 'none'
  const [activeModal, setActiveModal] = useState('none');

  // FAQ active indexes
  const [faqActiveIdx, setFaqActiveIdx] = useState(null);

  // Form states
  const [callbackPhone, setCallbackPhone] = useState('');
  const [callbackTime, setCallbackTime] = useState('Morning (9 AM - 12 PM)');
  const [callbackSuccess, setCallbackSuccess] = useState(false);

  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [disputeType, setDisputeType] = useState('overcharging');
  const [disputeDesc, setDisputeDesc] = useState('');
  const [disputeSuccess, setDisputeSuccess] = useState(false);

  const [selectedPartnerId, setSelectedPartnerId] = useState('');
  const [reportReason, setReportReason] = useState('unprofessional');
  const [reportDesc, setReportDesc] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);

  const [sosSuccess, setSosSuccess] = useState(false);

  // Chat simulator states
  const [chatMessages, setChatMessages] = useState([
    { sender: 'agent', text: 'Hello! Thanks for reaching out to MoSeva Support. How can I help you today?', time: 'Just now' }
  ]);
  const [chatInput, setChatInput] = useState('');

  // Fetch tickets and general lists
  const fetchTickets = async () => {
    try {
      setLoadingTickets(true);
      const res = await api.get('/feedback');
      setTickets(res.data.data || []);
    } catch (err) {
      console.error('Failed to load tickets', err);
    } finally {
      setLoadingTickets(false);
    }
  };

  const fetchBookingsAndPartners = async () => {
    try {
      const bookingsRes = await api.get('/bookings');
      setBookings(bookingsRes.data.data || []);

      const partnersRes = await api.get('/users?role=service_partner');
      setServicePartners(partnersRes.data.data || []);
    } catch (err) {
      console.error('Failed to load metadata', err);
    }
  };

  useEffect(() => {
    // Only fetch if authenticated customer
    if (user) {
      fetchTickets();
      fetchBookingsAndPartners();
    }
  }, [user]);

  // Submit callback request
  const handleCallbackSubmit = async (e) => {
    e.preventDefault();
    if (!callbackPhone) return;
    try {
      await api.post('/feedback', {
        type: 'other',
        title: 'Callback Request',
        description: `Callback request submitted. Phone: ${callbackPhone}. Preferred Slot: ${callbackTime}.`
      });
      setCallbackPhone('');
      setCallbackSuccess(true);
      fetchTickets();
      setTimeout(() => {
        setCallbackSuccess(false);
        setActiveModal('none');
      }, 3000);
    } catch (err) {
      console.error('Failed to register callback request', err);
      alert('Failed to register callback. Please try again.');
    }
  };

  // Submit dispute complaint
  const handleDisputeSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBookingId || !disputeDesc) {
      alert('Please select a booking and provide details.');
      return;
    }
    const shortId = selectedBookingId.substring(0, 8).toUpperCase();
    try {
      await api.post('/feedback', {
        type: 'complaint',
        title: `Dispute - Booking #${shortId}`,
        description: `Dispute Type: ${disputeType}. details: ${disputeDesc}. Booking ID: ${selectedBookingId}`
      });
      setDisputeDesc('');
      setSelectedBookingId('');
      setDisputeSuccess(true);
      fetchTickets();
      setTimeout(() => {
        setDisputeSuccess(false);
        setActiveModal('none');
      }, 3000);
    } catch (err) {
      console.error('Failed to register dispute', err);
      alert('Failed to register dispute. Please try again.');
    }
  };

  // Submit partner report
  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPartnerId || !reportDesc) {
      alert('Please select a partner and provide details.');
      return;
    }
    try {
      await api.post('/feedback', {
        type: 'complaint',
        title: `Report Service Partner`,
        description: `Violation Type: ${reportReason}. Details: ${reportDesc}. Partner ID: ${selectedPartnerId}`
      });
      setReportDesc('');
      setSelectedPartnerId('');
      setReportSuccess(true);
      fetchTickets();
      setTimeout(() => {
        setReportSuccess(false);
        setActiveModal('none');
      }, 3000);
    } catch (err) {
      console.error('Failed to register report', err);
      alert('Failed to register report. Please try again.');
    }
  };

  // Trigger high-priority SOS emergency alert
  const handleTriggerSos = async () => {
    try {
      await api.post('/feedback', {
        type: 'complaint',
        title: 'EMERGENCY SOS ALERT',
        description: 'CRITICAL: User triggered emergency SOS alert from MoSeva Support Hub.'
      });
      setSosSuccess(true);
      fetchTickets();
      setTimeout(() => {
        setSosSuccess(false);
        setActiveModal('none');
      }, 4000);
    } catch (err) {
      console.error('Failed to register SOS alert', err);
      alert('Failed to register SOS alert. Please try again.');
    }
  };

  // Chat simulator send message
  const handleSendChatMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = { sender: 'user', text: chatInput, time: 'Just now' };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');

    // Simulate agent response after 1.5 seconds
    setTimeout(() => {
      let responseText = "Understood. I have forwarded this log to our specialized Support Desk team. They will resolve it shortly.";
      if (chatInput.toLowerCase().includes('booking') || chatInput.toLowerCase().includes('cancel')) {
        responseText = "I see. You can cancel any booking up to 2 hours before the service slot starts under the 'My Bookings' tab.";
      } else if (chatInput.toLowerCase().includes('refund') || chatInput.toLowerCase().includes('money') || chatInput.toLowerCase().includes('payment')) {
        responseText = "Payments are held safely in escrow and are only released once the job is approved. I can raise a hold ticket for you.";
      }
      setChatMessages(prev => [...prev, { sender: 'agent', text: responseText, time: 'Just now' }]);
    }, 1500);
  };

  // Support Card List
  const supportCards = [
    {
      id: 'chat',
      title: 'Live Chat Support',
      description: 'Start a direct chat with our MoSeva virtual assistant.',
      icon: '💬',
      color: '#EFF6FF',
      borderColor: '#BFDBFE',
      iconColor: '#2563EB'
    },
    {
      id: 'callback',
      title: 'Request Callback',
      description: 'Get a callback from our support desk within 15 minutes.',
      icon: '📞',
      color: '#ECFDF5',
      borderColor: '#A7F3D0',
      iconColor: '#10B981'
    },
    {
      id: 'dispute',
      title: 'Booking Dispute Center',
      description: 'Report booking billing issues, no-shows, or damage disputes.',
      icon: '⚖️',
      color: '#FFF7ED',
      borderColor: '#FFD8A8',
      iconColor: '#FF6B00'
    },
    {
      id: 'emergency',
      title: 'Emergency Assistance',
      description: 'Immediate priority help desk lines and instant SOS triggers.',
      icon: '🚨',
      color: '#FEF2F2',
      borderColor: '#FCA5A5',
      iconColor: '#EF4444'
    },
    {
      id: 'report',
      title: 'Report Service Partner',
      description: 'Flag partner policy violations, abuse, or safety violations.',
      icon: '⚠️',
      color: '#FFFBEB',
      borderColor: '#FDE68A',
      iconColor: '#F59E0B'
    },
    {
      id: 'faq',
      title: 'FAQs & Help Center',
      description: 'Quickly find answers to common queries about MoSeva.',
      icon: '❓',
      color: '#F5F3FF',
      borderColor: '#E9D5FF',
      iconColor: '#7C3AED'
    }
  ];

  // FAQs Accordion Content
  const faqs = [
    {
      q: 'How do I cancel a scheduled appointment?',
      a: 'You can cancel a booking directly from the "My Bookings" page up to 2 hours before the scheduled time slot. Simply navigate to the booking card and click cancel.'
    },
    {
      q: 'What is the MoSeva Escrow Payment System?',
      a: 'MoSeva holds payments securely in escrow. When you book a service, the funds are deposited into our escrow account. The payment is only released to the Service Partner once you click "Complete Booking" on your dashboard.'
    },
    {
      q: 'How do I contact my assigned worker?',
      a: 'Once a worker accepts your request, a "Chat Partner" button will appear on the booking details card on the dashboard or bookings page, allowing you to message them directly.'
    },
    {
      q: 'What if a partner damages my property?',
      a: 'Please open the "Booking Dispute Center" on this page, select the specific booking, and submit a "damage" dispute with details. Our local redressal team will immediately put the escrow payout on hold and investigate.'
    }
  ];

  return (
    <div style={{
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem',
      background: '#F8FAFC',
      minHeight: '100vh',
      textAlign: 'left',
      fontFamily: 'var(--font-sans)',
      boxSizing: 'border-box',
      paddingBottom: '90px',
      position: 'relative',
      overflow: 'hidden'
    }} className="animate-fade-in">

      {/* Background blobs for glassmorphic visual depth */}
      <div style={{
        position: 'absolute',
        top: '15%',
        left: '-10%',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(37,99,235,0.08) 0%, rgba(37,99,235,0) 70%)',
        filter: 'blur(80px)',
        pointerEvents: 'none',
        zIndex: 0
      }} />
      <div style={{
        position: 'absolute',
        top: '55%',
        right: '-10%',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,107,0,0.05) 0%, rgba(255,107,0,0) 70%)',
        filter: 'blur(80px)',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)',
        borderRadius: '24px',
        padding: '2.5rem 2rem',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        boxShadow: '0 10px 25px -5px rgba(37,99,235,0.15)',
        position: 'relative',
        zIndex: 1
      }}>
        <span style={{ 
          background: 'rgba(255,255,255,0.2)', 
          padding: '4px 10px', 
          borderRadius: '20px', 
          fontSize: '0.65rem', 
          fontWeight: '800', 
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          alignSelf: 'flex-start'
        }}>
          CUSTOMER SUPPORT HUB
        </span>
        <h2 style={{ fontSize: '1.75rem', fontWeight: '900', color: '#fff', margin: 0, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
          How can we help you today?
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.85)', margin: 0, fontWeight: '500' }}>
          Get immediate support, claim dispute logs, or request callbacks 24/7.
        </p>
      </div>

      {/* SIX INTERACTIVE SUPPORT CARDS */}
      <section style={{ position: 'relative', zIndex: 1 }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '1.25rem'
        }}>
          {supportCards.map((card) => (
            <div
              key={card.id}
              onClick={() => setActiveModal(card.id)}
              style={{
                background: 'rgba(255, 255, 255, 0.7)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid var(--border-glass)',
                borderRadius: '24px',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '0.75rem',
                cursor: 'pointer',
                transition: 'var(--transition-spring)',
                boxShadow: 'var(--shadow-premium)',
                boxSizing: 'border-box'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = 'hsla(var(--primary), 0.3)';
                e.currentTarget.style.boxShadow = '0 15px 35px -10px rgba(37, 99, 235, 0.08), 0 0 15px hsla(var(--primary), 0.15)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'var(--border-glass)';
                e.currentTarget.style.boxShadow = 'var(--shadow-premium)';
              }}
            >
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '14px',
                background: card.color,
                border: `1px solid ${card.borderColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.4rem'
              }}>
                {card.icon}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', textAlign: 'left' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: '850', color: '#0F172A', fontFamily: 'var(--font-display)' }}>
                  {card.title}
                </span>
                <span style={{ fontSize: '0.75rem', color: '#64748B', lineHeight: '1.4', fontWeight: '500' }}>
                  {card.description}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* RECENT SUPPORT ACTIVITY TIMELINE */}
      <section style={{ position: 'relative', zIndex: 1 }}>
        <h3 style={{ 
          fontSize: '1.15rem', 
          fontWeight: '850', 
          color: '#0F172A', 
          fontFamily: 'var(--font-display)', 
          marginBottom: '1rem' 
        }}>
          Recent Support Activity
        </h3>

        {loadingTickets ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B', fontSize: '0.85rem' }}>
            Loading support logs...
          </div>
        ) : tickets.length === 0 ? (
          <EmptyState 
            icon="⚖️"
            title="No Support Activity Logged"
            description="Raise callbacks, worker disputes, or partner reports. Your ticket history will display here."
            illustrationType="reviews"
          />
        ) : (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            background: 'rgba(255, 255, 255, 0.7)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid var(--border-glass)',
            borderRadius: '24px',
            padding: '1.75rem',
            boxShadow: 'var(--shadow-premium)'
          }}>
            {tickets.map((t, idx) => (
              <div 
                key={t.feedbackId || idx}
                style={{
                  display: 'flex',
                  gap: '1.25rem',
                  borderBottom: idx !== tickets.length - 1 ? '1px solid #F1F5F9' : 'none',
                  paddingBottom: idx !== tickets.length - 1 ? '1rem' : 0,
                  paddingTop: idx !== 0 ? '0.5rem' : 0
                }}
              >
                {/* Timeline Icon */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: t.type === 'complaint' ? '#FEF2F2' : '#EFF6FF',
                    border: `1px solid ${t.type === 'complaint' ? '#FCA5A5' : '#BFDBFE'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.85rem',
                    fontWeight: 'bold',
                    color: t.type === 'complaint' ? '#EF4444' : '#2563EB',
                    zIndex: 2
                  }}>
                    {t.type === 'complaint' ? '⚖️' : '📞'}
                  </div>
                  {idx !== tickets.length - 1 && (
                    <div style={{ width: '2px', flex: 1, background: '#F1F5F9', marginTop: '4px' }} />
                  )}
                </div>

                {/* Ticket Details */}
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <h4 style={{ fontSize: '0.875rem', fontWeight: '850', color: '#1E293B', margin: 0, fontFamily: 'var(--font-display)' }}>
                        {t.title}
                      </h4>
                      <span style={{ fontSize: '0.675rem', color: '#94A3B8', fontWeight: '600' }}>
                        Registered: {new Date(t.created_at || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>

                    <span style={{
                      background: t.status === 'resolved' ? '#E6F4EA' : t.status === 'in_progress' ? '#FEF3C7' : '#EFF6FF',
                      color: t.status === 'resolved' ? '#137333' : t.status === 'in_progress' ? '#D97706' : '#2563EB',
                      fontSize: '0.65rem',
                      fontWeight: '800',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.02em'
                    }}>
                      {t.status.replace('_', ' ')}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.775rem', color: '#475569', margin: '6px 0 0 0', lineHeight: '1.4', fontWeight: '500' }}>
                    {t.description}
                  </p>

                  {t.adminNotes && (
                    <div style={{
                      background: '#F8FAFC',
                      borderLeft: '3px solid #2563EB',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '0 8px 8px 0',
                      marginTop: '0.65rem',
                      fontSize: '0.75rem'
                    }}>
                      <strong style={{ color: '#1E293B', display: 'block', marginBottom: '2px' }}>Admin Response:</strong>
                      <span style={{ color: '#475569', fontStyle: 'italic', fontWeight: '550' }}>"{t.adminNotes}"</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* -------------------- INTERACTIVE MODALS -------------------- */}

      {/* A. LIVE CHAT MODAL */}
      {activeModal === 'chat' && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.4)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100000,
          padding: '1.5rem'
        }} onClick={() => setActiveModal('none')}>
          <div style={{
            maxWidth: '440px',
            width: '100%',
            height: '500px',
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            boxShadow: '0 20px 40px -15px rgba(0,0,0,0.15)',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            overflow: 'hidden'
          }} onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div style={{
              background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)',
              color: '#fff',
              padding: '1.25rem 1.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.4rem' }}>💬</span>
                <div style={{ textAlign: 'left' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '800', display: 'block' }}>MoSeva Live Agent</span>
                  <span style={{ fontSize: '0.65rem', color: '#BAE6FD', display: 'block' }}>Typically replies instantly</span>
                </div>
              </div>
              <button 
                onClick={() => setActiveModal('none')}
                style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            {/* Messages Body */}
            <div style={{
              flex: 1,
              padding: '1.25rem',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              background: '#F8FAFC'
            }}>
              {chatMessages.map((msg, idx) => {
                const isUser = msg.sender === 'user';
                return (
                  <div 
                    key={idx}
                    style={{
                      alignSelf: isUser ? 'flex-end' : 'flex-start',
                      maxWidth: '75%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: isUser ? 'flex-end' : 'flex-start'
                    }}
                  >
                    <div style={{
                      background: isUser ? '#2563EB' : '#ffffff',
                      color: isUser ? '#ffffff' : '#1E293B',
                      padding: '0.65rem 0.85rem',
                      borderRadius: isUser ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                      border: isUser ? 'none' : '1px solid #E2E8F0',
                      fontSize: '0.8rem',
                      lineHeight: '1.4',
                      textAlign: 'left',
                      fontWeight: '550',
                      boxShadow: '0 2px 5px rgba(0,0,0,0.01)'
                    }}>
                      {msg.text}
                    </div>
                    <span style={{ fontSize: '0.6rem', color: '#94A3B8', marginTop: '2px' }}>{msg.time}</span>
                  </div>
                );
              })}
            </div>

            {/* Input Footer */}
            <form onSubmit={handleSendChatMessage} style={{
              padding: '0.75rem',
              borderTop: '1px solid #E2E8F0',
              display: 'flex',
              gap: '0.5rem',
              background: '#ffffff'
            }}>
              <input 
                type="text" 
                placeholder="Type your message here..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                style={{
                  flex: 1,
                  padding: '0.65rem 1rem',
                  border: '1px solid #CBD5E1',
                  borderRadius: '12px',
                  fontSize: '0.85rem',
                  outline: 'none'
                }}
              />
              <button 
                type="submit"
                style={{
                  background: '#2563EB',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#fff',
                  width: '38px',
                  height: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                ➤
              </button>
            </form>
          </div>
        </div>
      )}

      {/* B. REQUEST CALLBACK MODAL */}
      {activeModal === 'callback' && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.4)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100000,
          padding: '1.5rem'
        }} onClick={() => setActiveModal('none')}>
          <div style={{
            maxWidth: '440px',
            width: '100%',
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            boxShadow: '0 20px 40px -15px rgba(0,0,0,0.15)',
            padding: '2rem',
            position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={() => setActiveModal('none')}
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748B' }}
            >
              ×
            </button>

            <h3 style={{ fontSize: '1.25rem', fontWeight: '850', color: '#0F172A', margin: '0 0 0.5rem 0', fontFamily: 'var(--font-display)' }}>
              📞 Request Support Callback
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#64748B', margin: '0 0 1.5rem 0' }}>
              Submit your mobile number, and a support officer will call you back shortly.
            </p>

            {callbackSuccess ? (
              <div style={{ background: '#DEF7EC', color: '#03543F', padding: '0.75rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: '600', textAlign: 'center' }}>
                ✓ Callback request logged! Ticket #CALL-{Math.floor(1000 + Math.random() * 9000)} created.
              </div>
            ) : (
              <form onSubmit={handleCallbackSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', textAlign: 'left' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Phone Number</label>
                  <input 
                    type="tel"
                    placeholder="Enter your 10-digit number"
                    value={callbackPhone}
                    onChange={(e) => setCallbackPhone(e.target.value)}
                    required
                    pattern="[0-9]{10}"
                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #CBD5E1', borderRadius: '12px', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', minHeight: '44px' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', textAlign: 'left' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Preferred Call Slot</label>
                  <select 
                    value={callbackTime}
                    onChange={(e) => setCallbackTime(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #CBD5E1', borderRadius: '12px', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', minHeight: '44px' }}
                  >
                    <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                    <option value="Afternoon (12 PM - 4 PM)">Afternoon (12 PM - 4 PM)</option>
                    <option value="Evening (4 PM - 8 PM)">Evening (4 PM - 8 PM)</option>
                    <option value="Urgent (Call within 15 mins)">Urgent (Call within 15 mins)</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  style={{ width: '100%', padding: '0.75rem', background: '#2563EB', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '800', cursor: 'pointer', minHeight: '44px', boxShadow: '0 4px 12px rgba(37,99,235,0.15)' }}
                >
                  Confirm Callback Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* C. BOOKING DISPUTE CENTER MODAL */}
      {activeModal === 'dispute' && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.4)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100000,
          padding: '1.5rem'
        }} onClick={() => setActiveModal('none')}>
          <div style={{
            maxWidth: '480px',
            width: '100%',
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            boxShadow: '0 20px 40px -15px rgba(0,0,0,0.15)',
            padding: '2rem',
            position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={() => setActiveModal('none')}
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748B' }}
            >
              ×
            </button>

            <h3 style={{ fontSize: '1.25rem', fontWeight: '850', color: '#0F172A', margin: '0 0 0.5rem 0', fontFamily: 'var(--font-display)' }}>
              ⚖️ Booking Dispute Center
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#64748B', margin: '0 0 1.5rem 0' }}>
              Select a scheduled appointment to raise billing disputes, worker no-shows, or damages.
            </p>

            {disputeSuccess ? (
              <div style={{ background: '#DEF7EC', color: '#03543F', padding: '0.75rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: '600', textAlign: 'center' }}>
                ✓ Dispute registered! Admin team has placed a temporary hold on the escrow funds.
              </div>
            ) : (
              <form onSubmit={handleDisputeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', textAlign: 'left' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Select Booking</label>
                  <select 
                    value={selectedBookingId}
                    onChange={(e) => setSelectedBookingId(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #CBD5E1', borderRadius: '12px', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box', minHeight: '44px' }}
                  >
                    <option value="">-- Choose Booking --</option>
                    {bookings.map((b) => (
                      <option key={b.bookingId} value={b.bookingId}>
                        {b.job?.title || 'Service'} (#{b.bookingId.substring(0,8).toUpperCase()}) - ₹{b.proposedPrice}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', textAlign: 'left' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Dispute Category</label>
                  <select 
                    value={disputeType}
                    onChange={(e) => setDisputeType(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #CBD5E1', borderRadius: '12px', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box', minHeight: '44px' }}
                  >
                    <option value="overcharging">Overcharging / Billing Mismatch</option>
                    <option value="damage">Property Damage</option>
                    <option value="no_show">Partner No-Show</option>
                    <option value="quality">Poor Quality of Service</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', textAlign: 'left' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Describe the Issue</label>
                  <textarea 
                    placeholder="Provide details about what occurred, transaction details, and what resolution you expect..."
                    value={disputeDesc}
                    onChange={(e) => setDisputeDesc(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #CBD5E1', borderRadius: '12px', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box', minHeight: '100px', resize: 'none' }}
                  />
                </div>

                <button 
                  type="submit"
                  style={{ width: '100%', padding: '0.75rem', background: '#FF6B00', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '800', cursor: 'pointer', minHeight: '44px', boxShadow: '0 4px 12px rgba(255,107,0,0.15)' }}
                >
                  File Dispute Complaint
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* D. EMERGENCY ASSISTANCE MODAL */}
      {activeModal === 'emergency' && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.4)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100000,
          padding: '1.5rem'
        }} onClick={() => setActiveModal('none')}>
          <div style={{
            maxWidth: '440px',
            width: '100%',
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            boxShadow: '0 20px 40px -15px rgba(0,0,0,0.15)',
            padding: '2rem',
            position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={() => setActiveModal('none')}
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748B' }}
            >
              ×
            </button>

            <h3 style={{ fontSize: '1.25rem', fontWeight: '850', color: '#EF4444', margin: '0 0 0.5rem 0', fontFamily: 'var(--font-display)' }}>
              🚨 Emergency Assistance
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#64748B', margin: '0 0 1.5rem 0' }}>
              Access safety hotlines or trigger high-priority alerts for immediate assistance during active bookings.
            </p>

            {sosSuccess ? (
              <div style={{ background: '#FEE2E2', color: '#991B1B', padding: '1rem', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '800', textAlign: 'center' }}>
                🚨 SOS CRITICAL ALERT SENT! Our safety officers have been notified and will call you instantly.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                
                {/* Emergency Contact List */}
                <div style={{
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '16px',
                  padding: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                  fontSize: '0.8rem',
                  textAlign: 'left'
                }}>
                  <div>📞 <strong>MoSeva Help Desk:</strong> +91 999-MOSEVA-9</div>
                  <div>🚨 <strong>National Safety Helpline:</strong> 112</div>
                  <div>🛡️ <strong>Police Assistance:</strong> 100</div>
                </div>

                <div style={{ borderTop: '1px solid #F1F5F9', margin: '4px 0' }} />

                <button 
                  onClick={handleTriggerSos}
                  style={{
                    width: '100%',
                    padding: '0.85rem',
                    background: '#EF4444',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '0.9rem',
                    fontWeight: '900',
                    cursor: 'pointer',
                    minHeight: '44px',
                    boxShadow: '0 4px 15px rgba(239,68,68,0.25)',
                    animation: 'pulse 2s infinite'
                  }}
                >
                  ⚡ TRIGGER EMERGENCY SOS ALERT
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* E. RATE & REPORT SERVICE PARTNER */}
      {activeModal === 'report' && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.4)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100000,
          padding: '1.5rem'
        }} onClick={() => setActiveModal('none')}>
          <div style={{
            maxWidth: '460px',
            width: '100%',
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            boxShadow: '0 20px 40px -15px rgba(0,0,0,0.15)',
            padding: '2rem',
            position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={() => setActiveModal('none')}
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748B' }}
            >
              ×
            </button>

            <h3 style={{ fontSize: '1.25rem', fontWeight: '850', color: '#0F172A', margin: '0 0 0.5rem 0', fontFamily: 'var(--font-display)' }}>
              ⚠️ Rate & Report Service Partner
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#64748B', margin: '0 0 1.5rem 0' }}>
              Flag service partners for policy violations, harassment, or unsafe behavior.
            </p>

            {reportSuccess ? (
              <div style={{ background: '#DEF7EC', color: '#03543F', padding: '0.75rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: '600', textAlign: 'center' }}>
                ✓ Partner report registered. Our operations team will initiate an audit.
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', textAlign: 'left' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Select Service Partner</label>
                  <select 
                    value={selectedPartnerId}
                    onChange={(e) => setSelectedPartnerId(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #CBD5E1', borderRadius: '12px', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box', minHeight: '44px' }}
                  >
                    <option value="">-- Choose Partner --</option>
                    {servicePartners.map((pro) => (
                      <option key={pro.userId} value={pro.userId}>
                        {pro.firstName} {pro.lastName || ''} ({pro.bio || 'Service partner'})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', textAlign: 'left' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Violation Category</label>
                  <select 
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #CBD5E1', borderRadius: '12px', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box', minHeight: '44px' }}
                  >
                    <option value="unprofessional">Unprofessional Behavior</option>
                    <option value="theft">Theft / Fraud Attempt</option>
                    <option value="abuse">Verbal/Physical Abuse</option>
                    <option value="other">Other Violation</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', textAlign: 'left' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569' }}>Details</label>
                  <textarea 
                    placeholder="Describe the incident. Include the time, helper behavior, and any other relevant context..."
                    value={reportDesc}
                    onChange={(e) => setReportDesc(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #CBD5E1', borderRadius: '12px', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box', minHeight: '100px', resize: 'none' }}
                  />
                </div>

                <button 
                  type="submit"
                  style={{ width: '100%', padding: '0.75rem', background: '#F59E0B', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '800', cursor: 'pointer', minHeight: '44px', boxShadow: '0 4px 12px rgba(245,158,11,0.15)' }}
                >
                  Submit Investigation Report
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* F. FAQs & HELP CENTER ACCORDION */}
      {activeModal === 'faq' && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.4)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100000,
          padding: '1.5rem'
        }} onClick={() => setActiveModal('none')}>
          <div style={{
            maxWidth: '520px',
            width: '100%',
            background: '#ffffff',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            boxShadow: '0 20px 40px -15px rgba(0,0,0,0.15)',
            padding: '2rem',
            position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={() => setActiveModal('none')}
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748B' }}
            >
              ×
            </button>

            <h3 style={{ fontSize: '1.25rem', fontWeight: '850', color: '#0F172A', margin: '0 0 1.25rem 0', fontFamily: 'var(--font-display)', textAlign: 'left' }}>
              ❓ Frequently Asked Questions
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '350px', overflowY: 'auto' }}>
              {faqs.map((faq, idx) => {
                const isActive = faqActiveIdx === idx;
                return (
                  <div 
                    key={idx}
                    style={{
                      border: '1px solid #E2E8F0',
                      borderRadius: '16px',
                      overflow: 'hidden'
                    }}
                  >
                    <button
                      onClick={() => setFaqActiveIdx(isActive ? null : idx)}
                      style={{
                        width: '100%',
                        padding: '1rem 1.25rem',
                        background: '#F8FAFC',
                        border: 'none',
                        textAlign: 'left',
                        fontSize: '0.85rem',
                        fontWeight: '800',
                        color: '#1E293B',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        minHeight: '48px'
                      }}
                    >
                      <span>{faq.q}</span>
                      <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                        {isActive ? '▲' : '▼'}
                      </span>
                    </button>

                    {isActive && (
                      <div style={{
                        padding: '1rem 1.25rem',
                        fontSize: '0.775rem',
                        color: '#475569',
                        lineHeight: '1.5',
                        background: '#ffffff',
                        borderTop: '1px solid #E2E8F0',
                        textAlign: 'left',
                        fontWeight: '500'
                      }}>
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
