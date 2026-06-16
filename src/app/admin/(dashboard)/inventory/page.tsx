'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Save, AlertTriangle, CheckCircle, Package } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Table from '@/components/ui/Table/Table';
import Input from '@/components/ui/Input/Input';

export default function AdminInventoryPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [lowStock, setLowStock] = useState(false);

  // Track modified row values locally
  const [editingRow, setEditingRow] = useState<string | null>(null);
  const [editQty, setEditQty] = useState<number>(0);
  const [editThreshold, setEditThreshold] = useState<number>(0);

  // Fetch Inventory
  const { data: inventoryData, isLoading } = useQuery({
    queryKey: ['adminInventory', search, lowStock],
    queryFn: () => fetch(`/api/admin/inventory?search=${search}&lowStock=${lowStock}`).then((res) => res.json()),
  });

  // Update Inventory Mutation
  const updateInventoryMutation = useMutation({
    mutationFn: (body: { id: string; quantity: number; lowStockThreshold: number }) =>
      fetch('/api/admin/inventory', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminInventory'] });
      setEditingRow(null);
    },
  });

  const inventory = inventoryData?.inventory || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Warehouse Stock Control
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Audit physical inventory, track reserved checkouts, and adjust alert thresholds.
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
            placeholder="Search by SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '36px' }}
          />
          <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        </div>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={lowStock}
            onChange={(e) => setLowStock(e.target.checked)}
          />
          <span>Show Low Stock Alerts Only</span>
        </label>
      </div>

      {/* Main Table */}
      <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        {isLoading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)', textAlign: 'center', padding: 'var(--sp-12)' }}>
            Retrieving inventory sheets...
          </p>
        ) : (
          <Table
            columns={[
              {
                header: 'SKU Code',
                accessor: (row: any) => (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: 'var(--fs-xs)', color: 'var(--text-primary)' }}>
                    <Package size={14} color="var(--primary-color)" />
                    <code>{row.sku}</code>
                  </div>
                ),
                key: 'sku'
              },
              {
                header: 'Warehouse Stock',
                accessor: (row: any) => {
                  const isEditing = editingRow === row._id;
                  return isEditing ? (
                    <input
                      type="number"
                      value={editQty}
                      onChange={(e) => setEditQty(Number(e.target.value))}
                      style={{
                        width: '80px',
                        padding: '4px 8px',
                        border: '1px solid var(--primary-color)',
                        borderRadius: 'var(--radius-xs)',
                        backgroundColor: 'var(--bg-primary)',
                        color: 'var(--text-primary)',
                        fontSize: 'var(--fs-xs)'
                      }}
                    />
                  ) : (
                    <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-primary)' }}>
                      {row.quantity} units
                    </span>
                  );
                },
                key: 'quantity'
              },
              {
                header: 'Reserved Cart',
                accessor: (row: any) => `${row.reservedQuantity || 0} reserved`,
                key: 'reserved'
              },
              {
                header: 'Low Alert Threshold',
                accessor: (row: any) => {
                  const isEditing = editingRow === row._id;
                  return isEditing ? (
                    <input
                      type="number"
                      value={editThreshold}
                      onChange={(e) => setEditThreshold(Number(e.target.value))}
                      style={{
                        width: '80px',
                        padding: '4px 8px',
                        border: '1px solid var(--primary-color)',
                        borderRadius: 'var(--radius-xs)',
                        backgroundColor: 'var(--bg-primary)',
                        color: 'var(--text-primary)',
                        fontSize: 'var(--fs-xs)'
                      }}
                    />
                  ) : (
                    <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                      {row.lowStockThreshold} units
                    </span>
                  );
                },
                key: 'lowStockThreshold'
              },
              {
                header: 'Status Indicator',
                accessor: (row: any) => {
                  const isLow = row.quantity <= row.lowStockThreshold;
                  return (
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      color: isLow ? 'var(--status-error)' : 'var(--status-success)'
                    }}>
                      {isLow ? <AlertTriangle size={12} /> : <CheckCircle size={12} />}
                      {isLow ? 'CRITICAL LOW' : 'ADEQUATE'}
                    </span>
                  );
                },
                key: 'status'
              },
              {
                header: 'Actions',
                accessor: (row: any) => {
                  const isEditing = editingRow === row._id;
                  return isEditing ? (
                    <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
                      <Button
                        size="sm"
                        onClick={() => updateInventoryMutation.mutate({
                          id: row._id,
                          quantity: editQty,
                          lowStockThreshold: editThreshold
                        })}
                        isLoading={updateInventoryMutation.isPending}
                      >
                        <Save size={12} style={{ marginRight: '4px' }} /> Save
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditingRow(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setEditingRow(row._id);
                        setEditQty(row.quantity);
                        setEditThreshold(row.lowStockThreshold);
                      }}
                    >
                      Adjust Stock
                    </Button>
                  );
                },
                key: 'actions'
              }
            ]}
            data={inventory}
            emptyMessage="No inventory sheets registered."
          />
        )}
      </div>
    </div>
  );
}
