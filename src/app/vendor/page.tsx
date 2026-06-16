'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Zap, BarChart3, Users, DollarSign, ChevronRight, HelpCircle, Mail, Phone, MapPin, CheckCircle } from 'lucide-react';

export default function VendorLandingPage() {
  const [contactForm, setContactForm] = useState({ name: '', email: '', company: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div style={{ backgroundColor: '#FFFFFF', color: '#111827', fontFamily: 'var(--font-family, Inter, sans-serif)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Premium Sub-Header Navigation */}
      <header style={{
        position: 'sticky',
        top: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid #E5E7EB',
        zIndex: 50,
        padding: '0 24px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <Link href="/vendor" style={{ fontSize: '20px', fontWeight: 800, color: 'var(--primary-color, #2563EB)', textDecoration: 'none', letterSpacing: '-0.03em' }}>
            MerchantPortal
          </Link>
          <nav style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <Link href="/vendor/features" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Features</Link>
            <Link href="/vendor/how-it-works" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>How It Works</Link>
            <Link href="/vendor/pricing" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Pricing</Link>
            <Link href="/vendor/resources" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Resources</Link>
            <Link href="/vendor/announcements" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Announcements</Link>
            <Link href="/vendor/help" style={{ fontSize: '14px', fontWeight: 500, color: '#4B5563', textDecoration: 'none' }}>Help Center</Link>
          </nav>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link href="/vendor/login" style={{ fontSize: '14px', fontWeight: 600, color: '#4B5563', textDecoration: 'none', padding: '8px 16px' }}>
            Sign In
          </Link>
          <Link href="/vendor/onboarding" style={{
            fontSize: '14px',
            fontWeight: 600,
            color: '#FFFFFF',
            backgroundColor: 'var(--primary-color, #2563EB)',
            padding: '8px 18px',
            borderRadius: '6px',
            textDecoration: 'none',
            transition: 'background-color 0.2s'
          }}>
            Become a Vendor
          </Link>
        </div>
      </header>

      {/* 1. Hero Section */}
      <section style={{
        padding: '96px 24px',
        textAlign: 'center',
        background: 'radial-gradient(circle at top, #F9FAFB, #FFFFFF)',
        borderBottom: '1px solid #F3F4F6'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <span style={{
            display: 'inline-block',
            padding: '4px 12px',
            borderRadius: '999px',
            backgroundColor: '#EFF6FF',
            color: '#2563EB',
            fontSize: '12px',
            fontWeight: 600,
            marginBottom: '16px'
          }}>Now Accepting Global Merchants</span>
          <h1 style={{
            fontSize: '56px',
            fontWeight: 800,
            lineHeight: 1.1,
            color: '#111827',
            letterSpacing: '-0.04em',
            margin: '0 0 24px 0'
          }}>
            Start Selling Today. <br />
            <span style={{ color: '#2563EB' }}>Reach Thousands of Customers.</span>
          </h1>
          <p style={{
            fontSize: '18px',
            color: '#4B5563',
            lineHeight: 1.6,
            maxWidth: '640px',
            margin: '0 auto 40px auto'
          }}>
            Grow your eCommerce business with our world-class store tools, real-time inventory management, rapid payouts, and premium marketing channels.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link href="/vendor/onboarding" style={{
              padding: '14px 28px',
              fontSize: '16px',
              fontWeight: 600,
              backgroundColor: '#2563EB',
              color: '#FFFFFF',
              borderRadius: '6px',
              textDecoration: 'none',
              boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)'
            }}>
              Become a Vendor
            </Link>
            <a href="#demo" style={{
              padding: '14px 28px',
              fontSize: '16px',
              fontWeight: 600,
              backgroundColor: '#FFFFFF',
              color: '#4B5563',
              borderRadius: '6px',
              textDecoration: 'none',
              border: '1px solid #D1D5DB'
            }}>
              Schedule Demo
            </a>
            <a href="#contact" style={{
              padding: '14px 28px',
              fontSize: '16px',
              fontWeight: 600,
              backgroundColor: '#FFFFFF',
              color: '#2563EB',
              borderRadius: '6px',
              textDecoration: 'none'
            }}>
              Contact Sales
            </a>
          </div>
        </div>
      </section>

      {/* 2. Why Sell With Us */}
      <section style={{ padding: '80px 24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#111827', margin: 0 }}>Why Sell With Us</h2>
          <p style={{ color: '#6B7280', marginTop: '12px' }}>Everything you need to list, market, sell, and fulfill your inventory.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px' }}>
          <div style={cardStyle}>
            <div style={iconBoxStyle}><Users size={20} /></div>
            <h3 style={cardTitleStyle}>Large Customer Base</h3>
            <p style={cardDescStyle}>Get immediate exposure to high-intent buyers looking for your exact product categories.</p>
          </div>
          <div style={cardStyle}>
            <div style={iconBoxStyle}><Zap size={20} /></div>
            <h3 style={cardTitleStyle}>Fast Product Listing</h3>
            <p style={cardDescStyle}>List items in bulk or use our wizard to setup descriptions, pricing rules, and variations in seconds.</p>
          </div>
          <div style={cardStyle}>
            <div style={iconBoxStyle}><BarChart3 size={20} /></div>
            <h3 style={cardTitleStyle}>Real-Time Analytics</h3>
            <p style={cardDescStyle}>Track daily sales performance, visitor conversion curves, and average basket sizes dynamically.</p>
          </div>
          <div style={cardStyle}>
            <div style={iconBoxStyle}><ShieldCheck size={20} /></div>
            <h3 style={cardTitleStyle}>Secure Payments</h3>
            <p style={cardDescStyle}>Receive rapid payouts and automatic tax tracking with industry-leading encryption.</p>
          </div>
        </div>
      </section>

      {/* 3. Interactive Seller Journey */}
      <section style={{ padding: '80px 24px', backgroundColor: '#F9FAFB', borderTop: '1px solid #F3F4F6', borderBottom: '1px solid #F3F4F6' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '56px' }}>
            <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#111827', margin: 0 }}>How It Works</h2>
            <p style={{ color: '#6B7280', marginTop: '12px' }}>Get live and begin shipping orders in 4 easy steps.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', position: 'relative' }}>
            {[
              { step: '01', title: 'Register Account', desc: 'Create your merchant profile and submit business details.' },
              { step: '02', title: 'Verify & Setup Store', desc: 'Configure shipping rules, payout methods, and store branding.' },
              { step: '03', title: 'List Products', desc: 'Upload your items, configure pricing, stock levels, and SEO metadata.' },
              { step: '04', title: 'Receive & Fulfill', desc: 'Dispatch customer orders, print labels, and earn payouts.' }
            ].map((item, idx) => (
              <div key={idx} style={{ backgroundColor: '#FFFFFF', padding: '24px', borderRadius: '12px', border: '1px solid #E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <span style={{ fontSize: '24px', fontWeight: 800, color: '#3B82F6' }}>{item.step}</span>
                <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', margin: '12px 0 8px 0' }}>{item.title}</h4>
                <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.5, margin: 0 }}>{item.desc}</p>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <Link href="/vendor/how-it-works" style={{ color: '#2563EB', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}>
              View Interactive Seller Journey <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Success Stories & Metrics */}
      <section style={{ padding: '80px 24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center' }}>
          <div>
            <span style={{ color: '#2563EB', fontSize: '14px', fontWeight: 600 }}>Success Stories</span>
            <h2 style={{ fontSize: '36px', fontWeight: 800, color: '#111827', marginTop: '8px' }}>
              "Partnering here doubled our shipping operations in 6 months."
            </h2>
            <p style={{ color: '#4B5563', lineHeight: 1.7, marginTop: '20px' }}>
              "The vendor console's auto-replenishment notifications and coupon creation tools made it seamless to sync stock alerts and run seasonal discount campaigns. We saw an immediate conversion bump."
            </p>
            <div style={{ marginTop: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#2563EB' }}>
                JD
              </div>
              <div>
                <strong style={{ color: '#111827' }}>Jane Dyson</strong>
                <p style={{ margin: 0, fontSize: '13px', color: '#6B7280' }}>CEO, Cyberdyne Components</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <div style={{ backgroundColor: '#F9FAFB', padding: '32px', borderRadius: '12px', textAlign: 'center' }}>
              <h3 style={{ fontSize: '48px', fontWeight: 800, color: '#2563EB', margin: 0 }}>$14M+</h3>
              <p style={{ color: '#4B5563', fontSize: '14px', fontWeight: 600, margin: '8px 0 0 0' }}>Processed Transactions</p>
            </div>
            <div style={{ backgroundColor: '#F9FAFB', padding: '32px', borderRadius: '12px', textAlign: 'center' }}>
              <h3 style={{ fontSize: '48px', fontWeight: 800, color: '#2563EB', margin: 0 }}>400k</h3>
              <p style={{ color: '#4B5563', fontSize: '14px', fontWeight: 600, margin: '8px 0 0 0' }}>Active Global Shoppers</p>
            </div>
            <div style={{ backgroundColor: '#F9FAFB', padding: '32px', borderRadius: '12px', textAlign: 'center' }}>
              <h3 style={{ fontSize: '48px', fontWeight: 800, color: '#2563EB', margin: 0 }}>99.9%</h3>
              <p style={{ color: '#4B5563', fontSize: '14px', fontWeight: 600, margin: '8px 0 0 0' }}>Gateway Uptime</p>
            </div>
            <div style={{ backgroundColor: '#F9FAFB', padding: '32px', borderRadius: '12px', textAlign: 'center' }}>
              <h3 style={{ fontSize: '48px', fontWeight: 800, color: '#2563EB', margin: 0 }}>24/7</h3>
              <p style={{ color: '#4B5563', fontSize: '14px', fontWeight: 600, margin: '8px 0 0 0' }}>Dedicated Partner Support</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQs Widget */}
      <section style={{ padding: '80px 24px', backgroundColor: '#F9FAFB', borderTop: '1px solid #F3F4F6' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#111827', margin: 0 }}>Frequently Asked Questions</h2>
            <p style={{ color: '#6B7280', marginTop: '12px' }}>Find quick answers about commission structures, shipping, and store setups.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { q: 'How does the payout settlement process work?', a: 'Payout settlements are processed every Tuesday directly to your registered bank account for all orders marked as Delivered in the previous settlement cycle.' },
              { q: 'What commissions and fees apply to sales?', a: 'We offer a straightforward, percentage-based referral fee (typically 8% to 12% depending on the product catalog category) with zero monthly maintenance charges on our Lite tier.' },
              { q: 'Can I link third-party logistics tracking?', a: 'Yes! The shipping rules configurator supports major integration APIs like FedEx, DHL, and USPS to automatically broadcast live delivery trackers.' }
            ].map((faq, idx) => (
              <div key={idx} style={{ backgroundColor: '#FFFFFF', padding: '24px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <HelpCircle size={16} style={{ color: '#2563EB' }} /> {faq.q}
                </h4>
                <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: 1.5, margin: 0 }}>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Contact Section */}
      <section id="contact" style={{ padding: '80px 24px', maxWidth: '900px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#111827', margin: 0 }}>Contact Our Partnership Team</h2>
          <p style={{ color: '#6B7280', marginTop: '12px' }}>Have custom volume requirements? Send us a message and a representative will follow up.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '48px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ color: '#2563EB' }}><Mail size={20} /></div>
              <div>
                <span style={{ fontSize: '12px', color: '#6B7280', display: 'block' }}>Email Support</span>
                <strong style={{ fontSize: '14px' }}>partnerships@marketplace.com</strong>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ color: '#2563EB' }}><Phone size={20} /></div>
              <div>
                <span style={{ fontSize: '12px', color: '#6B7280', display: 'block' }}>Direct Helpline</span>
                <strong style={{ fontSize: '14px' }}>+1 (800) 555-SELL</strong>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ color: '#2563EB' }}><MapPin size={20} /></div>
              <div>
                <span style={{ fontSize: '12px', color: '#6B7280', display: 'block' }}>Corporate Office</span>
                <strong style={{ fontSize: '14px' }}>One Commerce Way, Suite 400</strong>
              </div>
            </div>
          </div>

          <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {submitted ? (
              <div style={{ backgroundColor: '#F0FDF4', color: '#166534', padding: '24px', borderRadius: '8px', border: '1px solid #BBF7D0', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <CheckCircle size={20} />
                <div>
                  <h4 style={{ margin: 0, fontWeight: 700 }}>Inquiry Received</h4>
                  <p style={{ margin: '4px 0 0 0', fontSize: '13px' }}>Thank you. Our partnership team will contact you shortly.</p>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <input
                    type="text"
                    placeholder="Your Full Name"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    style={inputStyle}
                  />
                  <input
                    type="email"
                    placeholder="Corporate Email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    style={inputStyle}
                  />
                </div>
                <input
                  type="text"
                  placeholder="Company Name"
                  required
                  value={contactForm.company}
                  onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                  style={inputStyle}
                />
                <textarea
                  placeholder="How can we help grow your business?"
                  rows={4}
                  required
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  style={inputStyle}
                />
                <button type="submit" style={{
                  padding: '12px 24px',
                  backgroundColor: '#2563EB',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}>
                  Submit Partner Inquiry
                </button>
              </>
            )}
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        backgroundColor: '#111827',
        color: '#9CA3AF',
        padding: '64px 24px 32px 24px',
        borderTop: '1px solid #1F2937',
        marginTop: 'auto'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '40px', marginBottom: '48px' }}>
          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '18px', fontWeight: 800, margin: '0 0 16px 0' }}>MerchantPortal</h4>
            <p style={{ maxWidth: '280px', fontSize: '13px', lineHeight: 1.6 }}>
              World-class merchant tools, fast logistics integrations, and real-time dashboard analytics.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '64px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <strong style={{ color: '#FFFFFF', fontSize: '14px' }}>Products</strong>
              <Link href="/vendor/features" style={{ color: '#9CA3AF', fontSize: '13px', textDecoration: 'none' }}>Features</Link>
              <Link href="/vendor/pricing" style={{ color: '#9CA3AF', fontSize: '13px', textDecoration: 'none' }}>Pricing & Fees</Link>
              <Link href="/vendor/how-it-works" style={{ color: '#9CA3AF', fontSize: '13px', textDecoration: 'none' }}>How It Works</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <strong style={{ color: '#FFFFFF', fontSize: '14px' }}>Support</strong>
              <Link href="/vendor/help" style={{ color: '#9CA3AF', fontSize: '13px', textDecoration: 'none' }}>Help Articles</Link>
              <Link href="/vendor/support" style={{ color: '#9CA3AF', fontSize: '13px', textDecoration: 'none' }}>Submit Ticket</Link>
              <Link href="/vendor/announcements" style={{ color: '#9CA3AF', fontSize: '13px', textDecoration: 'none' }}>Announcements</Link>
            </div>
          </div>
        </div>
        <div style={{ borderTop: '1px solid #1F2937', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
          <span>© 2026 MerchantPortal Inc. All rights reserved.</span>
          <div style={{ display: 'flex', gap: '24px' }}>
            <a href="#" style={{ color: '#9CA3AF', textDecoration: 'none' }}>Privacy Policy</a>
            <a href="#" style={{ color: '#9CA3AF', textDecoration: 'none' }}>Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Styling Constants
const cardStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E5E7EB',
  borderRadius: '12px',
  padding: '32px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  transition: 'transform 0.2s, box-shadow 0.2s'
};

const iconBoxStyle: React.CSSProperties = {
  width: '40px',
  height: '40px',
  borderRadius: '8px',
  backgroundColor: '#EFF6FF',
  color: '#2563EB',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: '20px'
};

const cardTitleStyle: React.CSSProperties = {
  fontSize: '18px',
  fontWeight: 700,
  color: '#111827',
  margin: '0 0 10px 0'
};

const cardDescStyle: React.CSSProperties = {
  fontSize: '14px',
  color: '#4B5563',
  lineHeight: 1.6,
  margin: 0
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 16px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  fontSize: '14px',
  outline: 'none',
  fontFamily: 'inherit'
};
