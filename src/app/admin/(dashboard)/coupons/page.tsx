'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash, Ticket, Save } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

export default function AdminCouponsPage() {
  const queryClient = useQueryClient();
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');
  const [value, setValue] = useState('');
  const [minOrder, setMinOrder] = useState('');
  const [usageLimit, setUsageLimit] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);

  // Fetch Coupons
  const { data: couponsData, isLoading } = useQuery({
    queryKey: ['adminCoupons'],
    queryFn: () => fetch('/api/admin/coupons').then((res) => res.json()),
  });

  // Create Coupon Mutation
  const createCouponMutation = useMutation({
    mutationFn: (body: any) =>
      fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(async (res) => {
        if (!res.ok) {
          const errBody = await res.json();
          throw new Error(errBody.error || 'Failed to create coupon');
        }
        return res.json();
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCoupons'] });
      setCode('');
      setValue('');
      setMinOrder('');
      setUsageLimit('');
      setExpiresAt('');
      setServerError(null);
    },
    onError: (err: any) => {
      setServerError(err.message);
    }
  });

  // Delete Coupon Mutation
  const deleteCouponMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/coupons?id=${id}`, { method: 'DELETE' }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCoupons'] });
    },
  });

  const coupons = couponsData?.coupons || [];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !value) return;

    createCouponMutation.mutate({
      code,
      discountType,
      value: Number(value),
      minOrderAmount: minOrder ? Number(minOrder) : undefined,
      usageLimit: usageLimit ? Number(usageLimit) : undefined,
      expiresAt: expiresAt || undefined,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Coupon Code Registry
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Manage marketing campaigns, register discount codes, and enforce minimum subtotal rules.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--sp-8)', alignItems: 'start' }}>
        {/* Coupons list */}
        <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
          {isLoading ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Reading campaign details...</p>
          ) : (
            <Table
              columns={[
                {
                  header: 'Coupon Code',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: 'var(--fs-xs)', color: 'var(--text-primary)' }}>
                      <Ticket size={14} color="var(--primary-color)" />
                      <code>{row.code}</code>
                    </div>
                  ),
                  key: 'code'
                },
                {
                  header: 'Discount Value',
                  accessor: (row: any) => row.discountType === 'PERCENTAGE' ? `${row.value}% OFF` : `$${row.value} OFF`,
                  key: 'value'
                },
                {
                  header: 'Minimum Order',
                  accessor: (row: any) => `$${Number(row.minOrderAmount || 0).toFixed(2)}`,
                  key: 'minOrder'
                },
                {
                  header: 'Usage Ledger',
                  accessor: (row: any) => `${row.usedCount || 0} / ${row.usageLimit || '∞'} times`,
                  key: 'usage'
                },
                {
                  header: 'Expiration',
                  accessor: (row: any) => new Date(row.expiresAt).toLocaleDateString(),
                  key: 'expiresAt'
                },
                {
                  header: 'Actions',
                  accessor: (row: any) => (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        if (confirm('Permanently delete discount coupon code?')) {
                          deleteCouponMutation.mutate(row._id);
                        }
                      }}
                    >
                      <Trash size={12} />
                    </Button>
                  ),
                  key: 'actions'
                }
              ]}
              data={coupons}
              emptyMessage="No promotional coupons seeded."
            />
          )}
        </div>

        {/* Quick create form */}
        <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-4)' }}>
            Register New Coupon
          </h3>

          {serverError && (
            <div style={{ backgroundColor: 'var(--status-error-light)', border: '1px solid var(--status-error)', color: 'var(--status-error)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-2)', fontSize: 'var(--fs-xs)', marginBottom: 'var(--sp-3)', textAlign: 'center' }}>
              {serverError}
            </div>
          )}

          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <Input
              label="Promotional Code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. SUMMER50"
              required
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Discount Structure</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as any)}
                style={{
                  padding: '10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  fontSize: 'var(--fs-xs)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)'
                }}
              >
                <option value="PERCENTAGE">PERCENTAGE (%)</option>
                <option value="FIXED">FIXED AMOUNT ($)</option>
              </select>
            </div>

            <Input
              label="Discount Value"
              value={value}
              type="number"
              placeholder="e.g. 15"
              required
            />

            <Input
              label="Min Order Amount ($)"
              value={minOrder}
              type="number"
              placeholder="e.g. 100"
            />

            <Input
              label="Usage Limit count"
              value={usageLimit}
              type="number"
              placeholder="e.g. 250"
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Expiration Date</label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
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
            </div>

            <Button type="submit" isLoading={createCouponMutation.isPending}>
              <Plus size={14} style={{ marginRight: '6px' }} /> Register Coupon
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
