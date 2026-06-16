'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';

export default function VendorForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleRecover = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#F9FAFB', fontFamily: 'var(--font-family, Inter, sans-serif)' }}>
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '40px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', width: '100%', maxWidth: '400px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#111827', margin: 0 }}>Recover Credentials</h2>
          <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '8px' }}>Enter your corporate email address to receive password recovery steps.</p>
        </div>

        {submitted ? (
          <div style={{ backgroundColor: '#EFF6FF', color: '#2563EB', padding: '20px', borderRadius: '8px', border: '1px solid #BFDBFE', fontSize: '14px', textAlign: 'center' }}>
            Verification recovery links dispatched to <strong>{email}</strong>. Please check your inbox.
          </div>
        ) : (
          <form onSubmit={handleRecover} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Input
              label="Corporate Email Address"
              type="email"
              placeholder="e.g. jconnor@resistance.net"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Button type="submit" style={{ width: '100%', marginTop: '8px' }}>
              Dispatch Recovery Code
            </Button>
          </form>
        )}

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '13px', color: '#6B7280' }}>
          Back to{' '}
          <Link href="/vendor/login" style={{ color: '#2563EB', fontWeight: 600, textDecoration: 'none' }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
