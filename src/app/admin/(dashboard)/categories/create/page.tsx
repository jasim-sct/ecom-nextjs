'use client';

import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save } from 'lucide-react';
import Input from '@/components/ui/Input/Input';
import Button from '@/components/ui/Button/Button';

export default function AdminCreateCategoryPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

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
      setSuccess(true);
      setServerError(null);
      setTimeout(() => {
        router.push('/admin/categories');
      }, 1500);
    },
    onError: (err: any) => {
      setServerError(err.message);
      setSuccess(false);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    createCategoryMutation.mutate({ name, description });
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      <div>
        <button
          onClick={() => router.push('/admin/categories')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer' }}
        >
          <ArrowLeft size={14} /> Back to Categories
        </button>
      </div>

      <div>
        <h1 style={{ fontSize: 'var(--fs-xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Create Product Category
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Add a new classification tier to the product catalog tree.
        </p>
      </div>

      {success && (
        <div style={{ backgroundColor: 'var(--status-success-light)', border: '1px solid var(--status-success)', color: 'var(--status-success)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-3)', fontSize: 'var(--fs-xs)', textAlign: 'center' }}>
          Category created successfully! Redirecting...
        </div>
      )}

      {serverError && (
        <div style={{ backgroundColor: 'var(--status-error-light)', border: '1px solid var(--status-error)', color: 'var(--status-error)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-3)', fontSize: 'var(--fs-xs)', textAlign: 'center' }}>
          {serverError}
        </div>
      )}

      <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-8)', boxShadow: 'var(--shadow-sm)' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          <Input
            label="Category Title"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Mechanical Keyboards"
            required
          />

          <Input
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide category description details..."
          />

          <Button type="submit" isLoading={createCategoryMutation.isPending} style={{ marginTop: 'var(--sp-4)' }}>
            <Save size={16} style={{ marginRight: '8px' }} /> Save Category
          </Button>
        </form>
      </div>
    </div>
  );
}
