'use client';

import React, { useState, useEffect } from 'react';
import { useAppStore, MockCoupon } from '@/store/appStore';
import { Tag, Plus } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

export default function VendorCouponsBuilder() {
  const coupons = useAppStore((state) => state.coupons);
  const setCoupons = useAppStore((state) => state.setCoupons);
  const addCoupon = useAppStore((state) => state.addCoupon);

  const [form, setForm] = useState({
    code: '',
    discountType: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED',
    value: '',
    minOrderAmount: '100',
    expiresAt: '2026-12-31',
    usageLimit: '1000'
  });

  const [creatorOpen, setCreatorOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadCoupons = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/vendor/coupons');
      if (res.ok) {
        const data = await res.json();
        setCoupons(data.coupons);
      }
    } catch (error) {
      console.error('Failed to load coupons:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code || !form.value) {
      alert('Please fill out Code and Discount Value!');
      return;
    }

    try {
      const res = await fetch('/api/vendor/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: form.code.toUpperCase().replace(/\s+/g, ''),
          discountType: form.discountType,
          value: Number(form.value),
          minOrderAmount: Number(form.minOrderAmount),
          expiresAt: form.expiresAt,
          usageLimit: Number(form.usageLimit)
        })
      });

      if (res.ok) {
        const data = await res.json();
        addCoupon(data.coupon);
        alert('Promo coupon code registered successfully!');
        setForm({ code: '', discountType: 'PERCENTAGE', value: '', minOrderAmount: '100', expiresAt: '2026-12-31', usageLimit: '1000' });
        setCreatorOpen(false);
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to create coupon code');
      }
    } catch (error) {
      alert('Network error during coupon registration');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', padding: 'var(--sp-4)', fontFamily: 'var(--font-family)' }}>
        <div style={{ height: '32px', width: '240px', backgroundColor: '#E9EBF0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
        <div style={{ height: '200px', backgroundColor: '#E9EBF0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', fontFamily: 'var(--font-family)' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: 0 }}>
            Coupon Campaigns
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Register coupon codes, configure discount parameters, and track checkout activations.
          </p>
        </div>
        <Button onClick={() => setCreatorOpen(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={16} /> Register Code
        </Button>
      </div>

      {/* Main Table */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        <Table
          columns={[
            {
              header: 'Code Name',
              accessor: (row: MockCoupon) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Tag size={16} style={{ color: 'var(--primary-color)' }} />
                  <span style={{ fontWeight: 'bold', fontFamily: 'var(--font-mono)', fontSize: 'var(--fs-xs)' }}>{row.code}</span>
                </div>
              ),
              key: 'code'
            },
            {
              header: 'Discount Ratio',
              accessor: (row: MockCoupon) => row.discountType === 'PERCENTAGE' ? `${row.value}% Off` : `$${row.value} Off`,
              key: 'value'
            },
            { header: 'Minimum Basket ($)', accessor: (row: MockCoupon) => `$${row.minOrderAmount}`, key: 'min' },
            { header: 'Expires', accessor: 'expiresAt', key: 'expires' },
            { header: 'Usage Activations', accessor: (row: MockCoupon) => `${row.usedCount} / ${row.usageLimit}`, key: 'usage' }
          ]}
          data={coupons}
        />
      </div>

      {/* Creator Overlay Drawer modal */}
      {creatorOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(18, 18, 23, 0.4)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 200
        }} onClick={() => setCreatorOpen(false)}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-xl)',
            width: '100%',
            maxWidth: '420px',
            padding: 'var(--sp-6)'
          }} onClick={(e) => e.stopPropagation()}>
            <h4 style={{ margin: '0 0 var(--sp-4) 0', fontSize: 'var(--fs-sm)', fontWeight: 'bold' }}>Register Promo Coupon</h4>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
              <Input
                label="Coupon Code String"
                placeholder="e.g. EXTRA50"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                required
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Discount Type</label>
                <select
                  value={form.discountType}
                  onChange={(e) => setForm({ ...form, discountType: e.target.value as any })}
                  style={{
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    fontSize: 'var(--fs-xs)',
                    backgroundColor: '#FFFFFF',
                    color: 'var(--text-primary)'
                  }}
                >
                  <option value="PERCENTAGE">PERCENTAGE (%)</option>
                  <option value="FIXED">FIXED VALUE ($)</option>
                </select>
              </div>

              <Input
                label="Discount Value"
                type="number"
                placeholder="20"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                required
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
                <Input
                  label="Min Basket Amount ($)"
                  type="number"
                  value={form.minOrderAmount}
                  onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                />
                <Input
                  label="Expires At"
                  type="date"
                  value={form.expiresAt}
                  onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                />
              </div>

              <Input
                label="Limit Count Allowed"
                type="number"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-2)', marginTop: 'var(--sp-2)' }}>
                <Button variant="secondary" onClick={() => setCreatorOpen(false)}>Cancel</Button>
                <Button type="submit">Publish Promo</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
