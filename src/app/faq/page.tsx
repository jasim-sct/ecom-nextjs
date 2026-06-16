'use client';

import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';

interface FAQItem {
  q: string;
  a: string;
}

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FAQItem[] = [
    {
      q: 'What makes HyperCommerce gear unique?',
      a: 'HyperCommerce gear is developed inside materials labs using high-end components, high-density space aerogel insulation, and strict ergonomic specifications.',
    },
    {
      q: 'How fast is priority delivery dispatched?',
      a: 'Priority Space Charter dispatches orders within 24 hours of settlement, featuring automated telemetry and encrypted shipping invoices.',
    },
    {
      q: 'Do you offer custom enterprise pricing?',
      a: 'Yes. Enterprise procurement departments can contact support directly for cryptographic quantity discounts or wholesale pricing options.',
    },
  ];

  return (
    <div style={containerStyle}>
      <Header />
      <main style={mainContent}>
        <h1 style={titleStyle}>Frequently Asked Questions</h1>
        <p style={subStyle}>Find answers to system shipping policies, custom corporate materials, and invoice queries.</p>

        <div style={faqList}>
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx} style={faqCard}>
                <button 
                  onClick={() => setOpenIndex(isOpen ? null : idx)} 
                  style={faqHeader}
                >
                  <span style={faqQuestion}><HelpCircle size={16} style={{ color: 'var(--primary-color)' }} /> {faq.q}</span>
                  {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {isOpen && (
                  <div style={faqBody}>
                    <p>{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}

const containerStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
};

const mainContent: React.CSSProperties = {
  flexGrow: 1,
  maxWidth: '800px',
  margin: '0 auto',
  padding: 'var(--sp-12) var(--sp-6)',
  width: '100%',
};

const titleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-2xl)',
  fontWeight: 800,
  color: 'var(--text-primary)',
  marginBottom: 'var(--sp-2)',
  letterSpacing: '-0.025em',
  textAlign: 'center',
};

const subStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
  textAlign: 'center',
  marginBottom: 'var(--sp-12)',
};

const faqList: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-4)',
};

const faqCard: React.CSSProperties = {
  backgroundColor: 'var(--bg-secondary)',
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  overflow: 'hidden',
};

const faqHeader: React.CSSProperties = {
  width: '100%',
  padding: 'var(--sp-4) var(--sp-6)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  textAlign: 'left',
};

const faqQuestion: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-2)',
};

const faqBody: React.CSSProperties = {
  padding: '0 var(--sp-6) var(--sp-4) var(--sp-6)',
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)',
  lineHeight: '1.6',
};
