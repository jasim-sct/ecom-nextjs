'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Input from '@/components/ui/Input/Input';
import Button from '@/components/ui/Button/Button';
import { useAppStore } from '@/store/appStore';
import { Shield } from 'lucide-react';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Username or Email is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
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

      if (response.ok) {
        const result = await response.json();
        // Verify user has admin permissions
        const role = result.user.role?.toLowerCase() || '';
        if (!role.includes('admin')) {
          setServerError('Unauthorized. This portal is restricted to administrative accounts only.');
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
        
        router.push('/admin/dashboard');
        return;
      } else {
        const errData = await response.json();
        setServerError(errData.error || 'Invalid credentials');
      }
    } catch (err) {
      setServerError('An error occurred during authentication. Please check network connectivity.');
    }
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={headerStyle}>
          <div style={logoContainerStyle}>
            <Shield size={36} color="var(--primary-color)" />
          </div>
          <h1 style={titleStyle}>Antigravity Ops</h1>
          <p style={subtitleStyle}>Sign in to access the administrator command deck</p>
        </div>

        {serverError && <div style={errorBannerStyle}>{serverError}</div>}

        <form onSubmit={handleSubmit(onSubmit)} style={formStyle}>
          <Input
            label="Email or Username"
            placeholder="admin@enterprise.io"
            error={errors.identifier?.message}
            {...register('identifier')}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />

          <div style={optionsContainerStyle}>
            <label style={checkboxLabelStyle}>
              <input type="checkbox" style={{ marginRight: '6px' }} />
              Remember this device
            </label>
            <a href="#" style={forgotPasswordLinkStyle}>Forgot credential?</a>
          </div>

          <Button type="submit" isLoading={isSubmitting} size="lg" style={{ marginTop: 'var(--sp-2)' }}>
            Authenticate & Proceed
          </Button>
        </form>
      </div>
    </div>
  );
}

// Layout styling matches premium light/dark dashboard tokens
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
  maxWidth: '440px',
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-8)',
  boxShadow: 'var(--shadow-xl)',
};

const headerStyle: React.CSSProperties = {
  textAlign: 'center',
  marginBottom: 'var(--sp-6)',
};

const logoContainerStyle: React.CSSProperties = {
  display: 'inline-flex',
  padding: '12px',
  borderRadius: '16px',
  backgroundColor: 'var(--bg-secondary)',
  marginBottom: 'var(--sp-4)',
};

const titleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xl)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)',
  letterSpacing: '-0.025em',
  marginBottom: 'var(--sp-1)',
};

const subtitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)',
};

const formStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-4)',
};

const optionsContainerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  fontSize: 'var(--fs-xs)',
};

const checkboxLabelStyle: React.CSSProperties = {
  color: 'var(--text-secondary)',
  display: 'flex',
  alignItems: 'center',
  cursor: 'pointer',
};

const forgotPasswordLinkStyle: React.CSSProperties = {
  color: 'var(--primary-color)',
  textDecoration: 'none',
  fontWeight: 'var(--fw-semibold)',
};

const errorBannerStyle: React.CSSProperties = {
  backgroundColor: 'var(--status-error-light)',
  border: '1px solid var(--status-error)',
  color: 'var(--status-error)',
  borderRadius: 'var(--radius-sm)',
  padding: 'var(--sp-3)',
  fontSize: 'var(--fs-xs)',
  marginBottom: 'var(--sp-4)',
  textAlign: 'center',
};
