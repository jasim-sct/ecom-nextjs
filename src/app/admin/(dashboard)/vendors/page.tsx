'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  Store, 
  Trash, 
  Eye,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  Plus
} from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Table from '@/components/ui/Table/Table';
import Input from '@/components/ui/Input/Input';

export default function AdminVendorsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [plan, setPlan] = useState('');
  const [status, setStatus] = useState('');

  // Fetch Vendors
  const { data: vendorsData, isLoading } = useQuery({
    queryKey: ['adminVendors', search, plan, status],
    queryFn: () => fetch(`/api/admin/vendors?search=${search}&plan=${plan}&status=${status}`).then((res) => res.json()),
  });

  // Update Vendor status/plan Mutation
  const updateVendorMutation = useMutation({
    mutationFn: (body: { id: string; status?: 'ACTIVE' | 'SUSPENDED'; plan?: 'FREE' | 'GROWTH' | 'ENTERPRISE' }) =>
      fetch('/api/admin/vendors', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminVendors'] });
      queryClient.invalidateQueries({ queryKey: ['adminAnalytics'] });
    },
  });

  // Delete Vendor Mutation
  const deleteVendorMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/vendors?id=${id}`, { method: 'DELETE' }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminVendors'] });
      queryClient.invalidateQueries({ queryKey: ['adminAnalytics'] });
    },
  });

  const vendors = vendorsData?.vendors || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--sp-4)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
            Vendor Hub
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Moderate seller organizations, audit subscription tiers, and control merchant store statuses.
          </p>
        </div>
        <Button onClick={() => router.push('/admin/vendors/create')} style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
          <Plus size={16} /> Register Vendor
        </Button>
      </div>

      {/* Filter Matrix */}
      <div style={{
        display: 'flex',
        gap: 'var(--sp-4)',
        backgroundColor: 'var(--bg-primary)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-sm)',
        padding: 'var(--sp-4)',
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <Input
            placeholder="Search by store name or slug..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '36px' }}
          />
          <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        </div>

        <div style={{ display: 'flex', gap: 'var(--sp-2)', alignItems: 'center' }}>
          <SlidersHorizontal size={14} style={{ color: 'var(--text-muted)' }} />
          
          <select
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              fontSize: 'var(--fs-xs)',
              backgroundColor: 'var(--bg-primary)',
              color: 'var(--text-primary)'
            }}
          >
            <option value="">All Tiers</option>
            <option value="FREE">FREE</option>
            <option value="GROWTH">GROWTH</option>
            <option value="ENTERPRISE">ENTERPRISE</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              fontSize: 'var(--fs-xs)',
              backgroundColor: 'var(--bg-primary)',
              color: 'var(--text-primary)'
            }}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="SUSPENDED">SUSPENDED</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        {isLoading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)', textAlign: 'center', padding: 'var(--sp-12)' }}>
            Retrieving merchant directory...
          </p>
        ) : (
          <Table
            columns={[
              {
                header: 'Store',
                accessor: (row: any) => (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--primary-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Store size={16} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 'var(--fw-semibold)', color: 'var(--text-primary)', fontSize: 'var(--fs-xs)' }}>
                        {row.name}
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
                        slug: /{row.slug}
                      </span>
                    </div>
                  </div>
                ),
                key: 'store'
              },
              {
                header: 'Owner Account',
                accessor: (row: any) => (
                  <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                    {row.ownerId?.email || 'System Owner'}
                  </span>
                ),
                key: 'owner'
              },
              {
                header: 'Plan Tier',
                accessor: (row: any) => (
                  <select
                    value={row.plan}
                    onChange={(e) => updateVendorMutation.mutate({ id: row._id, plan: e.target.value as any })}
                    style={{
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-xs)',
                      border: '1px solid var(--border-color)',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      backgroundColor: 'var(--bg-primary)',
                      color: 'var(--text-primary)'
                    }}
                  >
                    <option value="FREE">FREE</option>
                    <option value="GROWTH">GROWTH</option>
                    <option value="ENTERPRISE">ENTERPRISE</option>
                  </select>
                ),
                key: 'plan'
              },
              {
                header: 'Status',
                accessor: (row: any) => (
                  <span style={{
                    padding: '2px 8px',
                    borderRadius: '99px',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    backgroundColor: row.status === 'ACTIVE' ? 'var(--status-success-light)' : 'var(--status-error-light)',
                    color: row.status === 'ACTIVE' ? 'var(--status-success)' : 'var(--status-error)'
                  }}>
                    {row.status}
                  </span>
                ),
                key: 'status'
              },
              {
                header: 'Actions',
                accessor: (row: any) => (
                  <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => router.push(`/admin/vendors/${row._id}`)}
                      aria-label="View Vendor Details"
                    >
                      <Eye size={14} />
                    </Button>

                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => updateVendorMutation.mutate({
                        id: row._id,
                        status: row.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'
                      })}
                    >
                      {row.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                    </Button>

                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        if (confirm('Permanently delete seller organization? This will disconnect all their products.')) {
                          deleteVendorMutation.mutate(row._id);
                        }
                      }}
                    >
                      <Trash size={14} />
                    </Button>
                  </div>
                ),
                key: 'actions'
              }
            ]}
            data={vendors}
            emptyMessage="No merchant organizations match filter parameters."
          />
        )}
      </div>
    </div>
  );
}
