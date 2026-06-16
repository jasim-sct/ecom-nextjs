'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export default function VendorHelpCenterPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const faqs: FAQItem[] = [
    {
      id: 'faq_1',
      category: 'Getting Started',
      question: 'How do I create a seller account?',
      answer: 'Navigate to the onboarding wizard at /vendor/onboarding, register with your corporate email, and input business parameters to apply.'
    },
    {
      id: 'faq_2',
      category: 'Store Setup',
      question: 'How do I customize my store profile metadata?',
      answer: 'Go to Settings -> Store Profile in your vendor dashboard. You can upload custom logos, set banners, and update customer support email records.'
    },
    {
      id: 'faq_3',
      category: 'Product Management',
      question: 'Are there limitations on list counts?',
      answer: 'Our free Lite tier supports up to 100 active product listings. Upgrading to the Pro or Scale tiers grants unlimited item uploads.'
    },
    {
      id: 'faq_4',
      category: 'Payments',
      question: 'When do I receive store payouts?',
      answer: 'All cleared payouts accumulate and transfer automatically every Tuesday to your registered bank account for orders completed during the prior cycle.'
    },
    {
      id: 'faq_5',
      category: 'Shipping',
      question: 'Which shipping carriers are supported?',
      answer: 'We integrate with major shipping logistics providers including FedEx, UPS, DHL, and USPS to sync live tracking metrics.'
    },
    {
      id: 'faq_6',
      category: 'Security',
      question: 'How do I protect my vendor console account?',
      answer: 'We support Multi-Factor Authentication (MFA) and granular Role-Based Access Control (RBAC) settings inside the Settings module.'
    }
  ];

  const filteredFaqs = faqs.filter(
    (item) =>
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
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
            <Link href="/vendor/help" style={{ fontSize: '14px', fontWeight: 600, color: '#2563EB', textDecoration: 'none' }}>Help Center</Link>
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
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h1 style={{ fontSize: '42px', fontWeight: 800, color: '#111827', margin: '0 0 16px 0', letterSpacing: '-0.03em' }}>Vendor Help Center</h1>
          <p style={{ fontSize: '16px', color: '#4B5563', lineHeight: 1.6 }}>
            Search popular merchant guides or explore help categories below.
          </p>

          {/* Search bar */}
          <div style={{ position: 'relative', maxWidth: '560px', margin: '32px auto 0 auto' }}>
            <input
              type="text"
              placeholder="Search by keyword, question, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '14px 16px 14px 44px',
                border: '1px solid #D1D5DB',
                borderRadius: '8px',
                fontSize: '15px',
                outline: 'none',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
              }}
            />
            <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
          </div>
        </div>

        {/* FAQ list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, borderBottom: '1px solid #E5E7EB', paddingBottom: '12px' }}>
            {searchQuery ? `Search Results (${filteredFaqs.length})` : 'Popular Questions'}
          </h3>

          {filteredFaqs.length === 0 ? (
            <p style={{ color: '#6B7280', textAlign: 'center', padding: '32px 0' }}>No help guides found matching that search term.</p>
          ) : (
            filteredFaqs.map((faq) => {
              const isOpen = expandedId === faq.id;
              return (
                <div key={faq.id} style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  overflow: 'hidden'
                }}>
                  <button
                    onClick={() => toggleExpand(faq.id)}
                    style={{
                      width: '100%',
                      padding: '20px 24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      border: 'none',
                      backgroundColor: 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <span style={{ fontSize: '15px', fontWeight: 700, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '11px', color: '#2563EB', backgroundColor: '#EFF6FF', padding: '2px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>{faq.category}</span>
                      {faq.question}
                    </span>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>

                  {isOpen && (
                    <div style={{ padding: '0 24px 20px 24px', fontSize: '14px', color: '#4B5563', lineHeight: 1.6, borderTop: '1px solid #F3F4F6', paddingTop: '16px' }}>
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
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
