'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Settings as SettingsIcon, ShieldAlert } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  
  const [systemName, setSystemName] = useState('');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [allowedDomains, setAllowedDomains] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Fetch Settings
  const { data: settingsData, isLoading } = useQuery({
    queryKey: ['adminSettings'],
    queryFn: () => fetch('/api/admin/settings').then((res) => res.json()),
  });

  React.useEffect(() => {
    if (settingsData?.settings) {
      setSystemName(settingsData.settings.systemName || '');
      setMaintenanceMode(!!settingsData.settings.maintenanceMode);
      setAllowedDomains((settingsData.settings.allowedDomains || []).join(', '));
      setCurrency(settingsData.settings.currency || 'USD');
    }
  }, [settingsData]);

  // Update Settings Mutation
  const updateSettingsMutation = useMutation({
    mutationFn: (body: any) =>
      fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminSettings'] });
      setSuccessMsg('System configuration settings saved successfully.');
      setTimeout(() => setSuccessMsg(null), 3000);
    },
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettingsMutation.mutate({
      systemName,
      maintenanceMode,
      allowedDomains: allowedDomains.split(',').map((d) => d.trim()).filter(Boolean),
      currency
    });
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Platform Configuration
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Adjust system name settings, toggles for maintenance shutdowns, and allowed domain list.
        </p>
      </div>

      {successMsg && (
        <div style={{ backgroundColor: 'var(--status-success-light)', border: '1px solid var(--status-success)', color: 'var(--status-success)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-3)', fontSize: 'var(--fs-xs)' }}>
          ✓ {successMsg}
        </div>
      )}

      <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-8)', boxShadow: 'var(--shadow-sm)' }}>
        {isLoading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Retrieving system parameters...</p>
        ) : (
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--sp-2)' }}>
              <SettingsIcon size={16} />
              <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
                System Variables
              </h3>
            </div>

            <Input
              label="System Application Name"
              value={systemName}
              onChange={(e) => setSystemName(e.target.value)}
              placeholder="e.g. Acme Enterprise eCommerce"
              required
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>System Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                style={{
                  padding: '10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  fontSize: 'var(--fs-xs)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)'
                }}
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            <Input
              label="Allowed Domains (comma-separated)"
              value={allowedDomains}
              onChange={(e) => setAllowedDomains(e.target.value)}
              placeholder="localhost, enterprise.io"
              required
            />

            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 'var(--sp-3)',
              padding: 'var(--sp-4)',
              border: '1px solid var(--status-error)',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--status-error-light)'
            }}>
              <ShieldAlert size={20} color="var(--status-error)" style={{ marginTop: '2px', flexShrink: 0 }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--status-error)' }}>
                  Maintenance Mode Override
                </span>
                <p style={{ fontSize: '10px', color: 'var(--status-error)', lineHeight: '1.4' }}>
                  Warning: Enabling maintenance mode will block customer checkouts and product listings. Administrator portal remains accessible.
                </p>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: 'var(--fs-xs)', color: 'var(--status-error)', cursor: 'pointer', marginTop: 'var(--sp-2)', fontWeight: 'bold' }}>
                  <input
                    type="checkbox"
                    checked={maintenanceMode}
                    onChange={(e) => setMaintenanceMode(e.target.checked)}
                  />
                  <span>Shutdown customer portals</span>
                </label>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" isLoading={updateSettingsMutation.isPending} size="lg">
                <Save size={16} style={{ marginRight: '8px' }} /> Save Platform Settings
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
