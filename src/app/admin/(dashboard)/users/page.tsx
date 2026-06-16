'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Search, 
  Trash, 
  UserX, 
  UserCheck, 
  Eye, 
  SlidersHorizontal 
} from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Table from '@/components/ui/Table/Table';
import Input from '@/components/ui/Input/Input';

export default function AdminUsersPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Fetch Users
  const { data: usersData, isLoading } = useQuery({
    queryKey: ['adminUsers', search, page, sortBy, sortOrder],
    queryFn: () => fetch(`/api/admin/users?search=${search}&page=${page}&limit=10&sortBy=${sortBy}&sortOrder=${sortOrder}`).then((res) => res.json()),
  });

  // Suspend/Activate Mutation
  const updateUserMutation = useMutation({
    mutationFn: (body: { id: string; status: 'ACTIVE' | 'SUSPENDED' }) =>
      fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
    },
  });

  // Delete Mutation
  const deleteUserMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/users?id=${id}`, { method: 'DELETE' }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
    },
  });

  const usersList = usersData?.users || [];
  const totalUsers = usersData?.total || 0;
  const totalPages = Math.ceil(totalUsers / 10);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Title block */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
            User Matrix
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Manage access credentials, roles, and status levels for customer, vendor, and employee accounts.
          </p>
        </div>

        <Button onClick={() => router.push('/admin/users/create')}>
          <Plus size={14} style={{ marginRight: '6px' }} /> Register Account
        </Button>
      </div>

      {/* Filter and Search Panel */}
      <div style={{
        display: 'flex',
        gap: 'var(--sp-4)',
        backgroundColor: 'var(--bg-primary)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-sm)',
        padding: 'var(--sp-4)',
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <Input
            placeholder="Search by name, email, or username..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            style={{ paddingLeft: '36px' }}
          />
          <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        </div>

        <div style={{ display: 'flex', gap: 'var(--sp-2)', alignItems: 'center' }}>
          <SlidersHorizontal size={14} style={{ color: 'var(--text-muted)' }} />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              fontSize: 'var(--fs-xs)',
              backgroundColor: 'var(--bg-primary)'
            }}
          >
            <option value="createdAt">Date Created</option>
            <option value="username">Username</option>
            <option value="email">Email</option>
          </select>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              fontSize: 'var(--fs-xs)',
              backgroundColor: 'var(--bg-primary)'
            }}
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>
      </div>

      {/* Table view */}
      <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        {isLoading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)', textAlign: 'center', padding: 'var(--sp-12)' }}>
            Retrieving account records...
          </p>
        ) : (
          <>
            <Table
              columns={[
                {
                  header: 'User',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--primary-color)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: '11px'
                      }}>
                        {row.username?.substring(0, 2).toUpperCase() || 'AD'}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 'var(--fw-semibold)', color: 'var(--text-primary)', fontSize: 'var(--fs-xs)' }}>
                          {row.profile?.firstName} {row.profile?.lastName}
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
                          @{row.username}
                        </span>
                      </div>
                    </div>
                  ),
                  key: 'user'
                },
                { header: 'Email Address', accessor: 'email', key: 'email' },
                {
                  header: 'Clearance Role',
                  accessor: (row: any) => (
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '99px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      backgroundColor: 'var(--bg-tertiary)',
                      color: 'var(--text-secondary)'
                    }}>
                      {row.role?.name || 'MEMBER'}
                    </span>
                  ),
                  key: 'role'
                },
                {
                  header: 'Status',
                  accessor: (row: any) => (
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '99px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      backgroundColor: row.status === 'ACTIVE' ? 'var(--status-success-light)' : 'var(--status-error-light)',
                      color: row.status === 'ACTIVE' ? 'var(--status-success)' : 'var(--status-error)'
                    }}>
                      {row.status}
                    </span>
                  ),
                  key: 'status'
                },
                {
                  header: 'Actions',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => router.push(`/admin/users/${row._id}`)}
                        aria-label="View Details"
                      >
                        <Eye size={14} />
                      </Button>

                      {row.status === 'ACTIVE' ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => updateUserMutation.mutate({ id: row._id, status: 'SUSPENDED' })}
                          aria-label="Suspend User"
                        >
                          <UserX size={14} />
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => updateUserMutation.mutate({ id: row._id, status: 'ACTIVE' })}
                          aria-label="Activate User"
                        >
                          <UserCheck size={14} />
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          if (confirm('Permanently delete user account?')) {
                            deleteUserMutation.mutate(row._id);
                          }
                        }}
                        aria-label="Delete User"
                      >
                        <Trash size={14} />
                      </Button>
                    </div>
                  ),
                  key: 'actions'
                }
              ]}
              data={usersList}
              emptyMessage="No system users match the current filter selection."
            />

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--sp-6)', borderTop: '1px solid var(--border-color)', paddingTop: 'var(--sp-4)' }}>
                <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                  Showing page {page} of {totalPages}
                </span>
                <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={page === 1}
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={page === totalPages}
                    onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
