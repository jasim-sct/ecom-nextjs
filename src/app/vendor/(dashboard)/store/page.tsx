'use client';

import React, { useState, useEffect } from 'react';
import Input from '@/components/ui/Input/Input';
import Button from '@/components/ui/Button/Button';
import { Camera, Save } from 'lucide-react';

export default function VendorStoreManagement() {
  const [form, setForm] = useState({
    storeName: '',
    description: '',
    email: '',
    phone: '',
    logoUrl: '🏬',
    bannerUrl: '',
    shippingPolicy: '',
    returnPolicy: ''
  });

  const [loading, setLoading] = useState(true);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        const res = await fetch('/api/vendor/profile');
        if (res.ok) {
          const data = await res.json();
          const p = data.profile;
          setForm({
            storeName: p.storeName || '',
            description: p.description || '',
            email: p.email || '',
            phone: p.phone || '',
            logoUrl: p.logoUrl || '🏬',
            bannerUrl: p.bannerUrl || '',
            shippingPolicy: p.shippingPolicy || '',
            returnPolicy: p.returnPolicy || ''
          });
        }
      } catch (err) {
        console.error('Failed to load store profile:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/vendor/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        alert('Store profile modifications saved successfully!');
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save profile changes');
      }
    } catch (err) {
      alert('Network error while saving profile');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', padding: 'var(--sp-4)', fontFamily: 'var(--font-family)' }}>
        <div style={{ height: '32px', width: '240px', backgroundColor: '#E9EBF0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
        <div style={{ height: '300px', backgroundColor: '#E9EBF0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', fontFamily: 'var(--font-family)' }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Store Profile
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Customize your merchant storefront details, branding graphics, and customer policies.
        </p>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
        {/* Branding graphics card */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-6)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--sp-4)'
        }}>
          <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: 0 }}>
            Branding Assets
          </h4>

          {/* Banner uploader box */}
          <div style={{
            height: '140px',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-md)',
            border: '1px dashed var(--border-color)',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            overflow: 'hidden'
          }}>
            {bannerPreview || form.bannerUrl ? (
              <img src={bannerPreview || form.bannerUrl} alt="Store Banner" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)' }}>
                <Camera size={20} />
                <span style={{ fontSize: '10px' }}>Upload Store Cover Banner (Recommended: 1200x400)</span>
              </div>
            )}
            <input 
              type="file" 
              accept="image/*" 
              style={{ position: 'absolute', opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }}
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  setBannerPreview(URL.createObjectURL(e.target.files[0]));
                  // Future: upload image file to api
                }
              }}
            />
          </div>

          {/* Logo uploader row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-4)' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--primary-muted)',
              color: 'var(--primary-color)',
              fontSize: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--border-color)',
              position: 'relative',
              cursor: 'pointer',
              overflow: 'hidden'
            }}>
              {logoPreview ? (
                <img src={logoPreview} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span>{form.logoUrl}</span>
              )}
              <input 
                type="file" 
                accept="image/*" 
                style={{ position: 'absolute', opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }}
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    setLogoPreview(URL.createObjectURL(e.target.files[0]));
                  }
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--text-primary)' }}>Storefront Logo</span>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Square icon formats up to 2MB (PNG, JPG, SVG)</span>
            </div>
          </div>
        </div>

        {/* Basic Store info card */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-6)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--sp-4)'
        }}>
          <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: 0 }}>
            Store Information
          </h4>

          <Input 
            label="Merchant Storefront Name" 
            value={form.storeName} 
            onChange={(e) => setForm({ ...form, storeName: e.target.value })} 
            required 
          />

          <div>
            <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              Store Description
            </label>
            <textarea
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                fontSize: 'var(--fs-xs)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                outline: 'none',
                fontFamily: 'var(--font-family)',
                resize: 'vertical'
              }}
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
            <Input 
              label="Contact Support Email" 
              type="email" 
              value={form.email} 
              onChange={(e) => setForm({ ...form, email: e.target.value })} 
              required 
            />
            <Input 
              label="Contact Support Phone" 
              value={form.phone} 
              onChange={(e) => setForm({ ...form, phone: e.target.value })} 
              required 
            />
          </div>
        </div>

        {/* Policies info card */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-6)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--sp-4)'
        }}>
          <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: 0 }}>
            Operational Policies
          </h4>

          <div>
            <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              Shipping Policy
            </label>
            <textarea
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                fontSize: 'var(--fs-xs)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                outline: 'none',
                fontFamily: 'var(--font-family)',
                resize: 'vertical'
              }}
              rows={3}
              value={form.shippingPolicy}
              onChange={(e) => setForm({ ...form, shippingPolicy: e.target.value })}
              required
            />
          </div>

          <div>
            <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              Return & Refund Policy
            </label>
            <textarea
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                fontSize: 'var(--fs-xs)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                outline: 'none',
                fontFamily: 'var(--font-family)',
                resize: 'vertical'
              }}
              rows={3}
              value={form.returnPolicy}
              onChange={(e) => setForm({ ...form, returnPolicy: e.target.value })}
              required
            />
          </div>
        </div>

        {/* Footer save action */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-2)' }}>
          <Button type="submit" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Save size={16} /> Save Profile Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
