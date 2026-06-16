'use client';

import React, { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Store, User, CreditCard, ShieldAlert } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function AdminVendorDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const vendorId = resolvedParams.id;
  const router = useRouter();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [plan, setPlan] = useState<'FREE' | 'GROWTH' | 'ENTERPRISE'>('FREE');
  const [status, setStatus] = useState<'ACTIVE' | 'SUSPENDED'>('ACTIVE');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Fetch Vendor Detail
  const { data: vendorData, isLoading } = useQuery({
    queryKey: ['adminVendorDetail', vendorId],
    queryFn: () => fetch(`/api/admin/vendors?id=${vendorId}`).then((res) => res.json()),
  });

  React.useEffect(() => {
    if (vendorData?.vendor) {
      setName(vendorData.vendor.name || '');
      setPlan(vendorData.vendor.plan || 'FREE');
      setStatus(vendorData.vendor.status || 'ACTIVE');
    }
  }, [vendorData]);

  // Update Vendor Mutation
  const updateVendorMutation = useMutation({
    mutationFn: (body: any) =>
      fetch('/api/admin/vendors', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminVendorDetail', vendorId] });
      queryClient.invalidateQueries({ queryKey: ['adminVendors'] });
      setSuccessMsg('Seller organization profile saved.');
      setTimeout(() => setSuccessMsg(null), 3000);
    },
  });

  const vendor = vendorData?.vendor;

  if (isLoading) {
    return <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Retrieving store credentials...</p>;
  }

  if (!vendor) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--sp-12)' }}>
        <p style={{ color: 'var(--status-error)', fontWeight: 'bold' }}>Store organization not found.</p>
        <Button onClick={() => router.push('/admin/vendors')} style={{ marginTop: 'var(--sp-4)' }}>Back to Hub</Button>
      </div>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateVendorMutation.mutate({
      id: vendorId,
      name,
      plan,
      status
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      <div>
        <button
          onClick={() => router.push('/admin/vendors')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer' }}
        >
          <ArrowLeft size={14} /> Back to Hub
        </button>
      </div>

      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Merchant Profile Management
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Update store properties, subscription billing levels, and access clearances.
        </p>
      </div>

      {successMsg && (
        <div style={{ backgroundColor: 'var(--status-success-light)', border: '1px solid var(--status-success)', color: 'var(--status-success)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-3)', fontSize: 'var(--fs-xs)' }}>
          ✓ {successMsg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 'var(--sp-8)', alignItems: 'start' }}>
        {/* Left Card */}
        <div style={{
          backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-6)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--sp-4)',
          textAlign: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '16px',
            backgroundColor: 'var(--bg-secondary)',
            color: 'var(--primary-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Store size={40} />
          </div>

          <div>
            <h2 style={{ fontSize: 'var(--fs-md)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
              {vendor.name}
            </h2>
            <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' }}>slug: /{vendor.slug}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-1)', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--sp-2)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Owner Email</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{vendor.ownerId?.email || 'N/A'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', borderBottom: '1px solid var(--border-color)', padding: 'var(--sp-2) 0' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Billing Tier</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{vendor.plan}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', padding: 'var(--sp-2) 0' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Status</span>
              <span style={{
                color: vendor.status === 'ACTIVE' ? 'var(--status-success)' : 'var(--status-error)',
                fontWeight: 'bold'
              }}>{vendor.status}</span>
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div style={{
          backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-8)',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-6)', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--sp-2)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Store size={16} /> Store Properties
          </h3>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <Input
              label="Store Brand Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Subscription Plan</label>
                <select
                  value={plan}
                  onChange={(e) => setPlan(e.target.value as any)}
                  style={{
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    fontSize: 'var(--fs-xs)',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)'
                  }}
                >
                  <option value="FREE">FREE TIER</option>
                  <option value="GROWTH">GROWTH TIER</option>
                  <option value="ENTERPRISE">ENTERPRISE TIER</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Access Clearance</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  style={{
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    fontSize: 'var(--fs-xs)',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)'
                  }}
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--sp-4)' }}>
              <Button type="submit" isLoading={updateVendorMutation.isPending}>
                <Save size={16} style={{ marginRight: '8px' }} /> Update Store Settings
              </Button>
            </div>
          </form>

          {/* Owner details panel */}
          {vendor.ownerId && (
            <div style={{ marginTop: 'var(--sp-8)', borderTop: '1px solid var(--border-color)', paddingTop: 'var(--sp-6)' }}>
              <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-4)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <User size={16} /> Owner Account Details
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                <div>
                  <strong>Username:</strong> @{vendor.ownerId.username}
                </div>
                <div>
                  <strong>Email:</strong> {vendor.ownerId.email}
                </div>
                <div>
                  <strong>Name:</strong> {vendor.ownerId.profile?.firstName} {vendor.ownerId.profile?.lastName}
                </div>
                <div>
                  <strong>Account Status:</strong> {vendor.ownerId.status}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
