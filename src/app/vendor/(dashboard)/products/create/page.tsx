'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore, MockProduct } from '@/store/appStore';
import { ArrowLeft, Check, Sparkles, Image, Save, Eye } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';

export default function VendorCreateProductWizard() {
  const router = useRouter();
  const addProduct = useAppStore((state) => state.addProduct);
  const [currentStep, setCurrentStep] = useState(1);
  const [autoSaveStatus, setAutoSaveStatus] = useState('Draft saved just now');

  const [form, setForm] = useState({
    name: '',
    description: '',
    brand: 'Nova Corp',
    category: 'Electronics',
    price: '',
    compareAtPrice: '',
    sku: '',
    stock: '25',
    weight: '1.2',
    seoTitle: '',
    seoDescription: '',
    variantSize: 'M',
    variantColor: 'Default Space Gray',
    mediaUrl: ''
  });

  const steps = [
    { num: 1, title: 'Basic Info' },
    { num: 2, title: 'Media' },
    { num: 3, title: 'Categories' },
    { num: 4, title: 'Attributes' },
    { num: 5, title: 'Variants' },
    { num: 6, title: 'Pricing' },
    { num: 7, title: 'Inventory' },
    { num: 8, title: 'Shipping' },
    { num: 9, title: 'SEO' },
    { num: 10, title: 'Preview' }
  ];

  const handleNext = () => {
    if (currentStep < 10) {
      setCurrentStep(currentStep + 1);
      setAutoSaveStatus('Draft auto-saving...');
      setTimeout(() => setAutoSaveStatus('Draft saved just now'), 600);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handlePublish = async () => {
    if (!form.name || !form.price || !form.sku) {
      alert('Please fill out Name, Pricing, and SKU before publishing!');
      return;
    }

    try {
      const response = await fetch('/api/vendor/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          brand: form.brand,
          category: form.category,
          price: Number(form.price),
          compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
          sku: form.sku
        })
      });

      if (response.ok) {
        const result = await response.json();
        addProduct(result.product);
        alert('Listing proposal created successfully and submitted for admin moderation!');
        router.push('/vendor/products');
      } else {
        const err = await response.json();
        alert(err.error || 'Failed to submit product');
      }
    } catch (error) {
      alert('Network error occurred during submission');
    }
  };

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Top action header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          onClick={() => router.push('/vendor/products')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}
        >
          <ArrowLeft size={14} /> Back to Catalog
        </button>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{autoSaveStatus}</span>
      </div>

      {/* Title */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>Onboard New Listing Proposal</h1>
        <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>Follow the wizard steps to publish premium merchandise onto the marketplace storefront.</p>
      </div>

      {/* Stepper Progress bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: 'var(--sp-4)',
        overflowX: 'auto',
        gap: 'var(--sp-4)'
      }}>
        {steps.map((s) => {
          const isDone = currentStep > s.num;
          const isCurrent = currentStep === s.num;

          return (
            <div key={s.num} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '60px' }}>
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: isDone ? 'var(--status-success-light)' : isCurrent ? 'var(--primary-color)' : 'var(--bg-secondary)',
                color: isDone ? 'var(--status-success)' : isCurrent ? '#FFFFFF' : 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                fontWeight: 'bold',
                border: isCurrent ? 'none' : '1px solid var(--border-color)',
                marginBottom: '4px'
              }}>
                {isDone ? <Check size={12} /> : s.num}
              </div>
              <span style={{
                fontSize: '9px',
                color: isCurrent ? 'var(--primary-color)' : 'var(--text-secondary)',
                fontWeight: isCurrent ? 'bold' : 'normal',
                whiteSpace: 'nowrap'
              }}>{s.title}</span>
            </div>
          );
        })}
      </div>

      {/* Content Form box */}
      <div style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--sp-8)',
        boxShadow: 'var(--shadow-sm)',
        minHeight: '260px'
      }}>
        {/* Step 1: Basic Info */}
        {currentStep === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-sm)' }}>Step 1: Product Specifications</h4>
            <Input
              label="Listing Display Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. HoloLens Pro MR Glasses"
              required
            />
            <div>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Product Detail Specifications</label>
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
                placeholder="Technical descriptions, material parameters, guarantees..."
              />
            </div>
          </div>
        )}

        {/* Step 2: Media */}
        {currentStep === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-sm)' }}>Step 2: Media Gallery Assets</h4>
            <div style={{
              height: '160px',
              backgroundColor: 'var(--bg-secondary)',
              border: '2px dashed var(--border-color)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-secondary)',
              cursor: 'pointer'
            }}>
              <Image size={24} style={{ marginBottom: '8px' }} />
              <span style={{ fontSize: '11px', fontWeight: 'bold' }}>Drop merchandise photos here or click to browse</span>
              <span style={{ fontSize: '9px', color: 'var(--text-muted)', marginTop: '2px' }}>High-res JPG, PNG, WEBP (Max 5MB)</span>
            </div>
            <Input
              label="Or specify mock Image URL link"
              value={form.mediaUrl}
              onChange={(e) => setForm({ ...form, mediaUrl: e.target.value })}
              placeholder="https://images.unsplash.com/..."
            />
          </div>
        )}

        {/* Step 3: Categories */}
        {currentStep === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-sm)' }}>Step 3: Market Category Routing</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Market Category</label>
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
        )}

        {/* Step 4: Attributes */}
        {currentStep === 4 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-sm)' }}>Step 4: Metadata Attributes</h4>
            <Input
              label="Brand Manufacturer"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
            />
          </div>
        )}

        {/* Step 5: Variants */}
        {currentStep === 5 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-sm)' }}>Step 5: Multi-variant Configurations</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
              <Input
                label="Variant Size SKU"
                value={form.variantSize}
                onChange={(e) => setForm({ ...form, variantSize: e.target.value })}
                placeholder="e.g. M, L, XL or Universal"
              />
              <Input
                label="Variant Color Accent"
                value={form.variantColor}
                onChange={(e) => setForm({ ...form, variantColor: e.target.value })}
                placeholder="e.g. Space Gray, Silver"
              />
            </div>
          </div>
        )}

        {/* Step 6: Pricing */}
        {currentStep === 6 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-sm)' }}>Step 6: Pricing Strategy</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
              <Input
                label="Customer Selling Price ($)"
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="e.g. 850"
                required
              />
              <Input
                label="Manufacturer retail price comparison ($)"
                type="number"
                value={form.compareAtPrice}
                onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                placeholder="e.g. 999"
              />
            </div>
          </div>
        )}

        {/* Step 7: Inventory */}
        {currentStep === 7 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-sm)' }}>Step 7: Warehouse Serial SKU</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
              <Input
                label="Store SKU Serial Code"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="e.g. HOLO-GL-X1"
                required
              />
              <Input
                label="Initial Onboard Stock Count"
                type="number"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </div>
          </div>
        )}

        {/* Step 8: Shipping */}
        {currentStep === 8 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-sm)' }}>Step 8: Shipping Weight & Logistics</h4>
            <Input
              label="Parcel Weight (kg)"
              type="number"
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: e.target.value })}
              placeholder="e.g. 1.2"
            />
          </div>
        )}

        {/* Step 9: SEO */}
        {currentStep === 9 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-sm)' }}>Step 9: Google SEO Metadata</h4>
            <Input
              label="SEO Optimized Title"
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              placeholder="Buy HoloLens Pro - Premium MR Experience"
            />
            <div>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>SEO Search Description snippet</label>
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
                rows={3}
                value={form.seoDescription}
                onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                placeholder="Meta snippet showing on browser search pages..."
              />
            </div>
          </div>
        )}

        {/* Step 10: Preview */}
        {currentStep === 10 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-sm)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={16} style={{ color: 'var(--primary-color)' }} /> Proposal Review Draft
            </h4>
            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: 'var(--sp-4)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div><strong style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Name:</strong> <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold' }}>{form.name || '(Not Specified)'}</span></div>
              <div><strong style={{ fontSize: '11px', color: 'var(--text-muted)' }}>SKU:</strong> <span style={{ fontSize: 'var(--fs-xs)' }}>{form.sku || '(Not Specified)'}</span></div>
              <div><strong style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Price:</strong> <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold' }}>${form.price || '0.00'}</span></div>
              <div><strong style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Category:</strong> <span style={{ fontSize: 'var(--fs-xs)' }}>{form.category}</span></div>
              <div><strong style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Brand:</strong> <span style={{ fontSize: 'var(--fs-xs)' }}>{form.brand}</span></div>
              <div><strong style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Description:</strong> <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>{form.description || 'None'}</p></div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation actions bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--sp-2)' }}>
        <Button variant="secondary" onClick={handleBack} disabled={currentStep === 1}>
          Previous Step
        </Button>
        {currentStep < 10 ? (
          <Button onClick={handleNext}>Next Step</Button>
        ) : (
          <Button onClick={handlePublish}>Submit Listing Proposal</Button>
        )}
      </div>
    </div>
  );
}
