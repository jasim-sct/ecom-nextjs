'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Star, MessageSquare, Check, X, ShieldAlert, Reply } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Table from '@/components/ui/Table/Table';

interface ReviewItem {
  id: string;
  customerName: string;
  productName: string;
  rating: number;
  comment: string;
  status: 'PENDING' | 'APPROVED' | 'FLAGGED';
  createdAt: string;
}

export default function AdminReviewsPage() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [reviewsList, setReviewsList] = useState<ReviewItem[]>([
    { id: 'rev1', customerName: 'Alex Mercer', productName: 'Quantum Tech Suit v4', rating: 5, comment: 'Incredible atmospheric shielding, temperature regulation works perfectly!', status: 'PENDING', createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: 'rev2', customerName: 'Jane Foster', productName: 'HoloLens Pro MR Glasses', rating: 2, comment: 'Holographic lens is slightly blurry around the edges. Adjusting HUD is tricky.', status: 'PENDING', createdAt: new Date(Date.now() - 7200000).toISOString() },
    { id: 'rev3', customerName: 'Tony Stark', productName: 'Cybernetic Mechanical Keyboard', rating: 5, comment: 'Exceptional haptic response! Replaced all keyboards in the lab with this.', status: 'APPROVED', createdAt: new Date(Date.now() - 86400000).toISOString() },
    { id: 'rev4', customerName: 'Scam Bot 9000', productName: 'Mars Explorer Jacket', rating: 1, comment: 'FREE CRYPTO AT HTTP://SCAM-URL.IO!!!', status: 'FLAGGED', createdAt: new Date(Date.now() - 172800000).toISOString() }
  ]);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'FLAGGED'>('ALL');
  const [replyReviewId, setReplyReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleModerate = (id: string, nextStatus: 'APPROVED' | 'FLAGGED') => {
    setReviewsList((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r))
    );
    showToast(`Review moderate decision saved: ${nextStatus}.`);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this review?')) return;
    setReviewsList((prev) => prev.filter((r) => r.id !== id));
    showToast('Review permanently deleted.');
  };

  const handleSendReply = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    showToast(`Reply dispatched to review. Review approved automatically.`);
    setReviewsList((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'APPROVED' } : r))
    );
    setReplyReviewId(null);
    setReplyText('');
  };

  // Fetch reviews using query with local state fallback
  const { data: reviews } = useQuery({
    queryKey: ['adminReviewsData', reviewsList],
    queryFn: () => reviewsList
  });

  const filteredReviews = (reviews || []).filter((r) => filter === 'ALL' || r.status === filter);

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
          Customer Review Moderation
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Moderate customer comments, approve pending feedback, filter spam, and reply in-line to buyer feedback.
        </p>
      </div>

      {/* Filter Tabs */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: 'var(--sp-2)'
      }}>
        <div style={{ display: 'flex', gap: 'var(--sp-4)' }}>
          {(['ALL', 'PENDING', 'APPROVED', 'FLAGGED'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              style={{
                padding: 'var(--sp-2) var(--sp-4)',
                fontSize: 'var(--fs-xs)',
                fontWeight: '600',
                color: filter === tab ? 'var(--primary-color)' : 'var(--text-secondary)',
                borderBottom: filter === tab ? '2px solid var(--primary-color)' : 'none',
                cursor: 'pointer',
                backgroundColor: 'transparent',
                border: 0
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews Table */}
      <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        <Table
          columns={[
            {
              header: 'Product & Customer',
              accessor: (row: any) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{row.productName}</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>By: {row.customerName}</span>
                </div>
              ),
              key: 'info'
            },
            {
              header: 'Stars',
              accessor: (row: any) => (
                <div style={{ display: 'flex', gap: '2px', color: '#F59E0B' }}>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      size={12}
                      fill={idx < row.rating ? '#F59E0B' : 'transparent'}
                      stroke="#F59E0B"
                    />
                  ))}
                </div>
              ),
              key: 'rating'
            },
            {
              header: 'Customer Comment',
              accessor: (row: any) => (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)', maxWidth: '350px' }}>
                  <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                    "{row.comment}"
                  </span>
                  
                  {replyReviewId === row.id ? (
                    <form onSubmit={(e) => handleSendReply(e, row.id)} style={{ display: 'flex', gap: 'var(--sp-2)', marginTop: '4px' }}>
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write support reply..."
                        required
                        style={{
                          flex: 1,
                          padding: '6px 10px',
                          fontSize: 'var(--fs-xs)',
                          border: '1px solid var(--border-color)',
                          borderRadius: 'var(--radius-xs)',
                          backgroundColor: 'var(--bg-secondary)',
                          color: 'var(--text-primary)',
                          outline: 'none'
                        }}
                      />
                      <Button size="sm" type="submit">Submit</Button>
                      <Button size="sm" variant="secondary" onClick={() => setReplyReviewId(null)}>Cancel</Button>
                    </form>
                  ) : (
                    <button
                      onClick={() => {
                        setReplyReviewId(row.id);
                        setReplyText('');
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '9px',
                        fontWeight: 'bold',
                        color: 'var(--primary-color)',
                        cursor: 'pointer',
                        background: 'transparent',
                        border: 0,
                        alignSelf: 'start',
                        padding: 0
                      }}
                    >
                      <Reply size={10} /> Send official reply
                    </button>
                  )}
                </div>
              ),
              key: 'comment'
            },
            {
              header: 'Status',
              accessor: (row: any) => (
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '99px',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  backgroundColor: 
                    row.status === 'APPROVED' ? 'var(--status-success-light)' :
                    row.status === 'FLAGGED' ? 'var(--status-error-light)' :
                    'var(--status-warning-light)',
                  color: 
                    row.status === 'APPROVED' ? 'var(--status-success)' :
                    row.status === 'FLAGGED' ? 'var(--status-error)' :
                    'var(--status-warning)'
                }}>
                  {row.status}
                </span>
              ),
              key: 'status'
            },
            {
              header: 'Mod Decisions',
              accessor: (row: any) => (
                <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
                  {row.status !== 'APPROVED' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleModerate(row.id, 'APPROVED')}
                      title="Approve Comment"
                    >
                      <Check size={12} color="var(--status-success)" />
                    </Button>
                  )}

                  {row.status !== 'FLAGGED' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleModerate(row.id, 'FLAGGED')}
                      title="Flag as Spam/Violative"
                    >
                      <ShieldAlert size={12} color="var(--status-warning)" />
                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(row.id)}
                    title="Delete Review"
                  >
                    <X size={12} />
                  </Button>
                </div>
              ),
              key: 'actions'
            }
          ]}
          data={filteredReviews}
          emptyMessage="No customer reviews found matching current filter."
        />
      </div>
    </div>
  );
}
