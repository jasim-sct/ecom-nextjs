'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  ShoppingCart, 
  Eye, 
  SlidersHorizontal,
  Truck,
  CheckCircle,
  XCircle
} from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Table from '@/components/ui/Table/Table';
import Input from '@/components/ui/Input/Input';

export default function AdminOrdersPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  // Fetch Orders
  const { data: ordersData, isLoading } = useQuery({
    queryKey: ['adminOrders', search, status, page],
    queryFn: () => fetch(`/api/admin/orders?search=${search}&status=${status}&page=${page}&limit=10`).then((res) => res.json()),
  });

  // Update Order Status Mutation
  const updateOrderStatusMutation = useMutation({
    mutationFn: (body: { id: string; status: string }) =>
      fetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
      queryClient.invalidateQueries({ queryKey: ['adminAnalytics'] });
    },
  });

  const orders = ordersData?.orders || [];
  const total = ordersData?.total || 0;
  const totalPages = Math.ceil(total / 10);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Order Fulfillment Desk
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Track marketplace orders, manage shipment statuses, and coordinate customer service requests.
        </p>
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
            placeholder="Search by order number (e.g. ORD-123)..."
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
            <option value="">All Fulfillment States</option>
            <option value="PENDING">PENDING</option>
            <option value="PROCESSING">PROCESSING</option>
            <option value="SHIPPED">SHIPPED</option>
            <option value="DELIVERED">DELIVERED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>

      {/* Table grid */}
      <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        {isLoading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)', textAlign: 'center', padding: 'var(--sp-12)' }}>
            Retrieving purchase records...
          </p>
        ) : (
          <>
            <Table
              columns={[
                {
                  header: 'Order Reference',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        backgroundColor: 'var(--bg-secondary)',
                        color: 'var(--primary-color)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <ShoppingCart size={16} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 'var(--fw-semibold)', color: 'var(--text-primary)', fontSize: 'var(--fs-xs)' }}>
                          {row.orderNumber || `ORD-${row._id.substring(18).toUpperCase()}`}
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
                          Placed: {new Date(row.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ),
                  key: 'orderNumber'
                },
                {
                  header: 'Customer',
                  accessor: (row: any) => row.shippingAddress?.firstName ? `${row.shippingAddress.firstName} ${row.shippingAddress.lastName}` : 'Guest User',
                  key: 'customer'
                },
                {
                  header: 'Total Price',
                  accessor: (row: any) => `$${Number(row.totalPrice || 0).toFixed(2)}`,
                  key: 'totalPrice'
                },
                {
                  header: 'Status',
                  accessor: (row: any) => (
                    <select
                      value={row.status}
                      onChange={(e) => updateOrderStatusMutation.mutate({ id: row._id, status: e.target.value })}
                      style={{
                        padding: '4px 8px',
                        borderRadius: 'var(--radius-xs)',
                        border: '1px solid var(--border-color)',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        backgroundColor: 'var(--bg-primary)',
                        color: 'var(--text-primary)'
                      }}
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="PROCESSING">PROCESSING</option>
                      <option value="SHIPPED">SHIPPED</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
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
                        onClick={() => router.push(`/admin/orders/${row._id}`)}
                        aria-label="View Details"
                      >
                        <Eye size={14} />
                      </Button>

                      {row.status === 'PROCESSING' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => updateOrderStatusMutation.mutate({ id: row._id, status: 'SHIPPED' })}
                          aria-label="Mark Shipped"
                        >
                          <Truck size={14} />
                        </Button>
                      )}

                      {row.status === 'SHIPPED' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => updateOrderStatusMutation.mutate({ id: row._id, status: 'DELIVERED' })}
                          aria-label="Mark Delivered"
                        >
                          <CheckCircle size={14} />
                        </Button>
                      )}
                    </div>
                  ),
                  key: 'actions'
                }
              ]}
              data={orders}
              emptyMessage="No customer transactions match filter status."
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
