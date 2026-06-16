'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Shield, Trash, Save } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

export default function AdminRolesPage() {
  const queryClient = useQueryClient();
  const [roleName, setRoleName] = useState('');
  const [roleDesc, setRoleDesc] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);

  // Fetch Roles
  const { data: rolesData, isLoading: rolesLoading } = useQuery({
    queryKey: ['adminRoles'],
    queryFn: () => fetch('/api/admin/roles').then((res) => res.json()),
  });

  // Fetch Permissions
  const { data: permissionsData, isLoading: permissionsLoading } = useQuery({
    queryKey: ['adminPermissions'],
    queryFn: () => fetch('/api/admin/permissions').then((res) => res.json()),
  });

  // Create Role Mutation
  const createRoleMutation = useMutation({
    mutationFn: (body: { name: string; description: string; permissions: string[] }) =>
      fetch('/api/admin/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(async (res) => {
        if (!res.ok) {
          const errBody = await res.json();
          throw new Error(errBody.error || 'Failed to create role');
        }
        return res.json();
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminRoles'] });
      setRoleName('');
      setRoleDesc('');
      setSelectedPermissions([]);
      setServerError(null);
    },
    onError: (err: any) => {
      setServerError(err.message);
    }
  });

  // Delete Role Mutation
  const deleteRoleMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/roles?id=${id}`, { method: 'DELETE' }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminRoles'] });
    },
  });

  const roles = rolesData?.roles || [];
  const permissions = permissionsData?.permissions || [];

  const handleTogglePermission = (permId: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    );
  };

  const handleCreateRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName) return;
    createRoleMutation.mutate({
      name: roleName,
      description: roleDesc,
      permissions: selectedPermissions
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Security Role Matrix
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Define organizational roles and assign systemic micro-permissions.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--sp-8)', alignItems: 'start' }}>
        {/* Roles list */}
        <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
          {rolesLoading ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Fetching role structures...</p>
          ) : (
            <Table
              columns={[
                {
                  header: 'Role Name',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: 'var(--fs-xs)', color: 'var(--text-primary)' }}>
                      <Shield size={14} color="var(--primary-color)" />
                      {row.name}
                    </div>
                  ),
                  key: 'name'
                },
                { header: 'Description', accessor: 'description', key: 'desc' },
                {
                  header: 'Permissions Count',
                  accessor: (row: any) => (
                    <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                      {(row.permissions || []).length} assigned
                    </span>
                  ),
                  key: 'perms'
                },
                {
                  header: 'Actions',
                  accessor: (row: any) => (
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={['SUPER_ADMIN', 'ORG_ADMIN', 'MEMBER'].includes(row.name)}
                      onClick={() => {
                        if (confirm('Permanently delete custom role definitions?')) {
                          deleteRoleMutation.mutate(row._id);
                        }
                      }}
                    >
                      <Trash size={12} />
                    </Button>
                  ),
                  key: 'actions'
                }
              ]}
              data={roles}
              emptyMessage="No roles seeded."
            />
          )}
        </div>

        {/* Add new role */}
        <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-4)' }}>
            Register New Security Role
          </h3>

          {serverError && (
            <div style={{ backgroundColor: 'var(--status-error-light)', border: '1px solid var(--status-error)', color: 'var(--status-error)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-2)', fontSize: 'var(--fs-xs)', marginBottom: 'var(--sp-3)', textAlign: 'center' }}>
              {serverError}
            </div>
          )}

          <form onSubmit={handleCreateRole} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <Input
              label="Role Code Name"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              placeholder="e.g. MODERATOR"
              required
            />

            <Input
              label="Description"
              value={roleDesc}
              onChange={(e) => setRoleDesc(e.target.value)}
              placeholder="Describe access privileges..."
            />

            {/* Permission checklist */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
                Associate Micro-permissions
              </label>

              {permissionsLoading ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '10px' }}>Loading permissions list...</p>
              ) : (
                <div style={{
                  maxHeight: '200px',
                  overflowY: 'auto',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 'var(--sp-2)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}>
                  {permissions.map((perm: any) => (
                    <label
                      key={perm._id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '11px',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        padding: '4px',
                        borderRadius: 'var(--radius-xs)'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <input
                        type="checkbox"
                        checked={selectedPermissions.includes(perm._id)}
                        onChange={() => handleTogglePermission(perm._id)}
                      />
                      <span>{perm.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <Button type="submit" isLoading={createRoleMutation.isPending}>
              <Plus size={14} style={{ marginRight: '6px' }} /> Register Role
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
