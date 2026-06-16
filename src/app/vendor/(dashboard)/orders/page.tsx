'use client';

import React, { useState, useEffect } from 'react';
import { useAppStore, MockOrder } from '@/store/appStore';
import { Search, Eye, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

export default function VendorOrdersQueue() {
  const router = useRouter();
  const orders = useAppStore((state) => state.orders);
  const setOrders = useAppStore((state) => state.setOrders);
  const updateOrderStatusStore = useAppStore((state) => state.updateOrderStatus);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/vendor/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders);
      }
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/vendor/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        updateOrderStatusStore(id, newStatus as any);
        alert('Order fulfillment status updated successfully!');
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to update order status');
      }
    } catch (error) {
      alert('Network error during order update');
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch = o.orderNumber.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !status || o.status === status;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', padding: 'var(--sp-4)', fontFamily: 'var(--font-family)' }}>
        <div style={{ height: '32px', width: '240px', backgroundColor: '#E9EBF0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
        <div style={{ height: '200px', backgroundColor: '#E9EBF0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Orders Fulfillment Queue
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Moderate client payments, coordinate dispatch operations, and record shipping details.
        </p>
      </div>

      {/* Filter matrix */}
      <div style={{
        display: 'flex',
        gap: 'var(--sp-4)',
        backgroundColor: '#FFFFFF',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-sm)',
        padding: 'var(--sp-4)',
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <Input
            placeholder="Search by order serial ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '36px' }}
          />
          <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        </div>

        <div style={{ display: 'flex', gap: 'var(--sp-2)', alignItems: 'center' }}>
          <SlidersHorizontal size={14} style={{ color: 'var(--text-muted)' }} />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              fontSize: 'var(--fs-xs)',
              backgroundColor: '#FFFFFF',
              color: 'var(--text-primary)'
            }}
          >
            <option value="">All Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="PAID">PAID</option>
            <option value="SHIPPED">SHIPPED</option>
            <option value="DELIVERED">DELIVERED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>

      {/* Main orders table */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        <Table
          columns={[
            {
              header: 'Order Reference',
              accessor: (row: MockOrder) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
                  <ShoppingBag size={14} style={{ color: 'var(--primary-color)' }} />
                  <span style={{ fontWeight: 'bold', fontSize: 'var(--fs-xs)' }}>{row.orderNumber}</span>
                </div>
              ),
              key: 'number'
            },
            { header: 'Order Date', accessor: 'placedAt', key: 'date' },
            { header: 'Items Ordered', accessor: (row: MockOrder) => `${row.items?.length || 1} items`, key: 'items' },
            { header: 'Total Value', accessor: (row: MockOrder) => `$${row.total.toFixed(2)}`, key: 'total' },
            {
              header: 'Fulfillment State',
              accessor: (row: MockOrder) => (
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '99px',
                  fontSize: '9px',
                  fontWeight: 'bold',
                  backgroundColor: row.status === 'PAID' || row.status === 'DELIVERED' ? 'var(--status-success-light)' : row.status === 'CANCELLED' ? 'var(--status-error-light)' : 'var(--status-warning-light)',
                  color: row.status === 'PAID' || row.status === 'DELIVERED' ? 'var(--status-success)' : row.status === 'CANCELLED' ? 'var(--status-error)' : 'var(--status-warning)'
                }}>
                  {row.status}
                </span>
              ),
              key: 'status'
            },
            {
              header: 'Actions',
              accessor: (row: MockOrder) => (
                <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
                  <Button size="sm" variant="secondary" onClick={() => router.push(`/vendor/orders/${row.id}`)} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Eye size={12} /> Dispatch Center
                  </Button>

                  <select
                    value={row.status}
                    onChange={(e) => handleStatusChange(row.id, e.target.value)}
                    style={{
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-xs)',
                      border: '1px solid var(--border-color)',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      backgroundColor: '#FFFFFF',
                      color: 'var(--text-primary)'
                    }}
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="PAID">PAID</option>
                    <option value="SHIPPED">SHIPPED</option>
                    <option value="DELIVERED">DELIVERED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              ),
              key: 'actions'
            }
          ]}
          data={filteredOrders}
          emptyMessage="No customer orders matching current filter criteria."
        />
      </div>
    </div>
  );
}
