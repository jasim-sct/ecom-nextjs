'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';

export default function VendorRegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const nameParts = form.name.trim().split(/\s+/);
      const firstName = nameParts[0] || 'Merchant';
      const lastName = nameParts.slice(1).join(' ') || 'Representative';
      
      const username = form.email.split('@')[0].replace(/[^a-zA-Z0-9_-]/g, '') + '_' + Math.floor(Math.random() * 1000);

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          username,
          password: form.password,
          firstName,
          lastName
        })
      });

      if (res.ok) {
        // Automatically login the user so they are authenticated for onboarding
        const loginRes = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: form.email,
            password: form.password
          })
        });

        if (loginRes.ok) {
          alert('Registration and login successful! Launching onboarding wizard.');
          window.location.href = '/vendor/onboarding';
        } else {
          alert('Registration successful! Please sign in to launch the onboarding wizard.');
          window.location.href = '/vendor/login';
        }
      } else {
        const err = await res.json();
        alert(err.error || 'Registration failed');
      }
    } catch (error) {
      alert('Network error while registering account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#F9FAFB', fontFamily: 'var(--font-family, Inter, sans-serif)' }}>
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '40px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', width: '100%', maxWidth: '400px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#111827', margin: 0 }}>Create Vendor Account</h2>
          <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '8px' }}>Join our merchant network and start listing products today.</p>
        </div>

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Store Representative Name"
            placeholder="e.g. John Connor"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="Corporate Email Address"
            type="email"
            placeholder="e.g. jconnor@resistance.net"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            label="Create Secure Password"
            type="password"
            placeholder="••••••••"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <Input
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            required
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
          />

          <Button type="submit" disabled={loading} style={{ width: '100%', marginTop: '8px' }}>
            {loading ? 'Creating Account...' : 'Register as Seller'}
          </Button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '13px', color: '#6B7280' }}>
          Already have a merchant profile?{' '}
          <Link href="/vendor/login" style={{ color: '#2563EB', fontWeight: 600, textDecoration: 'none' }}>
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
}
