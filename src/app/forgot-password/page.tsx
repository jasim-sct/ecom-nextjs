'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, ArrowLeft } from 'lucide-react';
import Input from '@/components/ui/Input/Input';
import Button from '@/components/ui/Button/Button';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
    setTimeout(() => {
      router.push(`/otp-verify?email=${encodeURIComponent(email)}`);
    }, 1500);
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={headerStyle}>
          <h2 style={titleStyle}>Reset Password</h2>
          <p style={subtitleStyle}>
            Enter your email to receive a secure recovery code.
          </p>
        </div>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: 'var(--sp-4)' }}>
            <span style={{ color: 'var(--primary-color)', fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-medium)' }}>
              Creating recovery request...
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={formStyle}>
            <Input
              label="Email Address"
              type="email"
              placeholder="name@enterprise.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button type="submit" size="lg" style={{ marginTop: 'var(--sp-2)' }}>
              Send Recovery Code
            </Button>
          </form>
        )}

        <div style={footerStyle}>
          <Link href="/login" style={linkStyle}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-1)' }}>
              <ArrowLeft size={14} /> Back to Sign In
            </span>
          </Link>
        </div>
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

const footerStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
  textAlign: 'center',
  marginTop: 'var(--sp-4)',
};

const linkStyle: React.CSSProperties = {
  color: 'var(--primary-color)',
  fontWeight: 'var(--fw-semibold)',
  textDecoration: 'none',
};
