'use client';

import React, { useState, useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { AlertTriangle, Plus, Minus } from 'lucide-react';
import Table from '@/components/ui/Table/Table';

interface InventoryDisplayItem {
  id: string;
  sku: string;
  name: string;
  available: number;
  reserved: number;
}

export default function VendorInventoryControl() {
  const [inventoryList, setInventoryList] = useState<InventoryDisplayItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/vendor/inventory');
      if (res.ok) {
        const data = await res.json();
        setInventoryList(data.inventory);
      }
    } catch (error) {
      console.error('Failed to fetch inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleAdjustStock = async (item: InventoryDisplayItem, val: number) => {
    try {
      const res = await fetch('/api/vendor/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sku: item.sku,
          quantity: val,
          type: 'ADJUSTMENT'
        })
      });

      if (res.ok) {
        // Optimistically update
        setInventoryList(prev =>
          prev.map(i =>
            i.id === item.id ? { ...i, available: Math.max(0, i.available + val) } : i
          )
        );
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to adjust stock');
      }
    } catch (error) {
      alert('Network error during stock adjustment');
    }
  };

  const totalStock = inventoryList.reduce((sum, item) => sum + item.available, 0);
  const lowStockCount = inventoryList.filter(item => item.available < 15).length;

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
          Inventory Stockroom
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Monitor stock availability levels, edit reserved buffers, and receive warning flags.
        </p>
      </div>

      {/* Overview stats cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 'var(--sp-4)'
      }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-4)' }}>
          <span style={{ fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Available Stock Units</span>
          <h3 style={{ margin: '4px 0 0 0', fontSize: 'var(--fs-lg)', fontWeight: 'bold' }}>{totalStock}</h3>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-4)' }}>
          <span style={{ fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Low-Stock SKUs</span>
          <h3 style={{ margin: '4px 0 0 0', fontSize: 'var(--fs-lg)', fontWeight: 'bold', color: lowStockCount > 0 ? 'var(--status-warning)' : 'inherit' }}>{lowStockCount}</h3>
        </div>
      </div>

      {/* Main Inventory table */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        <Table
          columns={[
            {
              header: 'Product Info',
              accessor: (row: InventoryDisplayItem) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: 'bold', fontSize: 'var(--fs-xs)' }}>{row.name}</span>
                  <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>SKU: {row.sku}</span>
                </div>
              ),
              key: 'info'
            },
            {
              header: 'Stock Status',
              accessor: (row: InventoryDisplayItem) => {
                const isLow = row.available < 15;
                return (
                  <span style={{
                    padding: '2px 8px',
                    borderRadius: '99px',
                    fontSize: '9px',
                    fontWeight: 'bold',
                    backgroundColor: isLow ? 'var(--status-warning-light)' : 'var(--status-success-light)',
                    color: isLow ? 'var(--status-warning)' : 'var(--status-success)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    {isLow ? <AlertTriangle size={10} /> : null}
                    {isLow ? 'Low Stock' : 'Good Stock'}
                  </span>
                );
              },
              key: 'status'
            },
            { header: 'Available Units', accessor: 'available', key: 'available' },
            { header: 'Reserved Buffer', accessor: 'reserved', key: 'reserved' },
            {
              header: 'Quick Adjust Stock',
              accessor: (row: InventoryDisplayItem) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    onClick={() => handleAdjustStock(row, -5)}
                    style={{
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-xs)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'transparent',
                      cursor: 'pointer',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                    title="Decrease by 5"
                  >
                    <Minus size={10} />5
                  </button>
                  <button
                    onClick={() => handleAdjustStock(row, 5)}
                    style={{
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-xs)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'transparent',
                      cursor: 'pointer',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                    title="Increase by 5"
                  >
                    <Plus size={10} />5
                  </button>
                </div>
              ),
              key: 'adjust'
            }
          ]}
          data={inventoryList}
        />
      </div>
    </div>
  );
}
