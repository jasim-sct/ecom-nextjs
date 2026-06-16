'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Store, UserPlus, Link2 } from 'lucide-react';
import Input from '@/components/ui/Input/Input';
import Button from '@/components/ui/Button/Button';

const vendorCreateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  slug: z.string().min(2, 'Slug must be at least 2 characters').regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, and hyphens only'),
  ownerType: z.enum(['existing', 'new']),
  ownerEmail: z.string().email('Invalid email address'),
  plan: z.enum(['FREE', 'GROWTH', 'ENTERPRISE']),
  status: z.enum(['ACTIVE', 'SUSPENDED']),
  // Fields for new user
  ownerUsername: z.string().optional(),
  ownerPassword: z.string().optional(),
  ownerFirstName: z.string().optional(),
  ownerLastName: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.ownerType === 'new') {
    if (!data.ownerUsername || data.ownerUsername.length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Username must be at least 3 characters',
        path: ['ownerUsername'],
      });
    }
    if (!data.ownerPassword || data.ownerPassword.length < 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Password must be at least 8 characters',
        path: ['ownerPassword'],
      });
    }
    if (!data.ownerFirstName || data.ownerFirstName.length < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'First name is required',
        path: ['ownerFirstName'],
      });
    }
    if (!data.ownerLastName || data.ownerLastName.length < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Last name is required',
        path: ['ownerLastName'],
      });
    }
  }
});

type VendorFormValues = z.infer<typeof vendorCreateSchema>;

export default function AdminCreateVendorPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<VendorFormValues>({
    resolver: zodResolver(vendorCreateSchema),
    defaultValues: { ownerType: 'existing', plan: 'FREE', status: 'ACTIVE', slug: '' }
  });

  const vendorName = watch('name');
  const ownerType = watch('ownerType');

  // Auto-generate slug from name
  useEffect(() => {
    if (vendorName) {
      const generatedSlug = vendorName
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
      setValue('slug', generatedSlug, { shouldValidate: true });
    }
  }, [vendorName, setValue]);

  const createVendorMutation = useMutation({
    mutationFn: (newVendor: VendorFormValues) =>
      fetch('/api/admin/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVendor),
      }).then(async (res) => {
        if (!res.ok) {
          const errBody = await res.json();
          throw new Error(errBody.error || 'Failed to create vendor');
        }
        return res.json();
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminVendors'] });
      queryClient.invalidateQueries({ queryKey: ['adminAnalytics'] });
      setSuccess(true);
      setServerError(null);
      setTimeout(() => {
        router.push('/admin/vendors');
      }, 2000);
    },
    onError: (err: any) => {
      setServerError(err.message);
      setSuccess(false);
    },
  });

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Back button */}
      <div>
        <button
          onClick={() => router.push('/admin/vendors')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}
        >
          <ArrowLeft size={14} /> Back to Vendor Hub
        </button>
      </div>

      <div>
        <h1 style={{ fontSize: 'var(--fs-xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Register Vendor
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Onboard a new merchant organization, configure their subscription tier, and assign an owner account.
        </p>
      </div>

      {success && (
        <div style={{ backgroundColor: 'var(--status-success-light)', border: '1px solid var(--status-success)', color: 'var(--status-success)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-3)', fontSize: 'var(--fs-xs)', textAlign: 'center' }}>
          Vendor and Owner account successfully onboarded! Redirecting...
        </div>
      )}

      {serverError && (
        <div style={{ backgroundColor: 'var(--status-error-light)', border: '1px solid var(--status-error)', color: 'var(--status-error)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-3)', fontSize: 'var(--fs-xs)', textAlign: 'center' }}>
          {serverError}
        </div>
      )}

      <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-8)', boxShadow: 'var(--shadow-sm)' }}>
        <form onSubmit={handleSubmit((data) => createVendorMutation.mutate(data))} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          
          <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-semibold)', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--sp-2)', marginBottom: 'var(--sp-2)' }}>
            Store Details
          </h3>

          <Input 
            label="Vendor / Store Name" 
            {...register('name')} 
            error={errors.name?.message} 
            placeholder="e.g. Acme Superstore" 
            required 
          />

          <Input 
            label="URL Slug" 
            {...register('slug')} 
            error={errors.slug?.message} 
            placeholder="acme-superstore" 
            required 
          />

          <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-semibold)', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--sp-2)', marginTop: 'var(--sp-4)', marginBottom: 'var(--sp-2)' }}>
            Owner Account Assignment
          </h3>

          {/* Toggle buttons for owner type */}
          <div style={{ display: 'flex', gap: 'var(--sp-2)', marginBottom: 'var(--sp-2)' }}>
            <button
              type="button"
              onClick={() => setValue('ownerType', 'existing')}
              style={{
                flex: 1,
                padding: '10px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                fontSize: 'var(--fs-xs)',
                fontWeight: ownerType === 'existing' ? 'bold' : 'normal',
                backgroundColor: ownerType === 'existing' ? 'var(--primary-color)' : 'var(--bg-secondary)',
                color: ownerType === 'existing' ? '#fff' : 'var(--text-primary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <Link2 size={14} /> Link Existing User
            </button>
            <button
              type="button"
              onClick={() => setValue('ownerType', 'new')}
              style={{
                flex: 1,
                padding: '10px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                fontSize: 'var(--fs-xs)',
                fontWeight: ownerType === 'new' ? 'bold' : 'normal',
                backgroundColor: ownerType === 'new' ? 'var(--primary-color)' : 'var(--bg-secondary)',
                color: ownerType === 'new' ? '#fff' : 'var(--text-primary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <UserPlus size={14} /> Create New User on the Fly
            </button>
          </div>

          <input type="hidden" {...register('ownerType')} />

          {/* Common Email field */}
          <Input 
            label="Owner Email Address" 
            {...register('ownerEmail')} 
            error={errors.ownerEmail?.message} 
            placeholder="owner@example.com" 
            required 
          />

          {/* Conditional fields for New User creation */}
          {ownerType === 'new' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)', backgroundColor: 'var(--bg-secondary)', padding: 'var(--sp-4)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
                <Input 
                  label="Owner First Name" 
                  {...register('ownerFirstName')} 
                  error={errors.ownerFirstName?.message} 
                  placeholder="Jane" 
                  required 
                />
                <Input 
                  label="Owner Last Name" 
                  {...register('ownerLastName')} 
                  error={errors.ownerLastName?.message} 
                  placeholder="Doe" 
                  required 
                />
              </div>

              <Input 
                label="Owner Username" 
                {...register('ownerUsername')} 
                error={errors.ownerUsername?.message} 
                placeholder="janedoe" 
                required 
              />

              <Input 
                label="Owner Account Password" 
                type="password"
                {...register('ownerPassword')} 
                error={errors.ownerPassword?.message} 
                placeholder="••••••••" 
                required 
              />
            </div>
          )}

          <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-semibold)', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--sp-2)', marginTop: 'var(--sp-4)', marginBottom: 'var(--sp-2)' }}>
            Settings & Clearances
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Subscription Tier</label>
              <select
                {...register('plan')}
                style={{
                  padding: '10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  fontSize: 'var(--fs-xs)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)'
                }}
              >
                <option value="FREE">FREE</option>
                <option value="GROWTH">GROWTH</option>
                <option value="ENTERPRISE">ENTERPRISE</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Status</label>
              <select
                {...register('status')}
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

          <Button type="submit" isLoading={createVendorMutation.isPending} style={{ marginTop: 'var(--sp-4)' }}>
            <Store size={16} style={{ marginRight: '8px' }} /> Onboard Vendor Organization
          </Button>
        </form>
      </div>
    </div>
  );
}
