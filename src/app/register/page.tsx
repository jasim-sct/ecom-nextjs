'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Input from '@/components/ui/Input/Input';
import Button from '@/components/ui/Button/Button';

// Setup register validation schema on client side matching backend
const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z.string().min(3, 'Username must be at least 3 characters').regex(/^[a-zA-Z0-9_-]+$/, 'Alphanumeric and underscores/hyphens only'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setServerError(null);
    setSuccessMsg(null);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        setSuccessMsg('Registration successful! Redirecting to login...');
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      } else {
        setServerError(result.error || 'Registration failed');
      }
    } catch (err: any) {
      setServerError('An error occurred during registration. Please try again.');
    }
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={headerStyle}>
          <h1 style={titleStyle}>Create Account</h1>
          <p style={subtitleStyle}>Enter details to bootstrap your enterprise tenant</p>
        </div>

        {serverError && <div style={errorBannerStyle}>{serverError}</div>}
        {successMsg && <div style={successBannerStyle}>{successMsg}</div>}

        <form onSubmit={handleSubmit(onSubmit)} style={formStyle}>
          <div style={rowStyle}>
            <Input
              label="First Name"
              placeholder="John"
              error={errors.firstName?.message}
              {...register('firstName')}
            />
            <Input
              label="Last Name"
              placeholder="Doe"
              error={errors.lastName?.message}
              {...register('lastName')}
            />
          </div>

          <Input
            label="Username"
            placeholder="johndoe"
            error={errors.username?.message}
            {...register('username')}
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="john@example.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />

          <Button type="submit" isLoading={isSubmitting} size="lg" style={{ marginTop: 'var(--sp-2)' }}>
            Get Started
          </Button>

          <p style={footerStyle}>
            Already have an account?{' '}
            <Link href="/login" style={linkStyle}>
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

// Inline styles matching premium minimal aesthetic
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
  maxWidth: '460px',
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

const rowStyle: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--sp-3)',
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

const successBannerStyle: React.CSSProperties = {
  backgroundColor: 'var(--status-success-light)',
  border: '1px solid var(--status-success)',
  color: 'var(--status-success)',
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
