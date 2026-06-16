'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import Table from '@/components/ui/Table/Table';

export default function AdminPermissionsPage() {
  const { data: permissionsData, isLoading } = useQuery({
    queryKey: ['adminPermissions'],
    queryFn: () => fetch('/api/admin/permissions').then((res) => res.json()),
  });

  const permissions = permissionsData?.permissions || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Micro-Permissions Registry
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Read-only manifest of all programmatic guards and authorization tokens active in the application layer.
        </p>
      </div>

      <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        {isLoading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Reading permissions manifest...</p>
        ) : (
          <Table
            columns={[
              {
                header: 'Permission Code',
                accessor: (row: any) => (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: 'var(--fs-xs)', color: 'var(--text-primary)' }}>
                    <ShieldCheck size={14} color="#10B981" />
                    {row.name}
                  </div>
                ),
                key: 'name'
              },
              { header: 'Description', accessor: 'description', key: 'desc' },
              {
                header: 'Level',
                accessor: (row: any) => {
                  const isDangerous = row.name.includes('DELETE') || row.name.includes('SEED') || row.name.includes('SECURITY') || row.name.includes('ROLE');
                  return (
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      color: isDangerous ? 'var(--status-error)' : '#10B981'
                    }}>
                      {isDangerous ? <ShieldAlert size={12} /> : null}
                      {isDangerous ? 'RESTRICTED' : 'STANDARD'}
                    </span>
                  );
                },
                key: 'level'
              }
            ]}
            data={permissions}
            emptyMessage="No permissions returned by registry."
          />
        )}
      </div>
    </div>
  );
}
