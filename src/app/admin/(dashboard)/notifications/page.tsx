'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Megaphone, Bell, Send, Trash, Info, AlertTriangle, Flame } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

interface Announcement {
  id: string;
  title: string;
  body: string;
  target: 'all' | 'vendors' | 'buyers';
  severity: 'info' | 'warning' | 'emergency';
  timestamp: string;
}

export default function AdminNotificationsPage() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  const [announcementsList, setAnnouncementsList] = useState<Announcement[]>([
    { id: 'ann1', title: 'Platform Security Update Required', body: 'Please verify hardware security keys before tomorrow midnight.', target: 'vendors', severity: 'warning', timestamp: new Date(Date.now() - 3600000).toISOString() },
    { id: 'ann2', title: 'System-wide Database Migration', body: 'E-commerce platform checkout will experience 5 min disruption on Sun 02:00 UTC.', target: 'all', severity: 'emergency', timestamp: new Date(Date.now() - 86400000).toISOString() },
    { id: 'ann3', title: 'Coupons Framework Enhancements', body: 'Create coupons with tiered percentage discounts directly from the CMS.', target: 'all', severity: 'info', timestamp: new Date(Date.now() - 172800000).toISOString() }
  ]);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [target, setTarget] = useState<'all' | 'vendors' | 'buyers'>('all');
  const [severity, setSeverity] = useState<'info' | 'warning' | 'emergency'>('info');

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this broadcast?')) return;
    setAnnouncementsList((prev) => prev.filter((a) => a.id !== id));
    showToast('Broadcast removed.');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !body) return;

    const newAnn: Announcement = {
      id: `ann_${Date.now()}`,
      title,
      body,
      target,
      severity,
      timestamp: new Date().toISOString()
    };

    setAnnouncementsList((prev) => [newAnn, ...prev]);
    showToast('Broadcasting system announcement to client devices...');
    setTitle('');
    setBody('');
    setTarget('all');
    setSeverity('info');
  };

  const { data: announcements } = useQuery({
    queryKey: ['adminAnnouncementsData', announcementsList],
    queryFn: () => announcementsList
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', position: 'relative' }}>
      {/* Toast */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: 'var(--text-primary)',
          color: 'var(--bg-primary)',
          padding: '12px 20px',
          borderRadius: 'var(--radius-sm)',
          fontSize: 'var(--fs-xs)',
          fontWeight: 'var(--fw-semibold)',
          boxShadow: 'var(--shadow-xl)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--status-success)', borderRadius: '50%' }} />
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
          System Broadcast & Notifications
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Broadcast high-priority notifications to sellers or buyers, issue system warnings, and manage global alerts.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 'var(--sp-6)', alignItems: 'start', flexWrap: 'wrap' }}>
        
        {/* Active Broadcasts */}
        <div style={sectionCardStyle}>
          <h3 style={sectionTitleStyle}>Dispatched Broadcast Stream</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)', marginTop: 'var(--sp-4)' }}>
            {(announcements || []).map((ann) => (
              <div
                key={ann.id}
                style={{
                  display: 'flex',
                  gap: 'var(--sp-4)',
                  padding: 'var(--sp-4)',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  position: 'relative'
                }}
              >
                {/* Alert Icon */}
                <div style={{
                  padding: '8px',
                  borderRadius: '50%',
                  height: 'fit-content',
                  backgroundColor:
                    ann.severity === 'emergency' ? 'var(--status-error-light)' :
                    ann.severity === 'warning' ? 'var(--status-warning-light)' :
                    'var(--primary-light)',
                  color:
                    ann.severity === 'emergency' ? 'var(--status-error)' :
                    ann.severity === 'warning' ? 'var(--status-warning)' :
                    'var(--primary-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {ann.severity === 'emergency' && <Flame size={16} />}
                  {ann.severity === 'warning' && <AlertTriangle size={16} />}
                  {ann.severity === 'info' && <Info size={16} />}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--text-primary)' }}>{ann.title}</span>
                    <span style={{
                      fontSize: '9px',
                      padding: '1px 6px',
                      borderRadius: '99px',
                      backgroundColor: 'var(--bg-primary)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-secondary)',
                      fontWeight: 'bold'
                    }}>
                      TARGET: {ann.target.toUpperCase()}
                    </span>
                  </div>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{ann.body}</p>
                  <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>Dispatched {new Date(ann.timestamp).toLocaleString()}</span>
                </div>

                <button
                  onClick={() => handleDelete(ann.id)}
                  style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    border: 0,
                    backgroundColor: 'transparent',
                    cursor: 'pointer',
                    color: 'var(--text-muted)'
                  }}
                  title="Remove Broadcast"
                >
                  <Trash size={14} />
                </button>
              </div>
            ))}

            {(announcements || []).length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)', textAlign: 'center', padding: 'var(--sp-6)' }}>
                No announcements currently active in the dispatcher.
              </p>
            )}
          </div>
        </div>

        {/* Dispatch Panel */}
        <div style={sectionCardStyle}>
          <h3 style={sectionTitleStyle}>Dispatch Global Broadcast</h3>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)', marginTop: 'var(--sp-4)' }}>
            <Input
              label="Broadcast Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Scheduled System Window"
              required
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Broadcast Content Message</label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={4}
                placeholder="Alert text shown to active client devices..."
                required
                style={{
                  width: '100%',
                  padding: 'var(--sp-2) var(--sp-3)',
                  fontSize: 'var(--fs-xs)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Severity Cleareance</label>
                <select
                  value={severity}
                  onChange={(e: any) => setSeverity(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    fontSize: 'var(--fs-xs)',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)'
                  }}
                >
                  <option value="info">Info (Blue alert)</option>
                  <option value="warning">Warning (Yellow alert)</option>
                  <option value="emergency">Emergency (Red lockdown)</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Audience Scope</label>
                <select
                  value={target}
                  onChange={(e: any) => setTarget(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    fontSize: 'var(--fs-xs)',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)'
                  }}
                >
                  <option value="all">Everyone (All users)</option>
                  <option value="vendors">Sellers & Vendors Only</option>
                  <option value="buyers">Buyers Only</option>
                </select>
              </div>
            </div>

            <Button type="submit">
              <Send size={14} style={{ marginRight: '6px' }} /> Dispatch Announcement
            </Button>
          </form>
        </div>

      </div>
    </div>
  );
}

const sectionCardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-6)',
  boxShadow: 'var(--shadow-sm)'
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)'
};
