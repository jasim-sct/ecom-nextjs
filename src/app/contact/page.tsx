'use client';

import React, { useState } from 'react';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name && form.email) {
      setSent(true);
      setForm({ name: '', email: '', message: '' });
      setTimeout(() => setSent(false), 3000);
    }
  };

  return (
    <div style={containerStyle}>
      <Header />
      <main style={mainContent}>
        <div style={cardStyle}>
          <h2>Direct Procurement Inquiries</h2>
          <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', marginBottom: 'var(--sp-6)' }}>
            Get in touch with our lab supervisors or corporate operations team.
          </p>

          {sent ? (
            <div style={successBox}>
              <strong>✓ Message received</strong>
              <p>We will dispatch a telemetry response to your mail address shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={formStyle}>
              <Input
                label="Your Name"
                placeholder="Jane Doe"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Input
                label="Email Address"
                type="email"
                placeholder="jane@enterprise.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
              <div>
                <label style={labelStyle}>Message</label>
                <textarea
                  style={textareaStyle}
                  rows={4}
                  placeholder="Tell us about your custom hardware requirements..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required
                />
              </div>

              <Button type="submit" size="lg" style={{ marginTop: 'var(--sp-2)' }}>
                Send Direct Message
              </Button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

const containerStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
};

const mainContent: React.CSSProperties = {
  flexGrow: 1,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: 'var(--sp-12) var(--sp-6)',
  width: '100%',
};

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '480px',
  backgroundColor: '#ffffff',
  border: '1px solid var(--border-color)',
  borderRadius: '20px',
  padding: 'var(--sp-8)',
  boxShadow: 'var(--shadow-lg)',
};

const successBox: React.CSSProperties = {
  backgroundColor: 'var(--status-success-light)',
  border: '1px solid var(--status-success)',
  borderRadius: '12px',
  padding: 'var(--sp-4)',
  textAlign: 'center',
  color: 'var(--status-success)',
  fontSize: 'var(--fs-xs)',
};

const formStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-4)',
};

const labelStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  fontWeight: 'bold',
  color: 'var(--text-secondary)',
  marginBottom: '4px',
  display: 'block',
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  padding: 'var(--sp-2) var(--sp-3)',
  fontSize: 'var(--fs-xs)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-sm)',
  outline: 'none',
  fontFamily: 'inherit',
};
