'use client';

import React, { useState, useEffect } from 'react';
import { Send, Megaphone, Inbox, MessageSquare, AlertCircle, CheckCircle, Info } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

interface TicketMessage {
  sender: 'VENDOR' | 'ADMIN';
  senderName: string;
  text: string;
  createdAt: string;
}

interface SupportTicket {
  _id: string;
  orgId: string;
  vendorName: string;
  category: string;
  subject: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  messages: TicketMessage[];
  updatedAt: string;
}

export default function AdminVendorCommunicationsPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [statusVal, setStatusVal] = useState<SupportTicket['status']>('OPEN');

  // Announcement state
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annType, setAnnType] = useState('INFO');
  const [annPinned, setAnnPinned] = useState(false);
  const [annTargetGroup, setAnnTargetGroup] = useState('ALL');
  const [annLoading, setAnnLoading] = useState(false);

  const loadTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/vendor/public/tickets?all=true');
      if (res.ok) {
        const data = await res.json();
        setTickets(data.tickets || []);
      }
    } catch (error) {
      console.error('Failed to fetch support logs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || (!replyText.trim() && activeTicket.status === statusVal)) return;

    try {
      const res = await fetch('/api/vendor/public/tickets', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: activeTicket._id,
          status: statusVal,
          message: replyText.trim() || undefined
        })
      });

      if (res.ok) {
        const data = await res.json();
        setTickets((prev) => prev.map((t) => (t._id === data.ticket._id ? data.ticket : t)));
        setActiveTicket(data.ticket);
        setReplyText('');
        alert('Ticket updated successfully!');
      } else {
        alert('Failed to update support ticket.');
      }
    } catch (error) {
      alert('Error updating support ticket.');
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;

    try {
      setAnnLoading(true);
      const res = await fetch('/api/vendor/public/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: annTitle,
          content: annContent,
          type: annType,
          pinned: annPinned,
          targetGroup: annTargetGroup
        })
      });

      if (res.ok) {
        alert('Announcement broadcasted successfully to all vendors!');
        setAnnTitle('');
        setAnnContent('');
        setAnnPinned(false);
      } else {
        alert('Forbidden. Ensure you are signed in as an Admin.');
      }
    } catch (error) {
      alert('Network error while broadcasting notice.');
    } finally {
      setAnnLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', fontFamily: 'var(--font-family)' }}>
      
      {/* Header */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: 0 }}>
          Vendor Communications & Helpdesk
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Manage global merchant notifications, dispatch service alerts, and answer support tickets.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 'var(--sp-6)', alignItems: 'start' }}>
        
        {/* Support Tickets Inbox Table */}
        <div style={cardStyle}>
          <h3 style={{ ...cardTitleStyle, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Inbox size={16} /> Partner Support Tickets
          </h3>
          
          {loading ? (
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '16px' }}>Loading ticket logs...</p>
          ) : (
            <div style={{ marginTop: '16px' }}>
              <Table
                columns={[
                  {
                    header: 'Merchant / Org',
                    accessor: (row: SupportTicket) => (
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '13px' }}>{row.vendorName}</span>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>ID: {row.orgId}</span>
                      </div>
                    ),
                    key: 'org'
                  },
                  {
                    header: 'Subject & category',
                    accessor: (row: SupportTicket) => (
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: '600', fontSize: '12px' }}>{row.subject}</span>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Category: {row.category}</span>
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
                      <Button size="sm" variant="secondary" onClick={() => {
                        setActiveTicket(row);
                        setStatusVal(row.status);
                      }}>
                        Review
                      </Button>
                    ),
                    key: 'actions'
                  }
                ]}
                data={tickets}
                emptyMessage="No open helpdesk tickets registered in database."
              />
            </div>
          )}
        </div>

        {/* Global Broadcast Announcements Form */}
        <div style={cardStyle}>
          <h3 style={{ ...cardTitleStyle, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Megaphone size={16} /> Broadcast Merchant Notice
          </h3>
          
          <form onSubmit={handleBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
            <Input
              label="Announcement Title"
              placeholder="e.g. Schedule settlement update"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
            />

            <div>
              <label style={labelStyle}>Category Severity</label>
              <select
                value={annType}
                onChange={(e) => setAnnType(e.target.value)}
                style={selectStyle}
              >
                <option value="INFO">General Info</option>
                <option value="WARNING">Alert Warning</option>
                <option value="MAINTENANCE">Scheduled Maintenance</option>
                <option value="POLICY">Legal Policy Revisions</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>Target Segment</label>
              <select
                value={annTargetGroup}
                onChange={(e) => setAnnTargetGroup(e.target.value)}
                style={selectStyle}
              >
                <option value="ALL">All Registered Vendors</option>
                <option value="NEW_VENDORS">New Merchants (&lt;30 days)</option>
                <option value="ACTIVE_VENDORS">Active Sellers</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={labelStyle}>Broadcast Content (Markdown / HTML)</label>
              <textarea
                placeholder="Include full parameters regarding maintenance hours, policy changes, etc."
                value={annContent}
                onChange={(e) => setAnnContent(e.target.value)}
                rows={5}
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  fontSize: '13px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                id="pinnedNotice"
                checked={annPinned}
                onChange={(e) => setAnnPinned(e.target.checked)}
              />
              <label htmlFor="pinnedNotice" style={{ fontSize: '13px', color: 'var(--text-secondary)', cursor: 'pointer' }}>Pin announcement to top of public feed</label>
            </div>

            <Button type="submit" disabled={annLoading}>
              {annLoading ? 'Broadcasting notice...' : 'Send Broadcast Notice'}
            </Button>
          </form>
        </div>

      </div>

      {/* Ticket Reply Modal drawer */}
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
          zIndex: 1000
        }} onClick={() => setActiveTicket(null)}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '600px',
            height: '550px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }} onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#111827' }}>Review Ticket: {activeTicket.subject}</h4>
                <span style={{ fontSize: '11px', color: '#6B7280' }}>Merchant: {activeTicket.vendorName} | Org ID: {activeTicket.orgId}</span>
              </div>
              <button onClick={() => setActiveTicket(null)} style={{ border: 'none', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold' }}>×</button>
            </div>

            {/* Chat list */}
            <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: '#F9FAFB' }}>
              {activeTicket.messages.map((msg, idx) => {
                const isAdmin = msg.sender === 'ADMIN';
                return (
                  <div key={idx} style={{
                    alignSelf: isAdmin ? 'flex-end' : 'flex-start',
                    backgroundColor: isAdmin ? '#2563EB' : '#FFFFFF',
                    color: isAdmin ? '#FFFFFF' : '#111827',
                    border: isAdmin ? 'none' : '1px solid var(--border-color)',
                    padding: '10px 14px',
                    borderRadius: isAdmin ? '12px 12px 0 12px' : '12px 12px 12px 0',
                    maxWidth: '75%',
                    fontSize: '13px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}>
                    <span>{msg.text}</span>
                    <span style={{ fontSize: '9px', opacity: 0.8, alignSelf: 'flex-end' }}>{msg.senderName} • {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                );
              })}
            </div>

            {/* Status change + reply input form */}
            <form onSubmit={handleReplySubmit} style={{ padding: '20px', borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#4B5563' }}>Update Status:</span>
                <select
                  value={statusVal}
                  onChange={(e) => setStatusVal(e.target.value as SupportTicket['status'])}
                  style={{
                    padding: '6px 12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '6px',
                    fontSize: '12px',
                    backgroundColor: '#FFFFFF'
                  }}
                >
                  <option value="OPEN">OPEN</option>
                  <option value="IN_PROGRESS">IN PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  placeholder="Type support reply or update note..."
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
                <Button type="submit">
                  Send & Update
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

const cardStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-6)',
  boxShadow: 'var(--shadow-sm)'
};

const cardTitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)',
  margin: 0
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 700,
  color: 'var(--text-secondary)',
  marginBottom: '6px'
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-sm)',
  fontSize: '13px',
  outline: 'none',
  backgroundColor: '#FFFFFF',
  color: 'var(--text-primary)'
};
