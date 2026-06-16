'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Trash, Package, Save } from 'lucide-react';
import Input from '@/components/ui/Input/Input';
import Button from '@/components/ui/Button/Button';

interface VariantInput {
  sku: string;
  price: string;
  compareAtPrice: string;
  color: string;
  size: string;
}

export default function AdminCreateProductPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [brandName, setBrandName] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  // Variants management state
  const [variants, setVariants] = useState<VariantInput[]>([
    { sku: '', price: '', compareAtPrice: '', color: '', size: '' }
  ]);

  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Fetch Brands and Categories to assist user select
  const { data: brandsData } = useQuery({
    queryKey: ['adminBrands'],
    queryFn: () => fetch('/api/admin/brands').then((res) => res.json()),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: () => fetch('/api/admin/categories').then((res) => res.json()),
  });

  const createProductMutation = useMutation({
    mutationFn: (body: any) =>
      fetch('/api/catalog/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(async (res) => {
        if (!res.ok) {
          const errBody = await res.json();
          throw new Error(errBody.error || 'Failed to submit product');
        }
        return res.json();
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['adminAnalytics'] });
      setSuccess(true);
      setServerError(null);
      setTimeout(() => {
        router.push('/admin/products');
      }, 2000);
    },
    onError: (err: any) => {
      setServerError(err.message);
      setSuccess(false);
    }
  });

  const handleAddVariant = () => {
    setVariants((prev) => [...prev, { sku: '', price: '', compareAtPrice: '', color: '', size: '' }]);
  };

  const handleRemoveVariant = (index: number) => {
    if (variants.length === 1) return;
    setVariants((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleVariantChange = (index: number, field: keyof VariantInput, value: string) => {
    setVariants((prev) =>
      prev.map((v, idx) => (idx === index ? { ...v, [field]: value } : v))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description || !brandName || !categoryName) {
      setServerError('Please fill in all required fields.');
      return;
    }

    // Format variants payload
    const formattedVariants = variants.map((v) => ({
      sku: v.sku || undefined,
      price: Number(v.price) || 0,
      compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
      attributes: {
        ...(v.color ? { color: v.color } : {}),
        ...(v.size ? { size: v.size } : {}),
      }
    }));

    createProductMutation.mutate({
      name,
      description,
      brandName,
      categoryName,
      variants: formattedVariants,
      seoTitle: seoTitle || undefined,
      seoDescription: seoDescription || undefined,
    });
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      <div>
        <button
          onClick={() => router.push('/admin/products')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer' }}
        >
          <ArrowLeft size={14} /> Back to Catalog
        </button>
      </div>

      <div>
        <h1 style={{ fontSize: 'var(--fs-xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Create Catalog Product
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Publish new items directly to the database. These will be automatically approved.
        </p>
      </div>

      {success && (
        <div style={{ backgroundColor: 'var(--status-success-light)', border: '1px solid var(--status-success)', color: 'var(--status-success)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-3)', fontSize: 'var(--fs-xs)', textAlign: 'center' }}>
          Product added to catalog! Redirecting...
        </div>
      )}

      {serverError && (
        <div style={{ backgroundColor: 'var(--status-error-light)', border: '1px solid var(--status-error)', color: 'var(--status-error)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-3)', fontSize: 'var(--fs-xs)', textAlign: 'center' }}>
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
        {/* Core details */}
        <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-8)', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--sp-2)' }}>
            Core Information
          </h3>

          <Input
            label="Product Title"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Hyperion Core Processing Module"
            required
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Product Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Describe full capabilities, material sheets, and logistics..."
              required
              style={{
                width: '100%',
                padding: 'var(--sp-2) var(--sp-3)',
                fontSize: 'var(--fs-xs)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontFamily: 'inherit',
                outline: 'none'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Catalog Category</label>
              <input
                list="categories-list"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g. Hardware Accessories"
                required
                style={{
                  padding: '10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  fontSize: 'var(--fs-xs)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
              <datalist id="categories-list">
                {(categoriesData?.categories || []).map((cat: any) => (
                  <option key={cat._id} value={cat.name} />
                ))}
              </datalist>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Verified Brand</label>
              <input
                list="brands-list"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="e.g. Apex Robotics"
                required
                style={{
                  padding: '10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  fontSize: 'var(--fs-xs)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
              <datalist id="brands-list">
                {(brandsData?.brands || []).map((b: any) => (
                  <option key={b._id} value={b.name} />
                ))}
              </datalist>
            </div>
          </div>
        </div>

        {/* Dynamic variations block */}
        <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-8)', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--sp-2)' }}>
            <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
              Stock Variants
            </h3>
            <button
              type="button"
              onClick={handleAddVariant}
              style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--primary-color)', fontWeight: 'bold', cursor: 'pointer' }}
            >
              <Plus size={12} /> Add Variation
            </button>
          </div>

          {variants.map((variant, index) => (
            <div key={index} style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr) 40px',
              gap: 'var(--sp-2)',
              alignItems: 'flex-end',
              borderBottom: index < variants.length - 1 ? '1px solid var(--border-color)' : 'none',
              paddingBottom: index < variants.length - 1 ? 'var(--sp-4)' : 0
            }}>
              <Input
                label="SKU (Optional)"
                value={variant.sku}
                placeholder="SKU code"
                onChange={(e) => handleVariantChange(index, 'sku', e.target.value)}
              />
              <Input
                label="Price ($)"
                value={variant.price}
                type="number"
                placeholder="0.00"
                required
                onChange={(e) => handleVariantChange(index, 'price', e.target.value)}
              />
              <Input
                label="Compare Price"
                value={variant.compareAtPrice}
                type="number"
                placeholder="Original price"
                onChange={(e) => handleVariantChange(index, 'compareAtPrice', e.target.value)}
              />
              <Input
                label="Color"
                value={variant.color}
                placeholder="e.g. Silver"
                onChange={(e) => handleVariantChange(index, 'color', e.target.value)}
              />
              <Input
                label="Size"
                value={variant.size}
                placeholder="e.g. L"
                onChange={(e) => handleVariantChange(index, 'size', e.target.value)}
              />
              <button
                type="button"
                onClick={() => handleRemoveVariant(index)}
                disabled={variants.length === 1}
                style={{
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--status-error)',
                  cursor: variants.length === 1 ? 'not-allowed' : 'pointer',
                  opacity: variants.length === 1 ? 0.4 : 1
                }}
              >
                <Trash size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* SEO Optional info */}
        <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-8)', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--sp-2)' }}>
            Search Engine Optimization (Optional)
          </h3>
          <Input
            label="SEO Page Title"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            placeholder="Meta tag title override..."
          />
          <Input
            label="SEO Meta Description"
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            placeholder="Search result snippet summary..."
          />
        </div>

        {/* Submit */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button type="submit" isLoading={createProductMutation.isPending} size="lg">
            <Save size={16} style={{ marginRight: '8px' }} /> Publish Product Catalog Item
          </Button>
        </div>
      </form>
    </div>
  );
}
