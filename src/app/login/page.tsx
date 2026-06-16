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

// Login Validator Schema
const loginSchema = z.object({
  identifier: z.string().min(1, 'Username or Email is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAppStore((state) => state.setUser);
  const setTheme = useAppStore((state) => state.setTheme);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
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

      const result = await response.json();

      if (response.ok) {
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
        router.push('/dashboard');
      } else {
        setServerError(result.error || 'Authentication failed');
      }
    } catch (err: any) {
      setServerError('An error occurred during authentication. Please try again.');
    }
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={headerStyle}>
          <h1 style={titleStyle}>Welcome Back</h1>
          <p style={subtitleStyle}>Sign in to enter the security console</p>
        </div>

        {serverError && <div style={errorBannerStyle}>{serverError}</div>}

        <form onSubmit={handleSubmit(onSubmit)} style={formStyle}>
          <Input
            label="Username or Email"
            placeholder="john@example.com"
            error={errors.identifier?.message}
            {...register('identifier')}
          />

          <div>
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />
            <div style={{ textAlign: 'right', marginTop: 'var(--sp-1)' }}>
              <Link href="/forgot-password" style={{ fontSize: 'var(--fs-xs)', color: 'var(--primary-color)' }}>
                Forgot password?
              </Link>
            </div>
          </div>

          <Button type="submit" isLoading={isSubmitting} size="lg" style={{ marginTop: 'var(--sp-2)' }}>
            Sign In
          </Button>

          <p style={footerStyle}>
            Don't have an account yet?{' '}
            <Link href="/register" style={linkStyle}>
              Sign Up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

// Inline styles matching register page and premium dark/light themes
const containerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '100vh',
  backgroundColor: 'var(--bg-secondary)',
  padding: 'var(--sp-4)',
};

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '420px',
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-8)',
  boxShadow: 'var(--shadow-lg)',
};

const headerStyle: React.CSSProperties = {
  textAlign: 'center',
  marginBottom: 'var(--sp-6)',
};

const titleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xl)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)',
  letterSpacing: '-0.025em',
  marginBottom: 'var(--sp-1)',
};

const subtitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
};

const formStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-4)',
};

const errorBannerStyle: React.CSSProperties = {
  backgroundColor: 'var(--status-error-light)',
  border: '1px solid var(--status-error)',
  color: 'var(--status-error)',
  borderRadius: 'var(--radius-sm)',
  padding: 'var(--sp-3)',
  fontSize: 'var(--fs-sm)',
  marginBottom: 'var(--sp-4)',
  textAlign: 'center',
};

const footerStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
  textAlign: 'center',
  marginTop: 'var(--sp-4)',
};

const linkStyle: React.CSSProperties = {
  color: 'var(--primary-color)',
  fontWeight: 'var(--fw-semibold)',
};
