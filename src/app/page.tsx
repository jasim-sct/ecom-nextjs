'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight, Star, ShoppingBag, ShieldCheck, Zap, Truck, RotateCcw } from 'lucide-react';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';
import Button from '@/components/ui/Button/Button';
import { useAppStore, MockProduct } from '@/store/appStore';

export default function HomePage() {
  const products = useAppStore((state) => state.products);
  const addToCart = useAppStore((state) => state.addToCart);

  // Split products realistically
  const trendingProducts = products.slice(0, 3);
  const newArrivals = products.slice(2, 5);
  const bestSellers = products.slice(1, 4);
  const flashDeals = products.filter(p => p.compareAtPrice);

  return (
    <div style={pageWrapper}>
      <Header />

      {/* DYNAMIC HERO BANNER */}
      <section style={heroSection}>
        <div style={heroContainer}>
          <div style={heroContent}>
            <div style={promoBadge}>
              <Sparkles size={12} style={{ color: '#6367FF' }} />
              <span>COLLECTION 2026 IS ACTIVE</span>
            </div>
            <h1 style={heroTitle}>
              Futuristic Gears <br />
              <span style={heroTitleGradient}>For Enterprise Teams</span>
            </h1>
            <p style={heroSub}>
              A meticulously engineered marketplace experience. High-end materials, custom electronics, and sleek aesthetic standards.
            </p>
            <div style={heroActions}>
              <Link href="/products">
                <Button size="lg">Explore Collection <ArrowRight size={16} style={{ marginLeft: 'var(--sp-2)' }} /></Button>
              </Link>
              <Link href="/about">
                <Button variant="secondary" size="lg">Read Philosophy</Button>
              </Link>
            </div>
          </div>
          {/* Animated/Visual Hero graphics */}
          <div style={heroGraphic}>
            <div style={graphicCircleLarge} />
            <div style={graphicCircleSmall} />
            <div style={graphicCard}>
              <div style={graphicCardHeader}>
                <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--primary-color)' }}>NOVA CORE</span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>v2.4</span>
              </div>
              <div style={{ fontSize: 'var(--fs-md)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginTop: 'var(--sp-2)' }}>
                Aerogel Vest Pro
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--sp-4)' }}>
                <span style={{ fontWeight: 'bold' }}>$350.00</span>
                <span style={badgeStatus}>IN STOCK</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED CATEGORIES */}
      <section style={sectionStyle}>
        <h2 style={sectionTitle}>Shop by Category</h2>
        <p style={sectionSub}>Engineered products curated for tech-first workflows.</p>
        <div style={categoryGrid}>
          {['Electronics', 'Apparel', 'Accessories'].map((cat, idx) => (
            <Link key={cat} href={`/products?category=${cat}`} style={categoryCard}>
              <span style={catIcon}>{idx === 0 ? '💻' : idx === 1 ? '🧥' : '🎒'}</span>
              <span style={catName}>{cat}</span>
              <span style={catCount}>Explore <ArrowRight size={12} /></span>
            </Link>
          ))}
        </div>
      </section>

      {/* TRENDING PRODUCTS */}
      <section style={sectionDarkBg}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 var(--sp-6)' }}>
          <h2 style={sectionTitle}>Trending Now</h2>
          <p style={sectionSub}>High-demand instruments and gear designed for optimal performance.</p>
          
          <div style={productGrid}>
            {trendingProducts.map((p) => (
              <ProductCard key={p.id} product={p} onAdd={addToCart} />
            ))}
          </div>
        </div>
      </section>

      {/* FLASH DEALS (Promotions) */}
      {flashDeals.length > 0 && (
        <section style={sectionStyle}>
          <div style={flashDealsHeader}>
            <div>
              <h2 style={sectionTitle}><Zap size={22} style={{ color: 'var(--primary-color)', display: 'inline', marginRight: '6px' }} /> Flash Opportunities</h2>
              <p style={sectionSub}>Limited quantities available for test runs.</p>
            </div>
          </div>
          <div style={productGrid}>
            {flashDeals.map((p) => (
              <ProductCard key={p.id} product={p} onAdd={addToCart} />
            ))}
          </div>
        </section>
      )}

      {/* PROMOTIONAL CAMPAIGN BANNER */}
      <section style={campaignBanner}>
        <div style={campaignOverlay} />
        <div style={campaignContent}>
          <span style={campaignBadge}>SPECIAL OFFER</span>
          <h2 style={campaignTitle}>Equip Your Entire Startup Team</h2>
          <p style={campaignSub}>Get 20% discount on orders of $500 or more using code <strong>ENTERPRISE20</strong> at checkout.</p>
          <Link href="/products">
            <Button size="lg" style={{ backgroundColor: '#ffffff', color: '#121217' }}>Redeem Offer</Button>
          </Link>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section style={sectionStyle}>
        <h2 style={sectionTitle}>New Arrivals</h2>
        <p style={sectionSub}>Fresh releases from our space design and materials labs.</p>
        <div style={productGrid}>
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} onAdd={addToCart} />
          ))}
        </div>
      </section>

      {/* BRAND SHOWCASE */}
      <section style={brandSection}>
        <span style={brandHeading}>OFFICIAL HARDWARE & GEAR SUPPLIER FOR</span>
        <div style={brandLogos}>
          <span>NOVA CORP</span>
          <span>APEX SYSTEMS</span>
          <span>ORBIT LABS</span>
          <span>OMNI VISION</span>
        </div>
      </section>

      {/* VALUE PROPOSITION BAR */}
      <section style={valueBar}>
        <div style={valueItem}>
          <Truck size={24} style={{ color: 'var(--primary-color)' }} />
          <div>
            <h4 style={valueHeading}>Global Premium Shipping</h4>
            <p style={valueText}>Fast track air delivery on all enterprise cargo</p>
          </div>
        </div>
        <div style={valueItem}>
          <RotateCcw size={24} style={{ color: 'var(--primary-color)' }} />
          <div>
            <h4 style={valueHeading}>30-Day Evaluation Window</h4>
            <p style={valueText}>Return any product if it fails your spec checklist</p>
          </div>
        </div>
        <div style={valueItem}>
          <ShieldCheck size={24} style={{ color: 'var(--primary-color)' }} />
          <div>
            <h4 style={valueHeading}>Cryptographic Invoices</h4>
            <p style={valueText}>Compliant ledgers for accounting & audits</p>
          </div>
        </div>
      </section>

      {/* CUSTOMER TESTIMONIALS */}
      <section style={testimonialSection}>
        <h2 style={sectionTitle}>Vouched by Top Builders</h2>
        <div style={testimonialGrid}>
          <div style={testimonialCard}>
            <div style={starsRow}>
              {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="var(--primary-color)" stroke="none" />)}
            </div>
            <p style={testimonialText}>
              "The Aerogel Vest has changed how our field inspectors perform. Unmatched thermal properties and a beautifully clean, futuristic aesthetic."
            </p>
            <div style={testimonialAuthor}>
              <strong style={authorName}>Sarah Jenkins</strong>
              <span style={authorTitle}>Head of Operations, Nova Corp</span>
            </div>
          </div>

          <div style={testimonialCard}>
            <div style={starsRow}>
              {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="var(--primary-color)" stroke="none" />)}
            </div>
            <p style={testimonialText}>
              "Exceptional checkout flow and fully transparent audit logging. HyperCommerce is years ahead of standard retail portals."
            </p>
            <div style={testimonialAuthor}>
              <strong style={authorName}>Marcus Vance</strong>
              <span style={authorTitle}>Lead Developer, Apex Systems</span>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

// Resusable Mini Product Card
function ProductCard({ product, onAdd }: { product: MockProduct; onAdd: any }) {
  return (
    <div style={prodCard}>
      <Link href={`/product/${product.slug}`} style={prodImageWrapper}>
        <div style={prodImagePlaceholder}>
          <ShoppingBag size={48} style={{ color: 'var(--primary-color)' }} />
        </div>
      </Link>
      <div style={prodContent}>
        <span style={prodBrand}>{product.brand}</span>
        <h4 style={prodTitle}>
          <Link href={`/product/${product.slug}`} style={prodLink}>{product.name}</Link>
        </h4>
        <p style={prodDesc}>{product.description}</p>
        <div style={prodPriceRow}>
          <div>
            <span style={prodPrice}>${product.price}</span>
            {product.compareAtPrice && <span style={prodComparePrice}>${product.compareAtPrice}</span>}
          </div>
          <Button size="sm" onClick={() => onAdd(product.id, product)}>
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}

// Styling Object Tokens
const pageWrapper: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
};

const heroSection: React.CSSProperties = {
  background: 'radial-gradient(circle at 80% 20%, rgba(99, 103, 255, 0.05) 0%, rgba(255, 255, 255, 0) 60%)',
  padding: 'var(--sp-12) 0',
  borderBottom: '1px solid var(--border-color)',
};

const heroContainer: React.CSSProperties = {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '0 var(--sp-6)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 'var(--sp-8)',
  width: '100%',
};

const heroContent: React.CSSProperties = {
  maxWidth: '560px',
};

const promoBadge: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--sp-2)',
  fontSize: '10px',
  fontWeight: 'bold',
  color: 'var(--text-secondary)',
  backgroundColor: 'rgba(99, 103, 255, 0.06)',
  padding: '6px 12px',
  borderRadius: '100px',
  border: '1px solid rgba(99, 103, 255, 0.12)',
  marginBottom: 'var(--sp-4)',
};

const heroTitle: React.CSSProperties = {
  fontSize: 'var(--fs-3xl)',
  fontWeight: 800,
  lineHeight: 1.1,
  color: 'var(--text-primary)',
  letterSpacing: '-0.03em',
  marginBottom: 'var(--sp-4)',
};

const heroTitleGradient: React.CSSProperties = {
  background: 'linear-gradient(135deg, #6367FF 0%, #8494FF 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
};

const heroSub: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
  lineHeight: 1.6,
  marginBottom: 'var(--sp-6)',
};

const heroActions: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--sp-4)',
};

const heroGraphic: React.CSSProperties = {
  position: 'relative',
  width: '400px',
  height: '320px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const graphicCircleLarge: React.CSSProperties = {
  position: 'absolute',
  width: '280px',
  height: '280px',
  borderRadius: '50%',
  border: '1px dashed rgba(99, 103, 255, 0.15)',
};

const graphicCircleSmall: React.CSSProperties = {
  position: 'absolute',
  width: '180px',
  height: '180px',
  borderRadius: '50%',
  border: '1px solid rgba(99, 103, 255, 0.08)',
};

const graphicCard: React.CSSProperties = {
  position: 'relative',
  width: '240px',
  backgroundColor: '#ffffff',
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  padding: 'var(--sp-5)',
  boxShadow: 'var(--shadow-lg)',
};

const graphicCardHeader: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const badgeStatus: React.CSSProperties = {
  fontSize: '9px',
  fontWeight: 'bold',
  color: 'var(--status-success)',
  backgroundColor: 'var(--status-success-light)',
  padding: '2px 6px',
  borderRadius: '4px',
};

const sectionStyle: React.CSSProperties = {
  padding: 'var(--sp-12) 0',
  maxWidth: '1200px',
  margin: '0 auto',
  paddingLeft: 'var(--sp-6)',
  paddingRight: 'var(--sp-6)',
  width: '100%',
};

const sectionDarkBg: React.CSSProperties = {
  padding: 'var(--sp-12) 0',
  backgroundColor: 'var(--bg-secondary)',
  borderTop: '1px solid var(--border-color)',
  borderBottom: '1px solid var(--border-color)',
  width: '100%',
};

const sectionTitle: React.CSSProperties = {
  fontSize: 'var(--fs-lg)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
  letterSpacing: '-0.02em',
  marginBottom: '2px',
};

const sectionSub: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
  marginBottom: 'var(--sp-8)',
};

const categoryGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 'var(--sp-6)',
};

const categoryCard: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  padding: 'var(--sp-8)',
  textAlign: 'center',
  textDecoration: 'none',
  transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
  boxShadow: 'var(--shadow-sm)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 'var(--sp-2)',
};

const catIcon: React.CSSProperties = {
  fontSize: '40px',
  marginBottom: 'var(--sp-2)',
};

const catName: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
};

const catCount: React.CSSProperties = {
  fontSize: '11px',
  color: 'var(--primary-color)',
  fontWeight: 'semibold',
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
};

const productGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 'var(--sp-8)',
};

const prodCard: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  overflow: 'hidden',
  boxShadow: 'var(--shadow-sm)',
  display: 'flex',
  flexDirection: 'column',
};

const prodImageWrapper: React.CSSProperties = {
  textDecoration: 'none',
};

const prodImagePlaceholder: React.CSSProperties = {
  height: '220px',
  backgroundColor: 'var(--bg-secondary)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderBottom: '1px solid var(--border-color)',
};

const prodContent: React.CSSProperties = {
  padding: 'var(--sp-5)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-1)',
  flexGrow: 1,
};

const prodBrand: React.CSSProperties = {
  fontSize: '9px',
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  fontWeight: 'bold',
};

const prodTitle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
  margin: '2px 0',
};

const prodLink: React.CSSProperties = {
  color: 'inherit',
  textDecoration: 'none',
};

const prodDesc: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)',
  lineHeight: '1.4',
  height: '34px',
  overflow: 'hidden',
  marginBottom: 'var(--sp-3)',
};

const prodPriceRow: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginTop: 'auto',
};

const prodPrice: React.CSSProperties = {
  fontSize: 'var(--fs-md)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
};

const prodComparePrice: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-muted)',
  textDecoration: 'line-through',
  marginLeft: 'var(--sp-2)',
};

const flashDealsHeader: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-end',
  marginBottom: 'var(--sp-2)',
};

const campaignBanner: React.CSSProperties = {
  position: 'relative',
  background: 'linear-gradient(135deg, #6367FF 0%, #8494FF 100%)',
  borderRadius: '24px',
  padding: 'var(--sp-12) var(--sp-8)',
  margin: 'var(--sp-8) auto',
  maxWidth: '1200px',
  width: 'calc(100% - var(--sp-12))',
  color: '#ffffff',
  textAlign: 'center',
  overflow: 'hidden',
};

const campaignOverlay: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'radial-gradient(circle at 10% 90%, rgba(255, 219, 253, 0.15) 0%, rgba(255, 255, 255, 0) 50%)',
};

const campaignContent: React.CSSProperties = {
  position: 'relative',
  zIndex: 1,
  maxWidth: '620px',
  margin: '0 auto',
};

const campaignBadge: React.CSSProperties = {
  fontSize: '10px',
  fontWeight: 'bold',
  letterSpacing: '0.1em',
  backgroundColor: 'rgba(255, 255, 255, 0.15)',
  padding: '4px 10px',
  borderRadius: '100px',
  marginBottom: 'var(--sp-4)',
  display: 'inline-block',
};

const campaignTitle: React.CSSProperties = {
  fontSize: 'var(--fs-2xl)',
  fontWeight: 800,
  marginBottom: 'var(--sp-2)',
  letterSpacing: '-0.02em',
};

const campaignSub: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  marginBottom: 'var(--sp-6)',
  opacity: 0.9,
};

const brandSection: React.CSSProperties = {
  borderTop: '1px solid var(--border-color)',
  borderBottom: '1px solid var(--border-color)',
  padding: 'var(--sp-8) 0',
  textAlign: 'center',
  backgroundColor: 'var(--bg-secondary)',
  width: '100%',
};

const brandHeading: React.CSSProperties = {
  fontSize: '9px',
  fontWeight: 'bold',
  color: 'var(--text-muted)',
  letterSpacing: '0.15em',
  display: 'block',
  marginBottom: 'var(--sp-4)',
};

const brandLogos: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  gap: 'var(--sp-12)',
  fontSize: 'var(--fs-sm)',
  fontWeight: 800,
  color: 'var(--text-secondary)',
  letterSpacing: '0.05em',
};

const valueBar: React.CSSProperties = {
  maxWidth: '1200px',
  margin: 'var(--sp-12) auto',
  padding: '0 var(--sp-6)',
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 'var(--sp-8)',
  width: '100%',
};

const valueItem: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 'var(--sp-3)',
};

const valueHeading: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
  marginBottom: '2px',
};

const valueText: React.CSSProperties = {
  fontSize: '11px',
  color: 'var(--text-secondary)',
  lineHeight: '1.4',
};

const testimonialSection: React.CSSProperties = {
  padding: 'var(--sp-12) 0',
  maxWidth: '1200px',
  margin: '0 auto',
  paddingLeft: 'var(--sp-6)',
  paddingRight: 'var(--sp-6)',
  width: '100%',
};

const testimonialGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, 1fr)',
  gap: 'var(--sp-8)',
  marginTop: 'var(--sp-6)',
};

const testimonialCard: React.CSSProperties = {
  backgroundColor: 'var(--bg-secondary)',
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  padding: 'var(--sp-8)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-4)',
};

const starsRow: React.CSSProperties = {
  display: 'flex',
  gap: '2px',
};

const testimonialText: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)',
  lineHeight: '1.6',
  fontStyle: 'italic',
};

const testimonialAuthor: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
};

const authorName: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-primary)',
  fontWeight: 'bold',
};

const authorTitle: React.CSSProperties = {
  fontSize: '10px',
  color: 'var(--text-muted)',
};

