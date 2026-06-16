'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Landmark, Check, Calculator, HelpCircle } from 'lucide-react';

export default function VendorPricingPage() {
  const [salesVolume, setSalesVolume] = useState('10000');
  const [categoryRate, setCategoryRate] = useState('0.08'); // 8% Electronics
  const [tierFee, setTierFee] = useState('0'); // Lite tier

  const volumeVal = Number(salesVolume) || 0;
  const rateVal = Number(categoryRate) || 0.08;
  const fixedTierFee = Number(tierFee) || 0;

  const commissionDeduction = volumeVal * rateVal;
  const netEarnings = Math.max(0, volumeVal - commissionDeduction - fixedTierFee);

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
            <Link href="/vendor/pricing" style={{ fontSize: '14px', fontWeight: 600, color: '#2563EB', textDecoration: 'none' }}>Pricing</Link>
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
          <span style={{ fontSize: '12px', color: '#2563EB', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Transparent Pricing</span>
          <h1 style={{ fontSize: '42px', fontWeight: 800, color: '#111827', margin: '8px 0 16px 0', letterSpacing: '-0.03em' }}>Simple, Performance-Based Fees</h1>
          <p style={{ fontSize: '16px', color: '#4B5563', maxWidth: '600px', margin: '0 auto', lineHeight: 1.6 }}>
            No setup hidden costs. Pay only when you make a sale. Access all core dashboard features free.
          </p>
        </div>

        {/* Pricing Tiers Table */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px', marginBottom: '80px' }}>
          
          {/* Lite Plan */}
          <div style={tierCardStyle}>
            <div>
              <span style={{ fontSize: '12px', color: '#6B7280', fontWeight: 600, textTransform: 'uppercase' }}>Lite Plan</span>
              <h3 style={{ fontSize: '32px', fontWeight: 800, margin: '12px 0' }}>$0 <span style={{ fontSize: '14px', color: '#6B7280', fontWeight: 'normal' }}>/ mo</span></h3>
              <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: 1.5 }}>Perfect for startups and individual creators listing their first products.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: '24px 0' }}>
              <div style={featureLineStyle}><Check size={14} style={{ color: '#2563EB' }} /> Standard Referral Fees</div>
              <div style={featureLineStyle}><Check size={14} style={{ color: '#2563EB' }} /> 100 Active Product Listings</div>
              <div style={featureLineStyle}><Check size={14} style={{ color: '#2563EB' }} /> Email Support Helpline</div>
              <div style={featureLineStyle}><Check size={14} style={{ color: '#2563EB' }} /> Weekly Payout Settlement</div>
            </div>
            <Link href="/vendor/onboarding" style={btnPrimaryStyle}>Start Onboarding</Link>
          </div>

          {/* Pro Merchant */}
          <div style={{ ...tierCardStyle, border: '2px solid #2563EB', position: 'relative' }}>
            <span style={{
              position: 'absolute',
              top: '-12px',
              right: '24px',
              backgroundColor: '#2563EB',
              color: '#FFFFFF',
              fontSize: '11px',
              fontWeight: 700,
              padding: '2px 10px',
              borderRadius: '999px'
            }}>MOST POPULAR</span>
            <div>
              <span style={{ fontSize: '12px', color: '#2563EB', fontWeight: 700, textTransform: 'uppercase' }}>Pro Plan</span>
              <h3 style={{ fontSize: '32px', fontWeight: 800, margin: '12px 0' }}>$49 <span style={{ fontSize: '14px', color: '#6B7280', fontWeight: 'normal' }}>/ mo</span></h3>
              <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: 1.5 }}>Best for established operations seeking premium support & resources.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: '24px 0' }}>
              <div style={featureLineStyle}><Check size={14} style={{ color: '#2563EB' }} /> Reduced Referral Fees (-1%)</div>
              <div style={featureLineStyle}><Check size={14} style={{ color: '#2563EB' }} /> Unlimited Product Listings</div>
              <div style={featureLineStyle}><Check size={14} style={{ color: '#2563EB' }} /> Priority Support Ticketing</div>
              <div style={featureLineStyle}><Check size={14} style={{ color: '#2563EB' }} /> Custom Discount Campaigns</div>
            </div>
            <Link href="/vendor/onboarding" style={{ ...btnPrimaryStyle, backgroundColor: '#2563EB', color: '#FFFFFF' }}>Start Onboarding</Link>
          </div>

          {/* Enterprise */}
          <div style={tierCardStyle}>
            <div>
              <span style={{ fontSize: '12px', color: '#6B7280', fontWeight: 600, textTransform: 'uppercase' }}>Scale Plan</span>
              <h3 style={{ fontSize: '32px', fontWeight: 800, margin: '12px 0' }}>$199 <span style={{ fontSize: '14px', color: '#6B7280', fontWeight: 'normal' }}>/ mo</span></h3>
              <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: 1.5 }}>Tailored for brand distributors requiring custom API configurations.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: '24px 0' }}>
              <div style={featureLineStyle}><Check size={14} style={{ color: '#2563EB' }} /> Negotiated Category Referral Fees</div>
              <div style={featureLineStyle}><Check size={14} style={{ color: '#2563EB' }} /> Dedicated Account Manager</div>
              <div style={featureLineStyle}><Check size={14} style={{ color: '#2563EB' }} /> Custom Shipping API Links</div>
              <div style={featureLineStyle}><Check size={14} style={{ color: '#2563EB' }} /> Instant Payout Settlements</div>
            </div>
            <Link href="/vendor/onboarding" style={btnPrimaryStyle}>Contact Enterprise Sales</Link>
          </div>

        </div>

        {/* Dynamic Calculator Widget */}
        <section style={{
          backgroundColor: '#F9FAFB',
          border: '1px solid #E5E7EB',
          borderRadius: '16px',
          padding: '48px',
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
          maxWidth: '800px',
          margin: '0 auto'
        }}>
          <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#111827', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calculator style={{ color: '#2563EB' }} /> Interactive Revenue Calculator
          </h3>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: '0 0 24px 0' }}>
            Adjust your monthly sales volume and category parameters to estimate net payouts.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Estimated Monthly Sales Volume ($)</label>
                <input
                  type="number"
                  value={salesVolume}
                  onChange={(e) => setSalesVolume(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Product Category Referral Rate</label>
                <select value={categoryRate} onChange={(e) => setCategoryRate(e.target.value)} style={selectStyle}>
                  <option value="0.08">Electronics (8%)</option>
                  <option value="0.10">Apparel & Shoes (10%)</option>
                  <option value="0.12">Home & Garden (12%)</option>
                  <option value="0.15">Software Services (15%)</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Portal Subscription Plan</label>
                <select value={tierFee} onChange={(e) => setTierFee(e.target.value)} style={selectStyle}>
                  <option value="0">Lite ($0/mo)</option>
                  <option value="49">Pro ($49/mo)</option>
                  <option value="199">Scale ($199/mo)</option>
                </select>
              </div>
            </div>

            {/* Math Output Panel */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '12px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '12px'
            }}>
              <div>
                <span style={{ fontSize: '11px', color: '#6B7280', textTransform: 'uppercase' }}>Gross Sales Volume</span>
                <h4 style={{ fontSize: '20px', fontWeight: 700, margin: 0 }}>${volumeVal.toLocaleString()}</h4>
              </div>
              <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: '8px' }}>
                <span style={{ fontSize: '11px', color: '#6B7280', textTransform: 'uppercase' }}>Estimated Referral Fee Deductions</span>
                <h4 style={{ fontSize: '15px', fontWeight: 600, color: '#DC2626', margin: 0 }}>-${commissionDeduction.toLocaleString()}</h4>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#6B7280', textTransform: 'uppercase' }}>Monthly Subscription Fee</span>
                <h4 style={{ fontSize: '15px', fontWeight: 600, color: '#DC2626', margin: 0 }}>-${fixedTierFee.toLocaleString()}</h4>
              </div>
              <div style={{ borderTop: '2px solid #2563EB', paddingTop: '12px', marginTop: '8px' }}>
                <span style={{ fontSize: '11px', color: '#2563EB', fontWeight: 700, textTransform: 'uppercase' }}>Net Monthly Merchant Payout</span>
                <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#16A34A', margin: 0 }}>${netEarnings.toLocaleString()}</h3>
              </div>
            </div>
          </div>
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

// Styling Constants
const tierCardStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E5E7EB',
  borderRadius: '16px',
  padding: '40px',
  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  height: '100%'
};

const featureLineStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  fontSize: '13px',
  color: '#4B5563'
};

const btnPrimaryStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  textAlign: 'center',
  padding: '12px',
  fontWeight: 600,
  fontSize: '14px',
  backgroundColor: '#F3F4F6',
  color: '#4B5563',
  borderRadius: '6px',
  textDecoration: 'none',
  marginTop: '16px'
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 700,
  color: '#4B5563',
  marginBottom: '6px'
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  fontSize: '14px',
  outline: 'none',
  backgroundColor: '#FFFFFF',
  color: '#111827'
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  fontSize: '14px',
  outline: 'none',
  backgroundColor: '#FFFFFF',
  color: '#111827'
};
