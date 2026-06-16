'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Megaphone, Pin, Calendar, AlertTriangle, ShieldCheck, Info } from 'lucide-react';

interface AnnouncementItem {
  _id: string;
  title: string;
  content: string;
  type: 'INFO' | 'WARNING' | 'MAINTENANCE' | 'PROMOTION' | 'POLICY';
  pinned: boolean;
  createdAt: string;
}

export default function VendorAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnnouncements() {
      try {
        setLoading(true);
        const res = await fetch('/api/vendor/public/announcements');
        if (res.ok) {
          const data = await res.json();
          setAnnouncements(data.announcements);
        }
      } catch (error) {
        console.error('Failed to load announcements:', error);
      } finally {
        setLoading(false);
      }
    }
    loadAnnouncements();
  }, []);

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
            <Link href="/vendor/announcements" style={{ fontSize: '14px', fontWeight: 600, color: '#2563EB', textDecoration: 'none' }}>Announcements</Link>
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

      {/* Main Content */}
      <main style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <span style={{ fontSize: '12px', color: '#2563EB', fontWeight: 600 }}>Bulletin Board</span>
          <h1 style={{ fontSize: '42px', fontWeight: 800, color: '#111827', margin: '8px 0 16px 0', letterSpacing: '-0.03em' }}>Merchant Announcements</h1>
          <p style={{ fontSize: '16px', color: '#4B5563' }}>Stay up to date on platform optimizations, schedule updates, and policy revisions.</p>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', color: '#6B7280' }}>Loading notices...</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {announcements.map((ann) => (
              <div key={ann._id} style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '12px',
                padding: '32px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                position: 'relative'
              }}>
                {ann.pinned && (
                  <span style={{
                    position: 'absolute',
                    top: '16px',
                    right: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '11px',
                    color: '#2563EB',
                    fontWeight: 700
                  }}>
                    <Pin size={12} /> PINNED NOTICE
                  </span>
                )}

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '16px' }}>
                  <span style={{
                    padding: '4px 10px',
                    borderRadius: '999px',
                    fontSize: '11px',
                    fontWeight: 700,
                    backgroundColor: ann.type === 'WARNING' ? '#FEF3C7' : ann.type === 'MAINTENANCE' ? '#F3F4F6' : '#EFF6FF',
                    color: ann.type === 'WARNING' ? '#D97706' : ann.type === 'MAINTENANCE' ? '#4B5563' : '#2563EB',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    {ann.type === 'WARNING' ? <AlertTriangle size={10} /> : ann.type === 'POLICY' ? <ShieldCheck size={10} /> : <Info size={10} />}
                    {ann.type}
                  </span>
                  <span style={{ fontSize: '12px', color: '#9CA3AF', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={12} /> {new Date(ann.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#111827', margin: '0 0 12px 0' }}>{ann.title}</h3>
                <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: 1.7, margin: 0 }}>{ann.content}</p>
              </div>
            ))}
          </div>
        )}
      </main>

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
