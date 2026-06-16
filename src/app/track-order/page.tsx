'use client';

import React, { useState } from 'react';
import { Search, MapPin, Truck } from 'lucide-react';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderId) {
      setStatus('ORDER PROCESSED - DISPATCHING VIA PRIORITY AIR CARGO');
    }
  };

  return (
    <div style={containerStyle}>
      <Header />
      <main style={mainContent}>
        <div style={cardStyle}>
          <h2>Track Your Telemetry Shipment</h2>
          <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', marginBottom: 'var(--sp-6)' }}>
            Enter your order tracking identification code.
          </p>

          <form onSubmit={handleTrack} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <Input
              label="Order Reference Code"
              placeholder="e.g. ORD-171845-8291"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              required
            />
            <Button type="submit">Track Status</Button>
          </form>

          {status && (
            <div style={statusBox}>
              <Truck size={20} style={{ color: 'var(--primary-color)' }} />
              <div>
                <strong>Status Telemetry Update:</strong>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>{status}</p>
              </div>
            </div>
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

const statusBox: React.CSSProperties = {
  marginTop: 'var(--sp-6)',
  padding: 'var(--sp-4)',
  backgroundColor: 'var(--bg-secondary)',
  border: '1px solid var(--border-color)',
  borderRadius: '12px',
  display: 'flex',
  gap: 'var(--sp-3)',
  alignItems: 'flex-start',
};
