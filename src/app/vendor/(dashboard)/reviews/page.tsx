'use client';

import React, { useState, useEffect } from 'react';
import { Star, MessageSquare } from 'lucide-react';
import Button from '@/components/ui/Button/Button';

interface ReviewItem {
  id: string;
  customer: string;
  product: string;
  rating: number;
  comment: string;
  reply: string;
  date: string;
}

export default function VendorReviewsModerate() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const loadReviews = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/vendor/reviews');
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews);
      }
    } catch (error) {
      console.error('Failed to load reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleSendReply = async (id: string) => {
    if (!replyText.trim()) return;
    try {
      const res = await fetch(`/api/vendor/reviews/${id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reply: replyText })
      });

      if (res.ok) {
        setReviews(prev => prev.map(r => r.id === id ? { ...r, reply: replyText } : r));
        setReplyText('');
        setActiveReplyId(null);
        alert('Response published onto listing page!');
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to submit response');
      }
    } catch (error) {
      alert('Network error during review reply submission');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', padding: 'var(--sp-4)', fontFamily: 'var(--font-family)' }}>
        <div style={{ height: '32px', width: '240px', backgroundColor: '#E9EBF0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
        <div style={{ height: '200px', backgroundColor: '#E9EBF0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', fontFamily: 'var(--font-family)' }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Moderate Reviews
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Monitor client feedback stars, respond to questions, and flag inappropriate comments.
        </p>
      </div>

      {/* Grid listing */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
        {reviews.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)' }}>
            No reviews received yet for your products.
          </div>
        ) : (
          reviews.map((rev) => (
            <div key={rev.id} style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--sp-5)',
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--sp-3)'
            }}>
              {/* Header info */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
                  <strong style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-primary)' }}>{rev.customer}</strong>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>on {rev.product}</span>
                </div>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{rev.date}</span>
              </div>

              {/* Stars row */}
              <div style={{ display: 'flex', gap: '2px', color: 'var(--status-warning)' }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} fill={i < rev.rating ? 'var(--status-warning)' : 'transparent'} />
                ))}
              </div>

              {/* Comment snippet */}
              <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.5' }}>
                "{rev.comment}"
              </p>

              {/* Response area */}
              {rev.reply ? (
                <div style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderLeft: '3px solid var(--primary-color)',
                  padding: 'var(--sp-3)',
                  borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px'
                }}>
                  <span style={{ fontSize: '9px', fontWeight: 'bold', color: 'var(--primary-color)', textTransform: 'uppercase' }}>Your Store Response</span>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0 }}>{rev.reply}</p>
                </div>
              ) : (
                <div>
                  {activeReplyId === rev.id ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)', marginTop: '4px' }}>
                      <textarea
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-color)',
                          fontSize: 'var(--fs-xs)',
                          backgroundColor: '#FFFFFF',
                          color: 'var(--text-primary)',
                          outline: 'none',
                          fontFamily: 'var(--font-family)',
                          resize: 'vertical'
                        }}
                        rows={2}
                        placeholder="Write response message..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                      />
                      <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
                        <Button size="sm" onClick={() => handleSendReply(rev.id)}>Send Response</Button>
                        <Button size="sm" variant="ghost" onClick={() => setActiveReplyId(null)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => { setActiveReplyId(rev.id); setReplyText(''); }} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <MessageSquare size={12} /> Respond to Review
                    </Button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
