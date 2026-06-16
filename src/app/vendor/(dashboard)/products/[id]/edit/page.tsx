'use client';

import React, { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAppStore, MockProduct } from '@/store/appStore';
import { ArrowLeft, Save, ShieldAlert } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';

export default function VendorProductEdit() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const products = useAppStore((state) => state.products);
  const updateProduct = useAppStore((state) => state.updateProduct);
  const product = products.find((p) => p.id === id);

  const [form, setForm] = useState({
    name: product?.name || '',
    price: product?.price ? String(product.price) : '',
    sku: product?.sku || '',
    description: product?.description || '',
    brand: product?.brand || 'Nova Corp',
    category: product?.category || 'Electronics'
  });

  if (!product) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--sp-12)' }}>
        <ShieldAlert size={48} style={{ color: 'var(--status-error)', marginBottom: 'var(--sp-4)' }} />
        <h3>Product Not Found</h3>
        <p style={{ color: 'var(--text-secondary)' }}>The requested merchandise listing ID does not exist in your catalog.</p>
        <Button onClick={() => router.push('/vendor/products')} style={{ marginTop: 'var(--sp-4)' }}>Back to Catalog</Button>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.sku) {
      alert('Please fill out Name, Price, and SKU.');
      return;
    }

    try {
      const res = await fetch(`/api/vendor/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          price: Number(form.price),
          sku: form.sku,
          description: form.description,
          brand: form.brand,
          category: form.category
        })
      });

      if (res.ok) {
        updateProduct(product.id, {
          name: form.name,
          price: Number(form.price),
          sku: form.sku,
          description: form.description,
          brand: form.brand,
          category: form.category
        });
        alert('Product details updated successfully!');
        router.push(`/vendor/products/${product.id}`);
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to update product details');
      }
    } catch (error) {
      alert('Network error during product update');
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Navigation action bar */}
      <div>
        <button
          onClick={() => router.push(`/vendor/products/${product.id}`)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}
        >
          <ArrowLeft size={14} /> Back to Preview
        </button>
      </div>

      {/* Title */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Edit Catalog SKU
        </h1>
        <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
          Modify display parameters, specifications, and values. Saving will preserve changes.
        </p>
      </div>

      {/* Edit Form box */}
      <div style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--sp-8)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          <Input
            label="Product Display Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
            <Input
              label="Pricing Value ($)"
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
            <Input
              label="SKU Identifier"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
            <Input
              label="Brand Manufacturer"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                style={{
                  padding: '10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  fontSize: 'var(--fs-xs)',
                  backgroundColor: '#FFFFFF',
                  color: 'var(--text-primary)'
                }}
              >
                <option value="Electronics">Electronics</option>
                <option value="Apparel">Apparel</option>
                <option value="Software">Software</option>
                <option value="Hardware">Hardware</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Specifications</label>
            <textarea
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                fontSize: 'var(--fs-xs)',
                backgroundColor: '#FFFFFF',
                color: 'var(--text-primary)',
                outline: 'none',
                fontFamily: 'var(--font-family)',
                resize: 'vertical'
              }}
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-2)', marginTop: 'var(--sp-2)' }}>
            <Button variant="secondary" onClick={() => router.push(`/vendor/products/${product.id}`)}>Cancel</Button>
            <Button type="submit" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Save size={14} /> Save Changes</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
