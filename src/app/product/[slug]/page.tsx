'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Star, ShoppingCart, Shield, Truck, RotateCcw, Heart, Share2, Award, ArrowLeft, Check } from 'lucide-react';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';
import Button from '@/components/ui/Button/Button';
import { useAppStore, MockProduct } from '@/store/appStore';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const products = useAppStore((state) => state.products);
  const setProducts = useAppStore((state) => state.setProducts);
  const addToCart = useAppStore((state) => state.addToCart);
  const wishlist = useAppStore((state) => state.wishlist);
  const addToWishlist = useAppStore((state) => state.addToWishlist);
  const removeFromWishlist = useAppStore((state) => state.removeFromWishlist);
  const isWishlisted = (id: string) => wishlist.some((p) => p.id === id);

  // Fetch real catalog products from MongoDB
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await fetch('/api/catalog/products');
        if (res.ok) {
          const data = await res.json();
          const mapped = data.products.map((item: any) => {
            const p = item.product;
            const variants = item.variants;
            const mainVariant = variants[0] || {};
            return {
              id: p._id,
              name: p.name,
              slug: p.slug,
              description: p.description,
              brand: p.brandId?.name || 'Unknown',
              category: p.categoryId?.name || 'Unknown',
              price: mainVariant.price || 0,
              compareAtPrice: mainVariant.compareAtPrice,
              sku: mainVariant.sku || '',
              rating: 4.5,
              image: p.categoryId?.name?.toLowerCase() || 'electronics',
              approvalStatus: p.approvalStatus,
              variants: variants,
            };
          });
          setProducts(mapped);
        }
      } catch (e) {
        console.error('Failed to load catalog products from backend:', e);
      }
    };
    loadProducts();
  }, [setProducts]);

  // Find product, fallback to first if not found
  const product = products.find((p) => p.slug === slug) || products[0];

  // States
  const [selectedSize, setSelectedSize] = useState('Medium');
  const [selectedColor, setSelectedColor] = useState('Charcoal');
  const [activeTab, setActiveTab] = useState<'specs' | 'shipping' | 'reviews'>('specs');
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--sp-12)' }}>
        <h2>Product not found</h2>
        <Button onClick={() => router.push('/products')}>Back to Catalog</Button>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product.variants?.[0]?._id || product.id, product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const relatedProducts = products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 3);

  return (
    <div style={containerStyle}>
      <Header />

      <main style={mainContent}>
        {/* Back Button Link */}
        <button onClick={() => router.push('/products')} style={backBtn}>
          <ArrowLeft size={16} /> Back to Catalog
        </button>

        {/* PRIMARY DETAIL GRID */}
        <div style={detailGrid}>
          
          {/* GALLERY PANEL */}
          <div style={galleryWrapper}>
            <div style={mainPreview}>
              <ShoppingCart size={120} style={{ color: 'var(--primary-color)' }} />
              <div style={badgeSpec}>LAB DEVELOPED</div>
            </div>
            
            <div style={thumbnailList}>
              {[1, 2, 3].map((num) => (
                <div key={num} style={activeThumbnail}>
                  <ShoppingCart size={24} style={{ color: 'var(--text-muted)' }} />
                </div>
              ))}
            </div>
          </div>

          {/* ATTRIBUTES AND CART ACTION PANEL */}
          <div style={infoWrapper}>
            <span style={brandName}>{product.brand}</span>
            <h1 style={productTitle}>{product.name}</h1>
            
            {/* Rating Bar */}
            <div style={ratingRow}>
              <div style={{ display: 'flex', gap: '2px' }}>
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} fill={i < Math.floor(product.rating) ? 'var(--primary-color)' : 'none'} stroke="var(--primary-color)" />
                ))}
              </div>
              <span style={ratingText}>{product.rating} / 5.0 (42 verified reviews)</span>
            </div>

            <div style={priceContainer}>
              <span style={priceText}>${product.price}</span>
              {product.compareAtPrice && <span style={comparePrice}>${product.compareAtPrice}</span>}
              <span style={taxBadge}>VAT INCLUDED</span>
            </div>

            <p style={descriptionText}>{product.description}</p>

            {/* Colors selection */}
            <div style={selectionGroup}>
              <span style={selectionLabel}>Select Variant Color</span>
              <div style={colorList}>
                {['Charcoal', 'Matte Silver', 'Stripe Neon'].map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    style={selectedColor === color ? activeColorBtn : colorBtn}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Size selection */}
            <div style={selectionGroup}>
              <span style={selectionLabel}>Select Spec Size</span>
              <div style={sizeList}>
                {['Small', 'Medium', 'Large', 'Extra Large'].map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    style={selectedSize === sz ? activeSizeBtn : sizeBtn}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Cart & secondary buttons */}
            <div style={actionRow}>
              <Button size="lg" onClick={handleAddToCart} style={{ flexGrow: 1 }}>
                {added ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <Check size={18} /> Added to Cart
                  </span>
                ) : 'Add Item to Cart'}
              </Button>
              
              <button 
                onClick={() => isWishlisted(product.id) ? removeFromWishlist(product.id) : addToWishlist(product)}
                style={{
                  ...wishlistBtn,
                  color: isWishlisted(product.id) ? 'var(--primary-color)' : 'var(--text-secondary)'
                }} 
                title={isWishlisted(product.id) ? "Remove from wishlist" : "Save to wishlist"}
              >
                <Heart size={20} fill={isWishlisted(product.id) ? 'var(--primary-color)' : 'none'} />
              </button>
            </div>

            {/* Security/Trust parameters */}
            <div style={trustGrid}>
              <div style={trustItem}>
                <Truck size={18} />
                <span>Compliant Secure Shipping</span>
              </div>
              <div style={trustItem}>
                <RotateCcw size={18} />
                <span>30-Day spec trial window</span>
              </div>
              <div style={trustItem}>
                <Shield size={18} />
                <span>Authentic cryptographic seal</span>
              </div>
            </div>
          </div>
        </div>

        {/* SPECIFICATIONS & REVIEWS SECTION */}
        <section style={tabsSection}>
          <div style={tabsHeader}>
            <button onClick={() => setActiveTab('specs')} style={activeTab === 'specs' ? activeTabBtn : tabBtn}>Specifications</button>
            <button onClick={() => setActiveTab('shipping')} style={activeTab === 'shipping' ? activeTabBtn : tabBtn}>Shipping & Return Policy</button>
            <button onClick={() => setActiveTab('reviews')} style={activeTab === 'reviews' ? activeTabBtn : tabBtn}>Merchant Reviews (42)</button>
          </div>

          <div style={tabsContent}>
            {activeTab === 'specs' && (
              <div style={specsList}>
                <div style={specsRow}><span>SKU Serial ID</span><strong>{product.sku}</strong></div>
                <div style={specsRow}><span>Materials Type</span><strong>Space aerogel fibers / matte canvas</strong></div>
                <div style={specsRow}><span>Category classification</span><strong>{product.category}</strong></div>
                <div style={specsRow}><span>Waterproofing spec</span><strong>IP67 rating</strong></div>
              </div>
            )}

            {activeTab === 'shipping' && (
              <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                All corporate shipments are handled via priority air cargo node with automatic telemetry. Shipping rates are calculated at check-out time based on weight, dimensions, and destinations. Return requests can be raised via client accounts within a 30-day window.
              </p>
            )}

            {activeTab === 'reviews' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
                {[1, 2].map((num) => (
                  <div key={num} style={reviewCard}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--sp-1)' }}>
                      <strong>Audit Analyst #{num}</strong>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>2026-05-12</span>
                    </div>
                    <div style={{ display: 'flex', gap: '2px', marginBottom: 'var(--sp-2)' }}>
                      {[...Array(5)].map((_, i) => <Star key={i} size={12} fill="var(--primary-color)" stroke="none" />)}
                    </div>
                    <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                      Excellent stitching and micro-fibers, fits well. Recommending this item for tech team deployments.
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* RELATED PRODUCTS */}
        {relatedProducts.length > 0 && (
          <section style={{ marginTop: 'var(--sp-12)' }}>
            <h3 style={{ fontSize: 'var(--fs-lg)', fontWeight: 'bold', marginBottom: 'var(--sp-6)' }}>Related Gear Proposals</h3>
            <div style={relatedGrid}>
              {relatedProducts.map((p) => (
                <div key={p.id} style={relatedCard} onClick={() => router.push(`/product/${p.slug}`)}>
                  <div style={relatedImgPlaceholder}>
                    <ShoppingCart size={32} style={{ color: 'var(--primary-color)' }} />
                  </div>
                  <div style={{ padding: 'var(--sp-3)' }}>
                    <span style={{ fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)' }}>{p.brand}</span>
                    <h5 style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', margin: '2px 0' }}>{p.name}</h5>
                    <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold' }}>${p.price}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>

      <Footer />
    </div>
  );
}

// Inline styles
const containerStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
};

const mainContent: React.CSSProperties = {
  flexGrow: 1,
  maxWidth: '1200px',
  margin: '0 auto',
  padding: 'var(--sp-6) var(--sp-6) var(--sp-12) var(--sp-6)',
  width: '100%',
};

const backBtn: React.CSSProperties = {
  background: 'none',
  border: 'none',
  fontSize: 'var(--fs-xs)',
  fontWeight: 'semibold',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-1)',
  marginBottom: 'var(--sp-6)',
};

const detailGrid = {
  display: 'grid',
  gridTemplateColumns: '1.2fr 1fr',
  gap: 'var(--sp-12)',
  marginBottom: 'var(--sp-12)',
  '@media (max-width: 768px)': {
    gridTemplateColumns: '1fr',
  }
} as any;

const galleryWrapper: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-4)',
};

const mainPreview: React.CSSProperties = {
  height: '420px',
  backgroundColor: 'var(--bg-secondary)',
  borderRadius: '24px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  border: '1px solid var(--border-color)',
};

const badgeSpec: React.CSSProperties = {
  position: 'absolute',
  top: '20px',
  left: '20px',
  fontSize: '9px',
  fontWeight: 'bold',
  letterSpacing: '0.08em',
  color: 'var(--primary-color)',
  backgroundColor: '#ffffff',
  padding: '4px 10px',
  borderRadius: '100px',
  border: '1px solid var(--border-color)',
};

const thumbnailList: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--sp-3)',
};

const thumbnail: React.CSSProperties = {
  width: '72px',
  height: '72px',
  backgroundColor: 'var(--bg-secondary)',
  borderRadius: '12px',
  border: '1px solid var(--border-color)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};

const activeThumbnail: React.CSSProperties = {
  ...thumbnail,
  borderColor: 'var(--primary-color)',
};

const infoWrapper: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
};

const brandName: React.CSSProperties = {
  fontSize: '11px',
  fontWeight: 'bold',
  color: 'var(--primary-color)',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  marginBottom: 'var(--sp-1)',
};

const productTitle: React.CSSProperties = {
  fontSize: 'var(--fs-2xl)',
  fontWeight: 800,
  color: 'var(--text-primary)',
  letterSpacing: '-0.025em',
  marginBottom: 'var(--sp-2)',
};

const ratingRow: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-3)',
  marginBottom: 'var(--sp-6)',
};

const ratingText: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)',
};

const priceContainer: React.CSSProperties = {
  display: 'flex',
  alignItems: 'baseline',
  gap: 'var(--sp-3)',
  marginBottom: 'var(--sp-6)',
};

const priceText: React.CSSProperties = {
  fontSize: 'var(--fs-2xl)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
};

const comparePrice: React.CSSProperties = {
  fontSize: 'var(--fs-md)',
  color: 'var(--text-muted)',
  textDecoration: 'line-through',
};

const taxBadge: React.CSSProperties = {
  fontSize: '9px',
  fontWeight: 'bold',
  color: 'var(--text-muted)',
  backgroundColor: 'var(--bg-secondary)',
  padding: '2px 6px',
  borderRadius: '4px',
};

const descriptionText: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
  lineHeight: '1.6',
  marginBottom: 'var(--sp-6)',
};

const selectionGroup: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-2)',
  marginBottom: 'var(--sp-6)',
};

const selectionLabel: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  fontWeight: 'bold',
  color: 'var(--text-secondary)',
};

const colorList: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--sp-2)',
};

const colorBtn: React.CSSProperties = {
  padding: '6px 12px',
  fontSize: 'var(--fs-xs)',
  backgroundColor: '#ffffff',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-xs)',
  cursor: 'pointer',
  color: 'var(--text-secondary)',
};

const activeColorBtn: React.CSSProperties = {
  ...colorBtn,
  borderColor: 'var(--primary-color)',
  backgroundColor: 'rgba(99, 103, 255, 0.05)',
  color: 'var(--primary-color)',
  fontWeight: 'semibold',
};

const sizeList: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--sp-2)',
};

const sizeBtn: React.CSSProperties = {
  padding: '8px 16px',
  fontSize: 'var(--fs-xs)',
  backgroundColor: '#ffffff',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-xs)',
  cursor: 'pointer',
  color: 'var(--text-secondary)',
};

const activeSizeBtn: React.CSSProperties = {
  ...sizeBtn,
  borderColor: 'var(--primary-color)',
  backgroundColor: 'rgba(99, 103, 255, 0.05)',
  color: 'var(--primary-color)',
  fontWeight: 'semibold',
};

const actionRow: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--sp-3)',
  marginBottom: 'var(--sp-8)',
};

const wishlistBtn: React.CSSProperties = {
  width: '56px',
  height: '56px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border-color)',
  backgroundColor: '#ffffff',
  color: 'var(--text-secondary)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};

const trustGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 'var(--sp-4)',
  borderTop: '1px solid var(--border-color)',
  paddingTop: 'var(--sp-6)',
};

const trustItem: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  gap: 'var(--sp-1)',
  fontSize: '10px',
  color: 'var(--text-secondary)',
};

const tabsSection: React.CSSProperties = {
  borderTop: '1px solid var(--border-color)',
  paddingTop: 'var(--sp-8)',
  marginBottom: 'var(--sp-12)',
};

const tabsHeader: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--sp-6)',
  borderBottom: '1px solid var(--border-color)',
  paddingBottom: 'var(--sp-2)',
};

const tabBtn: React.CSSProperties = {
  border: 'none',
  background: 'none',
  fontSize: 'var(--fs-sm)',
  fontWeight: 'semibold',
  color: 'var(--text-muted)',
  cursor: 'pointer',
  paddingBottom: 'var(--sp-2)',
};

const activeTabBtn: React.CSSProperties = {
  ...tabBtn,
  color: 'var(--primary-color)',
  borderBottom: '2px solid var(--primary-color)',
};

const tabsContent: React.CSSProperties = {
  padding: 'var(--sp-6) 0',
};

const specsList: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-2)',
  maxWidth: '480px',
};

const specsRow: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: 'var(--fs-xs)',
  padding: 'var(--sp-2) 0',
  borderBottom: '1px solid var(--border-color)',
};

const reviewCard: React.CSSProperties = {
  padding: 'var(--sp-4)',
  backgroundColor: 'var(--bg-secondary)',
  border: '1px solid var(--border-color)',
  borderRadius: '12px',
};

const relatedGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 'var(--sp-6)',
};

const relatedCard: React.CSSProperties = {
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  overflow: 'hidden',
  cursor: 'pointer',
  transition: 'transform var(--transition-fast)',
  backgroundColor: '#ffffff',
};

const relatedImgPlaceholder: React.CSSProperties = {
  height: '140px',
  backgroundColor: 'var(--bg-secondary)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderBottom: '1px solid var(--border-color)',
};
