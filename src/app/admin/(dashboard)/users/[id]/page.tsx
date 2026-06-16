'use client';

import React, { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Shield, User as UserIcon, CheckCircle2 } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function AdminUserDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const userId = resolvedParams.id;
  const router = useRouter();
  const queryClient = useQueryClient();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [roleName, setRoleName] = useState('MEMBER');
  const [status, setStatus] = useState<'ACTIVE' | 'SUSPENDED'>('ACTIVE');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Fetch single user details
  const { data: userData, isLoading } = useQuery({
    queryKey: ['adminUserDetail', userId],
    queryFn: () => fetch(`/api/admin/users?id=${userId}`).then((res) => res.json()),
  });

  // Populate local states when query completes
  React.useEffect(() => {
    if (userData?.user) {
      setFirstName(userData.user.profile?.firstName || '');
      setLastName(userData.user.profile?.lastName || '');
      setRoleName(userData.user.role?.name || 'MEMBER');
      setStatus(userData.user.status || 'ACTIVE');
    }
  }, [userData]);

  // Update User Mutation
  const updateUserMutation = useMutation({
    mutationFn: (body: any) =>
      fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUserDetail', userId] });
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      setSuccessMsg('Account details saved successfully.');
      setTimeout(() => setSuccessMsg(null), 3000);
    },
  });

  const user = userData?.user;

  if (isLoading) {
    return <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Loading profile data...</p>;
  }

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--sp-12)' }}>
        <p style={{ color: 'var(--status-error)', fontWeight: 'bold' }}>User profile not found.</p>
        <Button onClick={() => router.push('/admin/users')} style={{ marginTop: 'var(--sp-4)' }}>Back to Matrix</Button>
      </div>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserMutation.mutate({
      id: userId,
      firstName,
      lastName,
      roleName,
      status
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Header breadcrumb */}
      <div>
        <button
          onClick={() => router.push('/admin/users')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer' }}
        >
          <ArrowLeft size={14} /> Back to Matrix
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
            User Account Profile
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Inspect system clearances, update credentials, and suspend account privileges.
          </p>
        </div>
      </div>

      {successMsg && (
        <div style={{ backgroundColor: 'var(--status-success-light)', border: '1px solid var(--status-success)', color: 'var(--status-success)', borderRadius: 'var(--radius-sm)', padding: 'var(--sp-3)', fontSize: 'var(--fs-xs)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={16} /> {successMsg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 'var(--sp-8)', alignItems: 'start' }}>
        {/* Left side summary card */}
        <div style={{
          backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-6)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--sp-4)',
          textAlign: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            backgroundColor: 'var(--primary-color)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: 'var(--fs-2xl)'
          }}>
            {user.username?.substring(0, 2).toUpperCase()}
          </div>

          <div>
            <h2 style={{ fontSize: 'var(--fs-md)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
              {user.profile?.firstName} {user.profile?.lastName}
            </h2>
            <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' }}>@{user.username}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-1)', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--sp-2)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Email</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{user.email}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', borderBottom: '1px solid var(--border-color)', padding: 'var(--sp-2) 0' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Clearance</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{user.role?.name || 'MEMBER'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', padding: 'var(--sp-2) 0' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Status</span>
              <span style={{
                color: user.status === 'ACTIVE' ? 'var(--status-success)' : 'var(--status-error)',
                fontWeight: 'bold'
              }}>{user.status}</span>
            </div>
          </div>
        </div>

        {/* Right side form */}
        <div style={{
          backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-8)',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-6)', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--sp-2)' }}>
            Profile & Authentication Details
          </h3>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
              <Input
                label="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <Input
                label="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Role Clearance</label>
                <select
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  style={{
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    fontSize: 'var(--fs-xs)',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)'
                  }}
                >
                  <option value="MEMBER">MEMBER</option>
                  <option value="ORG_ADMIN">ORG_ADMIN</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Account Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  style={{
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    fontSize: 'var(--fs-xs)',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)'
                  }}
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--sp-4)' }}>
              <Button type="submit" isLoading={updateUserMutation.isPending}>
                <Save size={16} style={{ marginRight: '8px' }} /> Save Changes
              </Button>
            </div>
          </form>

          {/* Assigned Permissions matrix */}
          {user.role?.permissions && (
            <div style={{ marginTop: 'var(--sp-8)' }}>
              <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-4)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Shield size={16} /> Inherited Access Permissions
              </h3>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: 'var(--sp-2)'
              }}>
                {user.role.permissions.map((perm: any, idx: number) => (
                  <div
                    key={idx}
                    style={{
                      padding: 'var(--sp-2) var(--sp-3)',
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '10px',
                      fontWeight: '500',
                      color: 'var(--text-secondary)'
                    }}
                  >
                    {typeof perm === 'string' ? perm : perm.name}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
