'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import Input from '@/components/ui/Input/Input';
import Button from '@/components/ui/Button/Button';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      alert('Password updated successfully!');
      router.push('/login');
    }, 1500);
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={headerStyle}>
          <h2 style={titleStyle}>New Password</h2>
          <p style={subtitleStyle}>
            Create a secure password with at least 8 characters.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={formStyle}>
          <Input
            label="New Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Input
            label="Confirm New Password"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <Button type="submit" size="lg" disabled={loading} style={{ marginTop: 'var(--sp-2)' }}>
            {loading ? 'Updating Password...' : 'Save Password'}
          </Button>
        </form>
      </div>
    </div>
  );
}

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
