'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Trash2, Heart, ArrowLeft, ShoppingBag, ShieldCheck, Tag } from 'lucide-react';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import { useAppStore } from '@/store/appStore';

export default function CartPage() {
  const router = useRouter();
  const cart = useAppStore((state) => state.cart);
  const updateCartQty = useAppStore((state) => state.updateCartQty);
  const removeFromCart = useAppStore((state) => state.removeFromCart);
  const coupons = useAppStore((state) => state.coupons);
  const products = useAppStore((state) => state.products);

  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const delivery = subtotal > 200 || subtotal === 0 ? 0 : 25;
  const total = Math.max(0, subtotal - appliedDiscount + delivery);

  const handleApplyCoupon = () => {
    setCouponError(null);
    setCouponSuccess(null);
    if (!couponCode) return;

    const coupon = coupons.find((c) => c.code === couponCode.toUpperCase());
    if (!coupon) {
      setCouponError('Invalid promotion code');
      return;
    }

    if (subtotal < coupon.minOrderAmount) {
      setCouponError(`Minimum subtotal of $${coupon.minOrderAmount} required.`);
      return;
    }

    let calculatedDiscount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      calculatedDiscount = (subtotal * coupon.value) / 100;
    } else {
      calculatedDiscount = coupon.value;
    }

    setAppliedDiscount(calculatedDiscount);
    setCouponSuccess(`Code applied: -$${calculatedDiscount.toFixed(2)} discount.`);
  };

  const recommendations = products.slice(0, 3);

  return (
    <div style={containerStyle}>
      <Header />

      <main style={mainContent}>
        <h1 style={pageTitle}>Your Cart</h1>
        <p style={pageSub}>Verify your items before proceeding to secure settlement nodes.</p>

        {cart.length === 0 ? (
          <div style={emptyState}>
            <ShoppingBag size={56} style={{ color: 'var(--text-muted)', marginBottom: 'var(--sp-3)' }} />
            <h3>Your cart is empty</h3>
            <p>Go explore our catalog for high-end instruments and tech apparel.</p>
            <Link href="/products">
              <Button>Explore Products</Button>
            </Link>
          </div>
        ) : (
          <div style={layoutGrid}>
            {/* ITEMS LIST */}
            <div style={listContainer}>
              {cart.map((item) => (
                <div key={item.variantId} style={itemCard}>
                  <div style={itemImg}>
                    <ShoppingBag size={32} style={{ color: 'var(--primary-color)' }} />
                  </div>
                  <div style={itemDetails}>
                    <span style={brandTag}>{item.product.brand}</span>
                    <h3 style={itemTitle}>{item.product.name}</h3>
                    <span style={itemSku}>SKU: {item.product.sku}</span>
                    
                    <div style={actionRow}>
                      <button onClick={() => removeFromCart(item.variantId)} style={actionBtn}>
                        <Trash2 size={14} /> Remove
                      </button>
                      <button style={actionBtn}>
                        <Heart size={14} /> Save for later
                      </button>
                    </div>
                  </div>

                  <div style={qtySection}>
                    <div style={qtyControls}>
                      <button onClick={() => updateCartQty(item.variantId, item.quantity - 1)} style={qtyBtn}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateCartQty(item.variantId, item.quantity + 1)} style={qtyBtn}>+</button>
                    </div>
                  </div>

                  <div style={priceSection}>
                    <span style={itemPrice}>${(item.product.price * item.quantity).toFixed(2)}</span>
                    {item.quantity > 1 && (
                      <span style={unitPrice}>(${item.product.price} each)</span>
                    )}
                  </div>
                </div>
              ))}

              <Link href="/products" style={continueLink}>
                <ArrowLeft size={14} /> Continue Shopping
              </Link>
            </div>

            {/* ORDER SUMMARY */}
            <div style={summaryWrapper}>
              <div style={summaryCard}>
                <h3 style={summaryTitle}>Order Summary</h3>
                
                <div style={summaryBlock}>
                  <div style={summaryRow}><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                  {appliedDiscount > 0 && (
                    <div style={summaryRow}>
                      <span style={{ color: 'var(--status-success)' }}>Discount</span>
                      <span style={{ color: 'var(--status-success)' }}>-${appliedDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  <div style={summaryRow}><span>Priority Shipping</span><span>{delivery === 0 ? 'FREE' : `$${delivery}`}</span></div>
                  
                  <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: 'var(--sp-2) 0' }} />
                  
                  <div style={{ ...summaryRow, fontWeight: 'bold', fontSize: 'var(--fs-sm)', color: 'var(--text-primary)' }}>
                    <span>Estimated Total</span><span>${total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Promo Code section */}
                <div style={promoSection}>
                  <span style={promoLabel}>Promo Code / Gift Card</span>
                  <div style={promoInputRow}>
                    <Input
                      placeholder="e.g. ENTERPRISE20"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      style={{ flexGrow: 1 }}
                    />
                    <Button variant="secondary" onClick={handleApplyCoupon} style={{ height: '40px' }}>Apply</Button>
                  </div>
                  {couponError && <span style={{ color: 'var(--status-error)', fontSize: '11px' }}>{couponError}</span>}
                  {couponSuccess && <span style={{ color: 'var(--status-success)', fontSize: '11px' }}>{couponSuccess}</span>}
                </div>

                <Link href="/checkout">
                  <Button size="lg" style={{ width: '100%', marginTop: 'var(--sp-4)' }}>Proceed to Checkout</Button>
                </Link>

                <div style={guaranteeRow}>
                  <ShieldCheck size={16} style={{ color: 'var(--text-muted)' }} />
                  <span>Fully secured SSL transaction endpoint</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* RECOMMENDATIONS */}
        <section style={{ marginTop: 'var(--sp-12)' }}>
          <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 'bold', marginBottom: 'var(--sp-6)' }}>Recommended Instruments</h3>
          <div style={recommendationsGrid}>
            {recommendations.map((p) => (
              <div key={p.id} style={recCard}>
                <div style={recImg}>
                  <ShoppingBag size={24} style={{ color: 'var(--primary-color)' }} />
                </div>
                <div style={{ padding: 'var(--sp-3)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)' }}>{p.brand}</span>
                  <h5 style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold' }}>
                    <Link href={`/product/${p.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>{p.name}</Link>
                  </h5>
                  <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold' }}>${p.price}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}

// Inline Styles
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

const pageTitle: React.CSSProperties = {
  fontSize: 'var(--fs-xl)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
};

const pageSub: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
  marginBottom: 'var(--sp-8)',
};

const emptyState: React.CSSProperties = {
  textAlign: 'center',
  padding: 'var(--sp-12) 0',
  border: '1px dashed var(--border-color)',
  borderRadius: '16px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 'var(--sp-3)',
};

const layoutGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1.8fr 1fr',
  gap: 'var(--sp-8)',
  alignItems: 'flex-start',
};

const listContainer: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-4)',
};

const itemCard: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  padding: 'var(--sp-4)',
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  backgroundColor: '#ffffff',
  gap: 'var(--sp-4)',
};

const itemImg: React.CSSProperties = {
  width: '72px',
  height: '72px',
  backgroundColor: 'var(--bg-secondary)',
  borderRadius: '12px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: '1px solid var(--border-color)',
  flexShrink: 0,
};

const itemDetails: React.CSSProperties = {
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
};

const brandTag: React.CSSProperties = {
  fontSize: '9px',
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  fontWeight: 'bold',
};

const itemTitle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
};

const itemSku: React.CSSProperties = {
  fontSize: '10px',
  color: 'var(--text-muted)',
};

const actionRow: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--sp-3)',
  marginTop: 'var(--sp-2)',
};

const actionBtn: React.CSSProperties = {
  background: 'none',
  border: 'none',
  fontSize: '11px',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  padding: 0,
};

const qtySection: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '0 var(--sp-2)',
};

const qtyControls: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-3)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-xs)',
  padding: '4px 8px',
};

const qtyBtn: React.CSSProperties = {
  border: 'none',
  background: 'none',
  cursor: 'pointer',
  fontWeight: 'bold',
  fontSize: 'var(--fs-sm)',
};

const priceSection: React.CSSProperties = {
  width: '100px',
  textAlign: 'right',
  display: 'flex',
  flexDirection: 'column',
};

const itemPrice: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
};

const unitPrice: React.CSSProperties = {
  fontSize: '10px',
  color: 'var(--text-muted)',
};

const continueLink: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--sp-2)',
  fontSize: 'var(--fs-xs)',
  color: 'var(--primary-color)',
  fontWeight: 'semibold',
  textDecoration: 'none',
  marginTop: 'var(--sp-2)',
};

const summaryWrapper: React.CSSProperties = {
  position: 'sticky',
  top: '120px',
};

const summaryCard: React.CSSProperties = {
  backgroundColor: 'var(--bg-secondary)',
  border: '1px solid var(--border-color)',
  borderRadius: '20px',
  padding: 'var(--sp-6)',
};

const summaryTitle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
  marginBottom: 'var(--sp-4)',
  borderBottom: '1px solid var(--border-color)',
  paddingBottom: 'var(--sp-2)',
};

const summaryBlock: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-3)',
};

const summaryRow: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)',
};

const promoSection: React.CSSProperties = {
  marginTop: 'var(--sp-6)',
  borderTop: '1px solid var(--border-color)',
  paddingTop: 'var(--sp-4)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-2)',
};

const promoLabel: React.CSSProperties = {
  fontSize: '11px',
  fontWeight: 'bold',
  color: 'var(--text-secondary)',
};

const promoInputRow: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--sp-2)',
};

const guaranteeRow: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  fontSize: '10px',
  color: 'var(--text-muted)',
  marginTop: 'var(--sp-4)',
};

const recommendationsGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 'var(--sp-6)',
};

const recCard: React.CSSProperties = {
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  display: 'flex',
  alignItems: 'center',
  padding: 'var(--sp-3)',
  backgroundColor: '#ffffff',
  gap: 'var(--sp-3)',
};

const recImg: React.CSSProperties = {
  width: '56px',
  height: '56px',
  backgroundColor: 'var(--bg-secondary)',
  borderRadius: '8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: '1px solid var(--border-color)',
  flexShrink: 0,
};
