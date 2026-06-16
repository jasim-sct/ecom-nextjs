'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, Camera, Search, HelpCircle, Ship, Star, Award } from 'lucide-react';

export default function VendorResourcesPage() {
  const guides = [
    {
      title: 'eCommerce Selling & Cataloging',
      icon: <BookOpen />,
      category: 'Selling Guides',
      desc: 'Master writing converting product descriptions, title SEO optimization, and inventory categorization structures.'
    },
    {
      title: 'Product Asset Photography',
      icon: <Camera />,
      category: 'Media Guides',
      desc: 'Understand lightning, background requirements, and sizing configurations to capture assets that drive clicks.'
    },
    {
      title: 'Search Engine Optimization (SEO)',
      icon: <Search />,
      category: 'SEO Guides',
      desc: 'Learn keyword insertion rules to rank your product listings high in marketplace search indices.'
    },
    {
      title: 'Fulfillment & Logistics Guide',
      icon: <Ship />,
      category: 'Shipping Guides',
      desc: 'Tips for packaging delicate inventory, printing parcel labels, and syncing third-party tracking portals.'
    },
    {
      title: 'Seasonal Marketing Campaigns',
      icon: <Star />,
      category: 'Marketing Guides',
      desc: 'Learn how to schedule discount rules, issue holiday coupon codes, and bundle inventories to maximize margins.'
    },
    {
      title: 'Store Operation Best Practices',
      icon: <Award />,
      category: 'Best Practices',
      desc: 'Understand service-level agreements (SLAs), return resolutions, and reviews answering etiquette.'
    }
  ];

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
            <Link href="/vendor/resources" style={{ fontSize: '14px', fontWeight: 600, color: '#2563EB', textDecoration: 'none' }}>Resources</Link>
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

      {/* Main Content */}
      <main style={{ padding: '80px 24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <span style={{ fontSize: '12px', color: '#2563EB', fontWeight: 600 }}>Merchant Resources</span>
          <h1 style={{ fontSize: '42px', fontWeight: 800, color: '#111827', margin: '8px 0 16px 0', letterSpacing: '-0.03em' }}>Seller Guides & Resource Hub</h1>
          <p style={{ fontSize: '16px', color: '#4B5563', maxWidth: '600px', margin: '0 auto', lineHeight: 1.6 }}>
            Access our free developer guides, photography tips, and operations playbooks.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px' }}>
          {guides.map((g, idx) => (
            <div key={idx} style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '12px',
              padding: '32px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                backgroundColor: '#EFF6FF',
                color: '#2563EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px'
              }}>
                {g.icon}
              </div>
              <span style={{ fontSize: '11px', color: '#2563EB', fontWeight: 700, textTransform: 'uppercase' }}>{g.category}</span>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: '8px 0 12px 0' }}>{g.title}</h3>
              <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: 1.6, margin: 0 }}>{g.desc}</p>
            </div>
          ))}
        </div>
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
