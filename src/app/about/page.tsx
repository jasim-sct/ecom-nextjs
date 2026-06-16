'use client';

import React from 'react';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';
import { Award, Compass, ShieldAlert } from 'lucide-react';

export default function AboutPage() {
  return (
    <div style={containerStyle}>
      <Header />
      <main style={mainContent}>
        <div style={badgeStyle}>OUR MISSION</div>
        <h1 style={titleStyle}>Engineering Premium Commerce</h1>
        <p style={leadText}>
          HyperCommerce builds next-generation shopping interfaces, custom telemetry tools, and high-performance equipment to support modern technical workspaces.
        </p>

        <div style={gridStyle}>
          <div style={cardStyle}>
            <Compass size={28} style={{ color: 'var(--primary-color)' }} />
            <h4 style={cardTitle}>High-End Materials</h4>
            <p style={cardDesc}>Every product catalog entry is validated for durability, thermal insulation, and strict hardware requirements.</p>
          </div>
          <div style={cardStyle}>
            <Award size={28} style={{ color: 'var(--primary-color)' }} />
            <h4 style={cardTitle}>Apple-Level Standards</h4>
            <p style={cardDesc}>A beautiful design system built using CSS tokens, smooth animations, and high-fidelity product previews.</p>
          </div>
          <div style={cardStyle}>
            <ShieldAlert size={28} style={{ color: 'var(--primary-color)' }} />
            <h4 style={cardTitle}>Cryptographic Ledgers</h4>
            <p style={cardDesc}>Order numbers, checkout values, and settings changes are recorded directly inside local memory blocks.</p>
          </div>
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
  maxWidth: '1000px',
  margin: '0 auto',
  padding: 'var(--sp-12) var(--sp-6)',
  width: '100%',
  textAlign: 'center',
};

const badgeStyle: React.CSSProperties = {
  fontSize: '10px',
  fontWeight: 'bold',
  color: 'var(--primary-color)',
  backgroundColor: 'rgba(99, 103, 255, 0.08)',
  padding: '4px 10px',
  borderRadius: '100px',
  display: 'inline-block',
  marginBottom: 'var(--sp-4)',
};

const titleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-3xl)',
  fontWeight: 800,
  color: 'var(--text-primary)',
  marginBottom: 'var(--sp-4)',
  letterSpacing: '-0.03em',
};

const leadText: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
  lineHeight: '1.6',
  maxWidth: '680px',
  margin: '0 auto var(--sp-12) auto',
};

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 'var(--sp-6)',
  textAlign: 'left',
};

const cardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-secondary)',
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  padding: 'var(--sp-6)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-2)',
};

const cardTitle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
};

const cardDesc: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)',
  lineHeight: '1.5',
};

