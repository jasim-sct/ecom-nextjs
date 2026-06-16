'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  Package, 
  Trash, 
  Eye, 
  CheckCircle, 
  XCircle,
  Plus
} from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Table from '@/components/ui/Table/Table';
import Input from '@/components/ui/Input/Input';

export default function AdminProductsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  // Fetch Products
  const { data: productsData, isLoading } = useQuery({
    queryKey: ['adminProducts', search, status, page],
    queryFn: () => fetch(`/api/admin/products?search=${search}&status=${status}&page=${page}&limit=10`).then((res) => res.json()),
  });

  // Approve/Reject Mutation
  const moderateProductMutation = useMutation({
    mutationFn: (body: { id: string; approvalStatus: 'APPROVED' | 'REJECTED' }) =>
      fetch('/api/admin/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['adminAnalytics'] });
    },
  });

  // Delete Mutation
  const deleteProductMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['adminAnalytics'] });
    },
  });

  const products = productsData?.products || [];
  const total = productsData?.total || 0;
  const totalPages = Math.ceil(total / 10);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Title block */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
            Product Catalog
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Moderate product listings submitted by merchants, examine item configurations, and manage inventories.
          </p>
        </div>

        <Button onClick={() => router.push('/admin/products/create')}>
          <Plus size={14} style={{ marginRight: '6px' }} /> Create Product
        </Button>
      </div>

      {/* Filters */}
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
            placeholder="Search by product name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            style={{ paddingLeft: '36px' }}
          />
          <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        </div>

        <div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              fontSize: 'var(--fs-xs)',
              backgroundColor: 'var(--bg-primary)',
              color: 'var(--text-primary)'
            }}
          >
            <option value="">All Verification States</option>
            <option value="PENDING">PENDING MODERATION</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>
      </div>

      {/* Table grid */}
      <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        {isLoading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)', textAlign: 'center', padding: 'var(--sp-12)' }}>
            Retrieving catalog records...
          </p>
        ) : (
          <>
            <Table
              columns={[
                {
                  header: 'Product Name',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        backgroundColor: 'var(--bg-secondary)',
                        color: 'var(--text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Package size={16} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 'var(--fw-semibold)', color: 'var(--text-primary)', fontSize: 'var(--fs-xs)' }}>
                          {row.name}
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
                          ID: {row._id}
                        </span>
                      </div>
                    </div>
                  ),
                  key: 'name'
                },
                {
                  header: 'Brand',
                  accessor: (row: any) => row.brandId?.name || 'Generic',
                  key: 'brand'
                },
                {
                  header: 'Category',
                  accessor: (row: any) => row.categoryId?.name || 'Uncategorized',
                  key: 'category'
                },
                {
                  header: 'Verification',
                  accessor: (row: any) => (
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '99px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      backgroundColor: row.approvalStatus === 'APPROVED' ? 'var(--status-success-light)' : row.approvalStatus === 'REJECTED' ? 'var(--status-error-light)' : 'var(--status-warning-light)',
                      color: row.approvalStatus === 'APPROVED' ? 'var(--status-success)' : row.approvalStatus === 'REJECTED' ? 'var(--status-error)' : 'var(--status-warning)'
                    }}>
                      {row.approvalStatus}
                    </span>
                  ),
                  key: 'approvalStatus'
                },
                {
                  header: 'Actions',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => router.push(`/admin/products/${row._id}`)}
                        aria-label="View Details"
                      >
                        <Eye size={14} />
                      </Button>

                      {row.approvalStatus !== 'APPROVED' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => moderateProductMutation.mutate({ id: row._id, approvalStatus: 'APPROVED' })}
                          aria-label="Approve Product"
                        >
                          <CheckCircle size={14} color="var(--status-success)" />
                        </Button>
                      )}

                      {row.approvalStatus !== 'REJECTED' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => moderateProductMutation.mutate({ id: row._id, approvalStatus: 'REJECTED' })}
                          aria-label="Reject Product"
                        >
                          <XCircle size={14} color="var(--status-error)" />
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          if (confirm('Permanently delete product listing and variants?')) {
                            deleteProductMutation.mutate(row._id);
                          }
                        }}
                        aria-label="Delete Product"
                      >
                        <Trash size={14} />
                      </Button>
                    </div>
                  ),
                  key: 'actions'
                }
              ]}
              data={products}
              emptyMessage="No product listings match verification filter."
            />

            {/* Pagination */}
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
