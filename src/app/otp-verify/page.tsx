'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import OTPInput from '@/components/ui/OTPInput/OTPInput';
import Button from '@/components/ui/Button/Button';

function OTPVerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || 'your account';

  const [code, setCode] = useState('');
  const [timer, setTimer] = useState(60);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6) return;
    setVerifying(true);
    setTimeout(() => {
      router.push('/reset-password');
    }, 1200);
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={headerStyle}>
          <div style={iconBadgeStyle}>
            <ShieldCheck size={28} />
          </div>
          <h2 style={titleStyle}>Two-Factor Code</h2>
          <p style={subtitleStyle}>
            We sent a verification code to <span style={{ color: 'var(--text-primary)', fontWeight: 'var(--fw-medium)' }}>{email}</span>.
          </p>
        </div>

        <form onSubmit={handleVerify} style={formStyle}>
          <OTPInput length={6} value={code} onChange={setCode} />

          <Button type="submit" size="lg" disabled={code.length < 6 || verifying} style={{ marginTop: 'var(--sp-3)' }}>
            {verifying ? 'Validating...' : 'Verify & Continue'}
          </Button>
        </form>

        <div style={footerStyle}>
          {timer > 0 ? (
            <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' }}>
              Resend code in {timer}s
            </span>
          ) : (
            <button onClick={() => setTimer(60)} style={resendBtnStyle}>
              Resend Code
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function OTPVerifyPage() {
  return (
    <Suspense fallback={
      <div style={containerStyle}>
        <div style={cardStyle}>
          <div style={headerStyle}>
            <h2 style={titleStyle}>Loading...</h2>
          </div>
        </div>
      </div>
    }>
      <OTPVerifyContent />
    </Suspense>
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

const iconBadgeStyle: React.CSSProperties = {
  display: 'inline-flex',
  padding: 'var(--sp-2)',
  borderRadius: '50%',
  backgroundColor: 'rgba(99, 103, 255, 0.08)',
  color: 'var(--primary-color)',
  marginBottom: 'var(--sp-2)',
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

const resendBtnStyle: React.CSSProperties = {
  border: 'none',
  background: 'none',
  color: 'var(--primary-color)',
  fontSize: 'var(--fs-xs)',
  cursor: 'pointer',
  fontWeight: 'var(--fw-medium)',
};
