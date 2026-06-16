'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAppStore, MockProduct } from '@/store/appStore';
import { ArrowLeft, Edit3, ShieldAlert } from 'lucide-react';
import Button from '@/components/ui/Button/Button';

export default function VendorProductDetail() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const products = useAppStore((state) => state.products);
  const [product, setProduct] = useState<MockProduct | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const localProduct = products.find((p) => p.id === id);
    if (localProduct) {
      setProduct(localProduct);
      setLoading(false);
    } else {
      // Fetch from API on direct load
      const fetchProduct = async () => {
        try {
          const res = await fetch(`/api/vendor/products/${id}`);
          if (res.ok) {
            const data = await res.json();
            setProduct(data.product);
          }
        } catch (error) {
          console.error('Error fetching product details:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchProduct();
    }
  }, [id, products]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', padding: 'var(--sp-4)', fontFamily: 'var(--font-family)' }}>
        <div style={{ height: '32px', width: '240px', backgroundColor: '#E9EBF0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
        <div style={{ height: '240px', backgroundColor: '#E9EBF0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }} />
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--sp-12)', fontFamily: 'var(--font-family)' }}>
        <ShieldAlert size={48} style={{ color: 'var(--status-error)', marginBottom: 'var(--sp-4)', display: 'inline-block' }} />
        <h3>Product Not Found</h3>
        <p style={{ color: 'var(--text-secondary)' }}>The requested merchandise listing ID does not exist in your catalog.</p>
        <Button onClick={() => router.push('/vendor/products')} style={{ marginTop: 'var(--sp-4)' }}>Back to Catalog</Button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Navigation action bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          onClick={() => router.push('/vendor/products')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}
        >
          <ArrowLeft size={14} /> Back to Catalog
        </button>
        <Button onClick={() => router.push(`/vendor/products/${product.id}/edit`)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Edit3 size={14} /> Edit SKU Details
        </Button>
      </div>

      {/* Main product display */}
      <div style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--sp-8)',
        boxShadow: 'var(--shadow-sm)',
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        gap: 'var(--sp-8)'
      }}>
        {/* Left: Image mock */}
        <div style={{
          height: '320px',
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '72px',
          border: '1px solid var(--border-color)'
        }}>
          📦
        </div>

        {/* Right: Info details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          <div>
            <span style={{
              padding: '2px 8px',
              borderRadius: '99px',
              fontSize: '9px',
              fontWeight: 'bold',
              backgroundColor: product.approvalStatus === 'APPROVED' ? 'var(--status-success-light)' : product.approvalStatus === 'PENDING' ? 'var(--status-warning-light)' : 'var(--status-error-light)',
              color: product.approvalStatus === 'APPROVED' ? 'var(--status-success)' : product.approvalStatus === 'PENDING' ? 'var(--status-warning)' : 'var(--status-error)'
            }}>
              {product.approvalStatus}
            </span>
            <h1 style={{ fontSize: 'var(--fs-xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginTop: '8px', marginBottom: 0 }}>
              {product.name}
            </h1>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>SKU: {product.sku}</span>
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: 'var(--sp-3) 0' }}>
            <span style={{ fontSize: 'var(--fs-lg)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
              ${product.price.toFixed(2)}
            </span>
          </div>

          <div>
            <h5 style={{ margin: '0 0 var(--sp-1) 0', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>Specifications</h5>
            <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', lineHeight: '1.5', margin: 0 }}>
              {product.description || 'No detailed specifications provided for this listing.'}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
            <div>
              <span style={{ fontSize: '9px', color: 'var(--text-muted)', display: 'block' }}>Category</span>
              <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold' }}>{product.category}</span>
            </div>
            <div>
              <span style={{ fontSize: '9px', color: 'var(--text-muted)', display: 'block' }}>Manufacturer</span>
              <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold' }}>{product.brand}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
