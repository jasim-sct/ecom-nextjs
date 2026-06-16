'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, UserPlus } from 'lucide-react';
import Input from '@/components/ui/Input/Input';
import Button from '@/components/ui/Button/Button';

const userCreateSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  roleName: z.enum(['SUPER_ADMIN', 'ORG_ADMIN', 'MEMBER']),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  status: z.enum(['ACTIVE', 'SUSPENDED']),
});

type UserFormValues = z.infer<typeof userCreateSchema>;

export default function AdminCreateUserPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<UserFormValues>({
    resolver: zodResolver(userCreateSchema),
    defaultValues: { roleName: 'MEMBER', status: 'ACTIVE' }
  });

  const createUserMutation = useMutation({
    mutationFn: (newUser: UserFormValues) =>
      fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      }).then(async (res) => {
        if (!res.ok) {
          const errBody = await res.json();
          throw new Error(errBody.error || 'Failed to register account');
        }
        return res.json();
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      queryClient.invalidateQueries({ queryKey: ['adminAnalytics'] });
      setSuccess(true);
      setServerError(null);
      setTimeout(() => {
        router.push('/admin/users');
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
          onClick={() => router.push('/admin/users')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer' }}
        >
          <ArrowLeft size={14} /> Back to Matrix
        </button>
      </div>

      <div>
        <h1 style={{ fontSize: 'var(--fs-xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Register Account
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Provision new credentials and assign role clearances inside the platform database.
        </p>
      </div>

      {success && (
        <div style={{ backgroundColor: 'var(--status-success-light)', border: '1px solid var(--status-success)', color: 'var(--status-success)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-3)', fontSize: 'var(--fs-xs)', textAlign: 'center' }}>
          Account registered successfully! Redirecting...
        </div>
      )}

      {serverError && (
        <div style={{ backgroundColor: 'var(--status-error-light)', border: '1px solid var(--status-error)', color: 'var(--status-error)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-3)', fontSize: 'var(--fs-xs)', textAlign: 'center' }}>
          {serverError}
        </div>
      )}

      <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-8)', boxShadow: 'var(--shadow-sm)' }}>
        <form onSubmit={handleSubmit((data) => createUserMutation.mutate(data))} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
            <Input label="First Name" {...register('firstName')} error={errors.firstName?.message} placeholder="Jane" required />
            <Input label="Last Name" {...register('lastName')} error={errors.lastName?.message} placeholder="Doe" required />
          </div>

          <Input label="Email Address" {...register('email')} error={errors.email?.message} placeholder="jane.doe@enterprise.com" required />
          
          <Input label="Username" {...register('username')} error={errors.username?.message} placeholder="janedoe" required />
          
          <Input label="Password" type="password" {...register('password')} error={errors.password?.message} placeholder="••••••••" required />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Assign Role</label>
              <select
                {...register('roleName')}
                style={{
                  padding: '10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  fontSize: 'var(--fs-xs)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)'
                }}
              >
                <option value="MEMBER">MEMBER</option>
                <option value="ORG_ADMIN">ORG_ADMIN</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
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

          <Button type="submit" isLoading={createUserMutation.isPending} style={{ marginTop: 'var(--sp-4)' }}>
            <UserPlus size={16} style={{ marginRight: '8px' }} /> Provision User Account
          </Button>
        </form>
      </div>
    </div>
  );
}
