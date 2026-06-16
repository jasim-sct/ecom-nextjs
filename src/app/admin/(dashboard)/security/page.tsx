'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Terminal, 
  Lock, 
  Key, 
  UserMinus, 
  ToggleLeft, 
  ToggleRight,
  WifiOff
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import Button from '@/components/ui/Button/Button';
import Table from '@/components/ui/Table/Table';

export default function AdminSecurityPage() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [activeSessions, setActiveSessions] = useState([
    { id: 'sess1', email: 'admin@store.io', role: 'Super Admin', device: 'Chrome / macOS', ip: '192.168.1.1', status: 'ACTIVE' },
    { id: 'sess2', email: 'vendor@nova.org', role: 'Seller', device: 'Safari / iOS', ip: '82.112.5.42', status: 'ACTIVE' },
    { id: 'sess3', email: 'billing@store.io', role: 'Admin', device: 'Firefox / Linux', ip: '102.14.8.199', status: 'ACTIVE' }
  ]);

  const localSecurityEvents = useAppStore((state) => state.securityEvents);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleRevokeSession = (sessionId: string, email: string) => {
    setActiveSessions((prev) => prev.filter((s) => s.id !== sessionId));
    showToast(`Access token revoked for ${email}. Session terminated.`);
  };

  const handleToggleMaintenance = () => {
    setMaintenanceMode(!maintenanceMode);
    showToast(
      !maintenanceMode 
        ? 'Platform maintenance mode engaged. Buyer routes display offline banner.'
        : 'Platform maintenance mode disengaged. E-commerce storefront fully active.'
    );
  };

  // Fetch Security Incidents with Hybrid Fallback
  const { data: incidents, isLoading } = useQuery({
    queryKey: ['adminSecurityIncidents'],
    queryFn: async () => {
      try {
        const res = await fetch(`/api/admin/security`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        return data.securityEvents || [];
      } catch (err) {
        // Fallback to Zustand local security incidents
        return localSecurityEvents;
      }
    }
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Toast */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: 'var(--text-primary)',
          color: 'var(--bg-primary)',
          padding: '12px 20px',
          borderRadius: 'var(--radius-sm)',
          fontSize: 'var(--fs-xs)',
          fontWeight: 'var(--fw-semibold)',
          boxShadow: 'var(--shadow-xl)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--status-success)', borderRadius: '50%' }} />
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
          Security & System Control Center
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Monitor system entry points, view active session tokens, and toggle emergency platform overrides.
        </p>
      </div>

      {/* Control Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-6)', alignItems: 'start', flexWrap: 'wrap' }}>
        
        {/* Active Sessions Panel */}
        <div style={sectionCardStyle}>
          <h3 style={sectionTitleStyle}>Administrative Access Control</h3>
          <p style={sectionSubtitleStyle}>Valid access tokens and bearer profiles currently active on the gateway.</p>
          
          <div style={{ marginTop: 'var(--sp-4)' }}>
            <Table
              columns={[
                {
                  header: 'Account Identity',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{row.email}</span>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{row.role}</span>
                    </div>
                  ),
                  key: 'email'
                },
                { header: 'Agent Profile', accessor: 'device', key: 'device' },
                { header: 'IP Address', accessor: 'ip', key: 'ip' },
                {
                  header: 'Revoke Access',
                  accessor: (row: any) => (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleRevokeSession(row.id, row.email)}
                      style={{ color: 'var(--status-error)' }}
                    >
                      <UserMinus size={14} />
                    </Button>
                  ),
                  key: 'revoke'
                }
              ]}
              data={activeSessions}
              emptyMessage="No active administrative sessions detected."
            />
          </div>
        </div>

        {/* Global Overrides and MFA Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          
          {/* Emergency Maintenance Card */}
          <div style={{ ...sectionCardStyle, borderColor: maintenanceMode ? 'var(--status-error)' : 'var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <WifiOff size={14} color={maintenanceMode ? 'var(--status-error)' : 'var(--text-secondary)'} />
                  Emergency Maintenance Lockdown
                </h4>
                <p style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Restricts buyers from placing marketplace transactions. Restricts seller dashboards to read-only clearance.
                </p>
              </div>
              <button
                onClick={handleToggleMaintenance}
                style={{
                  border: 0,
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  color: maintenanceMode ? 'var(--status-error)' : 'var(--text-muted)'
                }}
              >
                {maintenanceMode ? <ToggleRight size={36} /> : <ToggleLeft size={36} />}
              </button>
            </div>
          </div>

          {/* MFA Policy Card */}
          <div style={sectionCardStyle}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ padding: '8px', backgroundColor: 'var(--status-success-light)', borderRadius: '8px', color: 'var(--status-success)', display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'fit-content' }}>
                <Lock size={16} />
              </div>
              <div>
                <h4 style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                  Hardware Auth / MFA Enforcement
                </h4>
                <p style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  All administrative personnel must complete hardware WebAuthn validation or 6-digit TOTP validation to view payments or catalog listings.
                </p>
                <div style={{ display: 'flex', gap: 'var(--sp-2)', marginTop: 'var(--sp-3)' }}>
                  <span style={{ fontSize: '9px', padding: '2px 6px', backgroundColor: 'var(--status-success-light)', color: 'var(--status-success)', borderRadius: '99px', fontWeight: 'bold' }}>
                    POLICY ACTIVE
                  </span>
                  <span style={{ fontSize: '9px', padding: '2px 6px', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-muted)', borderRadius: '99px', fontWeight: 'bold' }}>
                    GATEWAY ENFORCED
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Security Incidents Table */}
      <div style={sectionCardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--sp-4)' }}>
          <ShieldAlert size={16} color="var(--status-error)" />
          <div>
            <h3 style={sectionTitleStyle}>Real-time Security Registry</h3>
            <p style={sectionSubtitleStyle}>Audit record of failed authentications, CORS violations, or rate-limiting incidents.</p>
          </div>
        </div>

        {isLoading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Parsing firewall stream...</p>
        ) : (
          <Table
            columns={[
              {
                header: 'Incident',
                accessor: (row: any) => (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: 'var(--fs-xs)', color: 'var(--status-error)' }}>
                    <Terminal size={12} />
                    {row.eventType}
                  </div>
                ),
                key: 'eventType'
              },
              {
                header: 'Severity',
                accessor: (row: any) => (
                  <span style={{
                    padding: '2px 8px',
                    borderRadius: '99px',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    backgroundColor: row.severity === 'CRITICAL' || row.severity === 'HIGH' ? 'var(--status-error-light)' : 'var(--status-warning-light)',
                    color: row.severity === 'CRITICAL' || row.severity === 'HIGH' ? 'var(--status-error)' : 'var(--status-warning)'
                  }}>
                    {row.severity}
                  </span>
                ),
                key: 'severity'
              },
              { header: 'IP Address', accessor: 'ipAddress', key: 'ipAddress' },
              {
                header: 'Detected Time',
                accessor: (row: any) => new Date(row.timestamp).toLocaleString(),
                key: 'timestamp'
              }
            ]}
            data={incidents}
            emptyMessage="No malicious activities detected by gateway filters."
          />
        )}
      </div>
    </div>
  );
}

const sectionCardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-6)',
  boxShadow: 'var(--shadow-sm)'
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-md)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)'
};

const sectionSubtitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)',
  marginTop: '2px'
};
