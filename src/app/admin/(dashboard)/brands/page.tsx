'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Plus, Trash, Tag } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

export default function AdminBrandsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [brandName, setBrandName] = useState('');
  const [brandDesc, setBrandDesc] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);

  // Fetch Brands
  const { data: brandsData, isLoading } = useQuery({
    queryKey: ['adminBrands'],
    queryFn: () => fetch('/api/admin/brands').then((res) => res.json()),
  });

  // Create Brand Mutation
  const createBrandMutation = useMutation({
    mutationFn: (body: { name: string; description?: string }) =>
      fetch('/api/admin/brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(async (res) => {
        if (!res.ok) {
          const errBody = await res.json();
          throw new Error(errBody.error || 'Failed to create brand');
        }
        return res.json();
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminBrands'] });
      setBrandName('');
      setBrandDesc('');
      setServerError(null);
    },
    onError: (err: any) => {
      setServerError(err.message);
    }
  });

  // Delete Brand Mutation
  const deleteBrandMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/brands?id=${id}`, { method: 'DELETE' }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminBrands'] });
    },
  });

  const brands = brandsData?.brands || [];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName) return;
    createBrandMutation.mutate({ name: brandName, description: brandDesc });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
            Verified Brands
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Register and manage recognized brand names allowed in the system catalog.
          </p>
        </div>

        <Button onClick={() => router.push('/admin/brands/create')}>
          <Plus size={14} style={{ marginRight: '6px' }} /> Register Brand
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--sp-8)', alignItems: 'start' }}>
        {/* Brands Table */}
        <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
          {isLoading ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Fetching brand matrix...</p>
          ) : (
            <Table
              columns={[
                {
                  header: 'Brand Name',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: 'var(--fs-xs)', color: 'var(--text-primary)' }}>
                      <Tag size={14} color="var(--primary-color)" />
                      {row.name}
                    </div>
                  ),
                  key: 'name'
                },
                { header: 'SEO Slug', accessor: 'slug', key: 'slug' },
                { header: 'Description', accessor: 'description', key: 'description' },
                {
                  header: 'Delete',
                  accessor: (row: any) => (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        if (confirm('Permanently delete brand from database?')) {
                          deleteBrandMutation.mutate(row._id);
                        }
                      }}
                    >
                      <Trash size={12} />
                    </Button>
                  ),
                  key: 'actions'
                }
              ]}
              data={brands}
              emptyMessage="No brands created yet."
            />
          )}
        </div>

        {/* Quick Add Form */}
        <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-4)' }}>
            Register New Brand
          </h3>

          {serverError && (
            <div style={{ backgroundColor: 'var(--status-error-light)', border: '1px solid var(--status-error)', color: 'var(--status-error)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-2)', fontSize: 'var(--fs-xs)', marginBottom: 'var(--sp-3)', textAlign: 'center' }}>
              {serverError}
            </div>
          )}

          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <Input
              label="Brand Name"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="e.g. Apex Labs"
              required
            />

            <Input
              label="Description"
              value={brandDesc}
              onChange={(e) => setBrandDesc(e.target.value)}
              placeholder="e.g. Laboratory computing gear..."
            />

            <Button type="submit" isLoading={createBrandMutation.isPending}>
              <Plus size={14} style={{ marginRight: '6px' }} /> Register Brand
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
