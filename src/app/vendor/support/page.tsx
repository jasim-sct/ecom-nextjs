'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Send, FileText, CheckCircle, AlertCircle, PlusCircle, HelpCircle } from 'lucide-react';
import Table from '@/components/ui/Table/Table';

interface TicketMessage {
  sender: 'VENDOR' | 'ADMIN';
  senderName: string;
  text: string;
  createdAt: string;
}

interface SupportTicket {
  _id: string;
  category: string;
  subject: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  messages: TicketMessage[];
  updatedAt: string;
}

export default function VendorSupportCenterPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('TECHNICAL');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');

  const loadTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/vendor/public/tickets');
      if (res.ok) {
        const data = await res.json();
        setTickets(data.tickets);
      }
    } catch (error) {
      console.error('Failed to load support tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/vendor/public/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, subject, message })
      });

      if (res.ok) {
        const data = await res.json();
        setTickets((prev) => [data.ticket, ...prev]);
        setSubject('');
        setMessage('');
        alert('Support ticket created successfully!');
      } else {
        alert('Please log in first to submit a support ticket.');
      }
    } catch (error) {
      alert('Network error while submitting support ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;

    try {
      const res = await fetch('/api/vendor/public/tickets', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: activeTicket._id,
          message: replyText
        })
      });

      if (res.ok) {
        const data = await res.json();
        setTickets((prev) => prev.map((t) => (t._id === data.ticket._id ? data.ticket : t)));
        setActiveTicket(data.ticket);
        setReplyText('');
      } else {
        alert('Failed to send reply');
      }
    } catch (error) {
      alert('Network error while replying to ticket');
    }
  };

  return (
    <div style={{ backgroundColor: '#FFFFFF', color: '#111827', fontFamily: 'var(--font-family, Inter, sans-serif)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header */}
      <header style={{
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E5E7EB',
        padding: '0 24px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <Link href="/vendor" style={{ fontSize: '20px', fontWeight: 800, color: '#2563EB', textDecoration: 'none' }}>
            MerchantPortal
          </Link>
          <nav style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <Link href="/vendor/features" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Features</Link>
            <Link href="/vendor/how-it-works" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>How It Works</Link>
            <Link href="/vendor/pricing" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Pricing</Link>
            <Link href="/vendor/resources" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Resources</Link>
            <Link href="/vendor/announcements" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Announcements</Link>
            <Link href="/vendor/help" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Help Center</Link>
          </nav>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link href="/vendor/login" style={{ fontSize: '14px', fontWeight: 600, color: '#4B5563', textDecoration: 'none' }}>Sign In</Link>
          <Link href="/vendor/onboarding" style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF', backgroundColor: '#2563EB', padding: '8px 18px', borderRadius: '6px', textDecoration: 'none' }}>
            Become a Vendor
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main style={{ padding: '80px 24px', maxWidth: '1200px', margin: '0 auto', width: '100%', flex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <span style={{ fontSize: '12px', color: '#2563EB', fontWeight: 600 }}>Merchant Help Desk</span>
          <h1 style={{ fontSize: '42px', fontWeight: 800, color: '#111827', margin: '8px 0 16px 0', letterSpacing: '-0.03em' }}>Partner Support Tickets</h1>
          <p style={{ fontSize: '16px', color: '#4B5563' }}>Submit queries directly to our operations panel and track resolution updates.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '48px', alignItems: 'start' }}>
          
          {/* Active Tickets List Table */}
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 16px 0' }}>Your Active Support Requests</h3>
            
            {loading ? (
              <p style={{ color: '#6B7280', fontSize: '14px' }}>Loading support logs...</p>
            ) : (
              <Table
                columns={[
                  {
                    header: 'Subject & Category',
                    accessor: (row: SupportTicket) => (
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '13px' }}>{row.subject}</span>
                        <span style={{ fontSize: '10px', color: '#6B7280' }}>Category: {row.category}</span>
                      </div>
                    ),
                    key: 'subject'
                  },
                  {
                    header: 'Status',
                    accessor: (row: SupportTicket) => (
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '99px',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        backgroundColor: row.status === 'OPEN' ? '#FEF3C7' : row.status === 'IN_PROGRESS' ? '#DBEAFE' : '#D1FAE5',
                        color: row.status === 'OPEN' ? '#D97706' : row.status === 'IN_PROGRESS' ? '#2563EB' : '#16A34A'
                      }}>
                        {row.status}
                      </span>
                    ),
                    key: 'status'
                  },
                  {
                    header: 'Actions',
                    accessor: (row: SupportTicket) => (
                      <button
                        onClick={() => setActiveTicket(row)}
                        style={{
                          padding: '6px 12px',
                          border: '1px solid #D1D5DB',
                          borderRadius: '6px',
                          backgroundColor: '#FFFFFF',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        Open Chat
                      </button>
                    ),
                    key: 'actions'
                  }
                ]}
                data={tickets}
                emptyMessage="No open support tickets registered. Submit a new inquiry to get started."
              />
            )}
          </div>

          {/* Submit New Ticket Form */}
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <PlusCircle size={18} style={{ color: '#2563EB' }} /> Submit Support Ticket
            </h3>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#4B5563', marginBottom: '6px' }}>Ticket Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '6px',
                    fontSize: '14px',
                    backgroundColor: '#FFFFFF'
                  }}
                >
                  <option value="TECHNICAL">Technical & API Issues</option>
                  <option value="BILLING">Payments & Bank Settlements</option>
                  <option value="ORDERS">Customer Order Queries</option>
                  <option value="PRODUCTS">Product Approval Audits</option>
                  <option value="STORE_SETUP">Branding & Logo Configurations</option>
                  <option value="ACCOUNT">Account Security & MFA</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#4B5563', marginBottom: '6px' }}>Subject</label>
                <input
                  type="text"
                  placeholder="e.g. Weekly payout did not settle"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#4B5563', marginBottom: '6px' }}>Description / Message</label>
                <textarea
                  placeholder="Describe your issue in detail. Add relevant order IDs or account names."
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={{
                  padding: '12px',
                  backgroundColor: '#2563EB',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {submitting ? 'Registering Ticket...' : 'File Ticket'}
              </button>
            </form>
          </div>

        </div>
      </main>

      {/* Ticket Chat Dialog Modal */}
      {activeTicket && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 200
        }} onClick={() => setActiveTicket(null)}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '560px',
            height: '500px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }} onClick={(e) => e.stopPropagation()}>
            {/* Modal header */}
            <div style={{ padding: '20px', borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>{activeTicket.subject}</h4>
                <span style={{ fontSize: '11px', color: '#6B7280' }}>Category: {activeTicket.category} | Status: {activeTicket.status}</span>
              </div>
              <button onClick={() => setActiveTicket(null)} style={{ border: 'none', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold' }}>×</button>
            </div>

            {/* Bubble stream */}
            <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: '#F9FAFB' }}>
              {activeTicket.messages.map((msg, idx) => {
                const isAdmin = msg.sender === 'ADMIN';
                return (
                  <div key={idx} style={{
                    alignSelf: isAdmin ? 'flex-start' : 'flex-end',
                    backgroundColor: isAdmin ? '#FFFFFF' : '#2563EB',
                    color: isAdmin ? '#111827' : '#FFFFFF',
                    border: isAdmin ? '1px solid #E5E7EB' : 'none',
                    padding: '10px 14px',
                    borderRadius: isAdmin ? '12px 12px 12px 0' : '12px 12px 0 12px',
                    maxWidth: '70%',
                    fontSize: '13px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}>
                    <span>{msg.text}</span>
                    <span style={{ fontSize: '8px', opacity: 0.8, alignSelf: 'flex-end' }}>{msg.senderName} • {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                );
              })}
            </div>

            {/* Modal input reply prompt */}
            <form onSubmit={handleReplySubmit} style={{ padding: '16px', borderTop: '1px solid #E5E7EB', display: 'flex', gap: '10px' }}>
              <input
                type="text"
                placeholder="Type reply message..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
              <button type="submit" style={{
                padding: '10px 16px',
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer style={{
        backgroundColor: '#111827',
        color: '#9CA3AF',
        padding: '32px 24px',
        borderTop: '1px solid #1F2937',
        marginTop: 'auto',
        fontSize: '13px',
        textAlign: 'center'
      }}>
        <span>© 2026 MerchantPortal Inc. All rights reserved.</span>
      </footer>
    </div>
  );
}
