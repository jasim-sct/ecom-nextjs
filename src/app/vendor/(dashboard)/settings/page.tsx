'use client';

import React, { useState, useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { Settings, Save, Truck, DollarSign } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';

export default function VendorSettingsConsole() {
  const user = useAppStore((state) => state.user);

  const [activeSubTab, setActiveSubTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({
    firstName: user?.profile.firstName || 'Sarah',
    lastName: user?.profile.lastName || 'Connor',
    email: user?.email || 'sconnor@cyberdyne.com'
  });

  const [shippingForm, setShippingForm] = useState({
    defaultCarrier: 'FedEx Cargo',
    warehouseZip: '77001',
    handlingDays: '1'
  });

  const [taxForm, setTaxForm] = useState({
    vatNumber: 'US-987654321',
    taxRate: '8.25'
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        setLoading(true);
        const res = await fetch('/api/vendor/profile');
        if (res.ok) {
          const data = await res.json();
          const p = data.profile;
          if (p) {
            setProfileForm({
              firstName: p.firstName || '',
              lastName: p.lastName || '',
              email: p.email || ''
            });
            setShippingForm({
              defaultCarrier: p.defaultCarrier || 'FedEx Cargo',
              warehouseZip: p.warehouseZip || '77001',
              handlingDays: String(p.handlingDays || '1')
            });
            setTaxForm({
              vatNumber: p.vatNumber || 'US-987654321',
              taxRate: String(p.taxRate || '8.25')
            });
          }
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        email: profileForm.email,
        defaultCarrier: shippingForm.defaultCarrier,
        warehouseZip: shippingForm.warehouseZip,
        handlingDays: shippingForm.handlingDays,
        vatNumber: taxForm.vatNumber,
        taxRate: taxForm.taxRate
      };

      const res = await fetch('/api/vendor/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert('Vendor console configuration settings saved successfully!');
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save configuration settings');
      }
    } catch (err) {
      alert('Network error while saving settings');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', padding: 'var(--sp-4)', fontFamily: 'var(--font-family)' }}>
        <div style={{ height: '32px', width: '240px', backgroundColor: '#E9EBF0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
        <div style={{ height: '300px', backgroundColor: '#E9EBF0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', fontFamily: 'var(--font-family)' }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Merchant Settings
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Configure fulfillment rules, contact profile listings, tax registration, and preferences.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '200px 1fr',
        gap: 'var(--sp-6)',
        alignItems: 'start'
      }}>
        {/* Left Sub-tabs list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {[
            { id: 'profile', label: 'User Profile', icon: <Settings size={14} /> },
            { id: 'shipping', label: 'Shipping Rules', icon: <Truck size={14} /> },
            { id: 'taxes', label: 'Tax & VAT', icon: <DollarSign size={14} /> }
          ].map((sub) => (
            <button
              key={sub.id}
              onClick={() => setActiveSubTab(sub.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                backgroundColor: activeSubTab === sub.id ? 'var(--primary-muted)' : 'transparent',
                color: activeSubTab === sub.id ? 'var(--primary-color)' : 'var(--text-secondary)',
                fontSize: 'var(--fs-xs)',
                fontWeight: activeSubTab === sub.id ? 'bold' : 'normal',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              {sub.icon}
              {sub.label}
            </button>
          ))}
        </div>

        {/* Right sub-settings panel */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-6)',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            
            {activeSubTab === 'profile' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
                <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-sm)' }}>User Profile Settings</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
                  <Input
                    label="First Name"
                    value={profileForm.firstName}
                    onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                    required
                  />
                  <Input
                    label="Last Name"
                    value={profileForm.lastName}
                    onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                    required
                  />
                </div>
                <Input
                  label="Contact Email"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  required
                />
              </div>
            )}

            {activeSubTab === 'shipping' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
                <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-sm)' }}>Shipping & Warehouse Rules</h4>
                <Input
                  label="Default Logistics Carrier Partner"
                  value={shippingForm.defaultCarrier}
                  onChange={(e) => setShippingForm({ ...shippingForm, defaultCarrier: e.target.value })}
                  required
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
                  <Input
                    label="Warehouse Postal Zip Code"
                    value={shippingForm.warehouseZip}
                    onChange={(e) => setShippingForm({ ...shippingForm, warehouseZip: e.target.value })}
                    required
                  />
                  <Input
                    label="Handling Processing Days"
                    type="number"
                    value={shippingForm.handlingDays}
                    onChange={(e) => setShippingForm({ ...shippingForm, handlingDays: e.target.value })}
                    required
                  />
                </div>
              </div>
            )}

            {activeSubTab === 'taxes' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
                <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-sm)' }}>Tax & VAT Registration</h4>
                <Input
                  label="Registered VAT Tax Identification Number"
                  value={taxForm.vatNumber}
                  onChange={(e) => setTaxForm({ ...taxForm, vatNumber: e.target.value })}
                  required
                />
                <Input
                  label="Default Store Tax Rate Percentage (%)"
                  type="number"
                  step="0.01"
                  value={taxForm.taxRate}
                  onChange={(e) => setTaxForm({ ...taxForm, taxRate: e.target.value })}
                  required
                />
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: 'var(--sp-4)', marginTop: 'var(--sp-2)' }}>
              <Button type="submit" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Save size={14} /> Save Configuration
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
