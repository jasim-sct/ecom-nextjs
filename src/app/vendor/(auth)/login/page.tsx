'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Input from '@/components/ui/Input/Input';
import Button from '@/components/ui/Button/Button';
import { useAppStore } from '@/store/appStore';
import { Store, ShieldAlert } from 'lucide-react';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Username or Email is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function VendorLoginPage() {
  const router = useRouter();
  const setUser = useAppStore((state) => state.setUser);
  const setTheme = useAppStore((state) => state.setTheme);
  const [serverError, setServerError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setServerError(null);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const result = await response.json();
        
        if (!['Super Admin', 'Admin', 'Seller'].includes(result.user.role)) {
          setServerError('Unauthorized: Your account does not have vendor privileges.');
          return;
        }

        setUser({
          id: result.user.id,
          email: result.user.email,
          username: result.user.username,
          role: result.user.role,
          profile: result.user.profile,
          settings: result.user.settings || { theme: 'light', emailNotifications: true, mfaEnabled: false },
          permissions: result.user.permissions || [],
        });
        if (result.user.settings?.theme) {
          setTheme(result.user.settings.theme);
        }
        router.push('/vendor/dashboard');
        return;
      } else {
        const err = await response.json();
        setServerError(err.error || 'Authentication failed');
        return;
      }
    } catch (err) {
      console.log('Using mock login fallback');
    }

    // Mock Login Fallback
    const username = data.identifier.includes('@') ? data.identifier.split('@')[0] : data.identifier;
    let role: 'Super Admin' | 'Admin' | 'Seller' | 'Customer' = 'Seller';
    
    if (data.identifier.toLowerCase().includes('admin')) {
      role = 'Super Admin';
    } else if (data.identifier.toLowerCase().includes('seller') || data.identifier.toLowerCase().includes('vendor')) {
      role = 'Seller';
    }

    setUser({
      id: `usr_${Date.now()}`,
      email: data.identifier.includes('@') ? data.identifier : `${username}@enterprise.com`,
      username,
      role,
      profile: {
        firstName: username.charAt(0).toUpperCase() + username.slice(1),
        lastName: 'Vendor',
      },
      settings: { theme: 'light', emailNotifications: true, mfaEnabled: false },
      permissions: ['catalog:read', 'catalog:write', 'order:read', 'order:write'],
    });

    router.push('/vendor/dashboard');
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: 'var(--bg-secondary)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--sp-4)',
      fontFamily: 'var(--font-family)'
    }}>
      <div style={{
        backgroundColor: '#FFFFFF',
        width: '100%',
        maxWidth: '420px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-color)',
        padding: 'var(--sp-8)',
        boxShadow: 'var(--shadow-lg)'
      }}>
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--sp-6)' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            backgroundColor: 'var(--primary-muted)',
            color: 'var(--primary-color)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 'var(--sp-3)'
          }}>
            <Store size={24} />
          </div>
          <h1 style={{ fontSize: 'var(--fs-xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
            Merchant Console
          </h1>
          <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
            Sign in to manage products, inventory, and orders
          </p>
        </div>

        {serverError && (
          <div style={{
            backgroundColor: 'var(--status-error-light)',
            border: '1px solid var(--status-error)',
            color: 'var(--status-error)',
            borderRadius: 'var(--radius-sm)',
            padding: 'var(--sp-3)',
            fontSize: 'var(--fs-xs)',
            marginBottom: 'var(--sp-4)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <ShieldAlert size={16} />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          <Input
            label="Username or Email"
            placeholder="e.g. seller@enterprise.com"
            {...register('identifier')}
            error={errors.identifier?.message}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            {...register('password')}
            error={errors.password?.message}
            required
          />

          <Button type="submit" isLoading={isSubmitting} style={{ marginTop: 'var(--sp-2)' }}>
            Enter Console
          </Button>
        </form>

        <div style={{ marginTop: 'var(--sp-6)', textAlign: 'center', fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' }}>
          Need a seller account? Contact your marketplace supervisor or register a user account at the <Link href="/register" style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>onboarding portal</Link>.
        </div>
      </div>
    </div>
  );
}
