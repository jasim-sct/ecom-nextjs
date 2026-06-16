'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Plus, Trash, Folders } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

export default function AdminCategoriesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [categoryName, setCategoryName] = useState('');
  const [categoryDesc, setCategoryDesc] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);

  // Fetch Categories
  const { data: categoriesData, isLoading } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: () => fetch('/api/admin/categories').then((res) => res.json()),
  });

  // Create Category Mutation
  const createCategoryMutation = useMutation({
    mutationFn: (body: { name: string; description?: string }) =>
      fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(async (res) => {
        if (!res.ok) {
          const errBody = await res.json();
          throw new Error(errBody.error || 'Failed to create category');
        }
        return res.json();
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
      setCategoryName('');
      setCategoryDesc('');
      setServerError(null);
    },
    onError: (err: any) => {
      setServerError(err.message);
    }
  });

  // Delete Category Mutation
  const deleteCategoryMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/categories?id=${id}`, { method: 'DELETE' }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
    },
  });

  const categories = categoriesData?.categories || [];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName) return;
    createCategoryMutation.mutate({ name: categoryName, description: categoryDesc });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
            Product Categories
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Configure the category taxonomy tree used by buyers and vendors to search products.
          </p>
        </div>

        <Button onClick={() => router.push('/admin/categories/create')}>
          <Plus size={14} style={{ marginRight: '6px' }} /> Create Category
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--sp-8)', alignItems: 'start' }}>
        {/* Categories Table */}
        <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
          {isLoading ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Fetching category matrix...</p>
          ) : (
            <Table
              columns={[
                {
                  header: 'Category Name',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: 'var(--fs-xs)', color: 'var(--text-primary)' }}>
                      <Folders size={14} color="var(--primary-color)" />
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
                        if (confirm('Permanently delete category from database?')) {
                          deleteCategoryMutation.mutate(row._id);
                        }
                      }}
                    >
                      <Trash size={12} />
                    </Button>
                  ),
                  key: 'actions'
                }
              ]}
              data={categories}
              emptyMessage="No categories created yet."
            />
          )}
        </div>

        {/* Quick Add Form */}
        <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-4)' }}>
            Register New Category
          </h3>

          {serverError && (
            <div style={{ backgroundColor: 'var(--status-error-light)', border: '1px solid var(--status-error)', color: 'var(--status-error)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-2)', fontSize: 'var(--fs-xs)', marginBottom: 'var(--sp-3)', textAlign: 'center' }}>
              {serverError}
            </div>
          )}

          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <Input
              label="Category Name"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="e.g. Computing Hardware"
              required
            />

            <Input
              label="Description"
              value={categoryDesc}
              onChange={(e) => setCategoryDesc(e.target.value)}
              placeholder="e.g. Processing units and RAM..."
            />

            <Button type="submit" isLoading={createCategoryMutation.isPending}>
              <Plus size={14} style={{ marginRight: '6px' }} /> Register Category
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
