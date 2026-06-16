'use client';

import React from 'react';
import Link from 'next/link';
import { Package, ClipboardList, ShieldAlert, Users, Tags, FileBarChart2, BellRing, MessageSquare, BadgeInfo, CheckCircle } from 'lucide-react';

export default function VendorFeaturesPage() {
  const features = [
    { title: 'Product Catalog Management', icon: <Package />, desc: 'Configure listing titles, tags, multi-image upload streams, variations, pricing models, and search engine optimization rules.' },
    { title: 'Inventory Replenishment Alerts', icon: <ShieldAlert />, desc: 'Monitor stock counts dynamically, adjust thresholds, and receive automatic notification prompts when stock levels hit target boundaries.' },
    { title: 'Order Fulfillment Center', icon: <ClipboardList />, desc: 'Process customer deliveries, update fulfillment state milestones (paid, shipped, delivered), and upload tracking IDs directly.' },
    { title: 'Customer Registry Logs', icon: <Users />, desc: 'Track buyers lifetime order counts, search contact emails, map geographical summaries, and review direct purchases.' },
    { title: 'Marketing Promotions & Coupons', icon: <Tags />, desc: 'Build discount campaigns, activate custom coupons, and set percentage or fixed discounts based on minimum purchase totals.' },
    { title: 'Telemetry Reporting & Diagnostics', icon: <FileBarChart2 />, desc: 'Export inventory audit logs, review sales valuations, and download settlement reports in multiple formats.' },
    { title: 'Live Dashboard Analytics', icon: <CheckCircle />, desc: 'Analyze conversion indices, average shopping basket ratios, customer repeat scores, and weekly growth timelines.' },
    { title: 'Notification Alerts Dispatcher', icon: <BellRing />, desc: 'Stay updated on payment milestones, inventory warnings, support reviews, and administrative announcements.' },
    { title: 'Admin & Customer Messaging', icon: <MessageSquare />, desc: 'Discuss customized order specifications, verify delivery logistics, and respond to buyer product queries.' },
    { title: 'Support & Help Desk Tickets', icon: <BadgeInfo />, desc: 'Register help tickets directly from your portal, categorize your queries, and track admin resolution actions.' }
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
            <Link href="/vendor/features" style={{ fontSize: '14px', fontWeight: 600, color: '#2563EB', textDecoration: 'none' }}>Features</Link>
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

      {/* Main Content */}
      <main style={{ padding: '80px 24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <span style={{ fontSize: '12px', color: '#2563EB', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Built for Scale</span>
          <h1 style={{ fontSize: '42px', fontWeight: 800, color: '#111827', margin: '8px 0 16px 0', letterSpacing: '-0.03em' }}>Console Features & Tools</h1>
          <p style={{ fontSize: '16px', color: '#4B5563', maxWidth: '600px', margin: '0 auto', lineHeight: 1.6 }}>
            Explore the complete suite of seller operations. Everything you need to automate inventory and drive growth.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px' }}>
          {features.map((feat, idx) => (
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
                {feat.icon}
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: '0 0 12px 0' }}>{feat.title}</h3>
              <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: 1.6, margin: 0 }}>{feat.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA section */}
        <section style={{
          marginTop: '80px',
          padding: '48px',
          backgroundColor: '#F9FAFB',
          borderRadius: '16px',
          border: '1px solid #E5E7EB',
          textAlign: 'center'
        }}>
          <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#111827', margin: '0 0 12px 0' }}>Ready to launch your storefront?</h3>
          <p style={{ color: '#4B5563', fontSize: '14px', margin: '0 0 24px 0' }}>Get verified and upload your first product listings in minutes.</p>
          <Link href="/vendor/onboarding" style={{
            padding: '12px 24px',
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            fontWeight: 600,
            borderRadius: '6px',
            textDecoration: 'none',
            display: 'inline-block'
          }}>
            Get Started Now
          </Link>
        </section>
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
