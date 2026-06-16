'use client';

import React, { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Package, Check, ShieldAlert } from 'lucide-react';
import Button from '@/components/ui/Button/Button';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function AdminProductDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const productId = resolvedParams.id;
  const router = useRouter();
  const queryClient = useQueryClient();

  const [approvalStatus, setApprovalStatus] = useState<'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Fetch Product Details
  const { data: productData, isLoading } = useQuery({
    queryKey: ['adminProductDetail', productId],
    queryFn: () => fetch(`/api/admin/products?id=${productId}`).then((res) => res.json()),
  });

  React.useEffect(() => {
    if (productData?.product) {
      setApprovalStatus(productData.product.approvalStatus || 'PENDING');
    }
  }, [productData]);

  // Update Status Mutation
  const moderateProductMutation = useMutation({
    mutationFn: (body: { id: string; approvalStatus: 'APPROVED' | 'REJECTED' | 'PENDING' }) =>
      fetch('/api/admin/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProductDetail', productId] });
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      setSuccessMsg('Product verification state updated.');
      setTimeout(() => setSuccessMsg(null), 3000);
    },
  });

  const product = productData?.product;

  if (isLoading) {
    return <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Retrieving listing specifications...</p>;
  }

  if (!product) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--sp-12)' }}>
        <p style={{ color: 'var(--status-error)', fontWeight: 'bold' }}>Product catalog listing not found.</p>
        <Button onClick={() => router.push('/admin/products')} style={{ marginTop: 'var(--sp-4)' }}>Back to Catalog</Button>
      </div>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    moderateProductMutation.mutate({
      id: productId,
      approvalStatus
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      <div>
        <button
          onClick={() => router.push('/admin/products')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer' }}
        >
          <ArrowLeft size={14} /> Back to Catalog
        </button>
      </div>

      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Product Information & Moderation
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Review catalog specifications, stock variants, and update approval verification queues.
        </p>
      </div>

      {successMsg && (
        <div style={{ backgroundColor: 'var(--status-success-light)', border: '1px solid var(--status-success)', color: 'var(--status-success)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-3)', fontSize: 'var(--fs-xs)' }}>
          ✓ {successMsg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 'var(--sp-8)', alignItems: 'start' }}>
        {/* Verification Status Card */}
        <div style={{
          backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-6)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--sp-4)',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--primary-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Package size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: 'var(--fs-xs)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
                Verification Queue
              </h2>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Status: {product.approvalStatus}</span>
            </div>
          </div>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Moderation Status</label>
              <select
                value={approvalStatus}
                onChange={(e) => setApprovalStatus(e.target.value as any)}
                style={{
                  padding: '10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  fontSize: 'var(--fs-xs)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)'
                }}
              >
                <option value="PENDING">PENDING MODERATION</option>
                <option value="APPROVED">APPROVED (LIVE ON SITE)</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>

            <Button type="submit" isLoading={moderateProductMutation.isPending}>
              <Check size={14} style={{ marginRight: '6px' }} /> Update Verification
            </Button>
          </form>
        </div>

        {/* Specifications detail card */}
        <div style={{
          backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-8)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--sp-6)'
        }}>
          <div>
            <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: '4px' }}>
              Product Details
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)', fontSize: 'var(--fs-xs)', marginTop: 'var(--sp-4)' }}>
              <div>
                <strong>Name:</strong> {product.name}
              </div>
              <div>
                <strong>Slug:</strong> /{product.slug}
              </div>
              <div>
                <strong>Brand:</strong> {product.brandId?.name || 'Generic'}
              </div>
              <div>
                <strong>Category:</strong> {product.categoryId?.name || 'Uncategorized'}
              </div>
            </div>
            <div style={{ fontSize: 'var(--fs-xs)', marginTop: 'var(--sp-4)' }}>
              <strong>Description:</strong>
              <p style={{ color: 'var(--text-secondary)', marginTop: '4px', lineHeight: '1.5' }}>{product.description}</p>
            </div>
          </div>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 'var(--sp-6)' }}>
              <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-4)' }}>
                Stock Variations ({product.variants.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
                {product.variants.map((v: any, idx: number) => (
                  <div
                    key={idx}
                    style={{
                      padding: 'var(--sp-4)',
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: 'var(--sp-2)',
                      fontSize: 'var(--fs-xs)'
                    }}
                  >
                    <div>
                      <strong>SKU:</strong> <code style={{ color: 'var(--primary-color)' }}>{v.sku}</code>
                    </div>
                    <div>
                      <strong>Price:</strong> ${Number(v.price).toFixed(2)}
                    </div>
                    <div>
                      <strong>Compare Price:</strong> {v.compareAtPrice ? `$${Number(v.compareAtPrice).toFixed(2)}` : 'N/A'}
                    </div>
                    <div>
                      <strong>Attributes:</strong> {Object.keys(v.attributes || {}).length > 0 ? JSON.stringify(v.attributes) : 'None'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
