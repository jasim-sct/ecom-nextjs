'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Heart, ShoppingBag } from 'lucide-react';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';
import Button from '@/components/ui/Button/Button';
import { useAppStore } from '@/store/appStore';

export default function WishlistPage() {
  const router = useRouter();
  const wishlist = useAppStore((state) => state.wishlist);
  const removeFromWishlist = useAppStore((state) => state.removeFromWishlist);
  const addToCart = useAppStore((state) => state.addToCart);

  return (
    <div style={containerStyle}>
      <Header />
      <main style={mainContent}>
        <h1 style={titleStyle}><Heart size={24} style={{ color: 'var(--primary-color)', display: 'inline', marginRight: '8px' }} /> Wishlist</h1>
        <p style={subStyle}>Items saved for later evaluation and specification reviews.</p>

        {wishlist.length === 0 ? (
          <div style={emptyBox}>
            <Heart size={48} style={{ opacity: 0.3, marginBottom: 'var(--sp-2)' }} />
            <p>Your wishlist is empty.</p>
          </div>
        ) : (
          <div style={gridStyle}>
            {wishlist.map((p) => (
              <div key={p.id} style={cardStyle}>
                <div style={imgPlaceholder}>
                  <ShoppingBag size={40} style={{ color: 'var(--primary-color)' }} />
                </div>
                <div style={{ padding: 'var(--sp-4)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={brandTag}>{p.brand}</span>
                  <h4 style={prodTitle} onClick={() => router.push(`/product/${p.slug}`)}>{p.name}</h4>
                  <span style={priceTag}>${p.price}</span>
                  <div style={{ display: 'flex', gap: 'var(--sp-2)', marginTop: 'var(--sp-2)' }}>
                    <Button size="sm" onClick={() => addToCart(p.variants?.[0]?._id || p.id, p)}>Add to Cart</Button>
                    <Button size="sm" variant="secondary" onClick={() => removeFromWishlist(p.id)}>Remove</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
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
  maxWidth: '1200px',
  margin: '0 auto',
  padding: 'var(--sp-8) var(--sp-6) var(--sp-12) var(--sp-6)',
  width: '100%',
};

const titleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xl)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
};

const subStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
  marginBottom: 'var(--sp-8)',
};

const emptyBox: React.CSSProperties = {
  textAlign: 'center',
  padding: 'var(--sp-12) 0',
  border: '1px dashed var(--border-color)',
  borderRadius: '16px',
};

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 'var(--sp-6)',
};

const cardStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  overflow: 'hidden',
};

const imgPlaceholder: React.CSSProperties = {
  height: '180px',
  backgroundColor: 'var(--bg-secondary)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderBottom: '1px solid var(--border-color)',
};

const brandTag: React.CSSProperties = {
  fontSize: '9px',
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  fontWeight: 'bold',
};

const prodTitle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
  cursor: 'pointer',
};

const priceTag: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
};
