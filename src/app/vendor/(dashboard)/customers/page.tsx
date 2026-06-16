'use client';

import React, { useState, useEffect } from 'react';
import { Mail, Phone, Calendar } from 'lucide-react';
import Table from '@/components/ui/Table/Table';

interface CustomerDisplayItem {
  name: string;
  email: string;
  phone: string;
  location: string;
  ordersCount: number;
  spent: string;
  joined: string;
}

export default function VendorCustomersCatalog() {
  const [customers, setCustomers] = useState<CustomerDisplayItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCustomers() {
      try {
        setLoading(true);
        const res = await fetch('/api/vendor/customers');
        if (res.ok) {
          const data = await res.json();
          setCustomers(data.customers);
        }
      } catch (error) {
        console.error('Failed to load customers:', error);
      } finally {
        setLoading(false);
      }
    }
    loadCustomers();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', padding: 'var(--sp-4)', fontFamily: 'var(--font-family)' }}>
        <div style={{ height: '32px', width: '240px', backgroundColor: '#E9EBF0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
        <div style={{ height: '200px', backgroundColor: '#E9EBF0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', fontFamily: 'var(--font-family)' }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Customer Registry
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Browse customer information files, locate support emails, and track client purchase histories.
        </p>
      </div>

      {/* Overview stats cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 'var(--sp-4)'
      }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-4)' }}>
          <span style={{ fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Total Registered Buyers</span>
          <h3 style={{ margin: '4px 0 0 0', fontSize: 'var(--fs-lg)', fontWeight: 'bold' }}>{customers.length}</h3>
        </div>
      </div>

      {/* Main Table */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        <Table
          columns={[
            {
              header: 'Customer Details',
              accessor: (row: CustomerDisplayItem) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--primary-muted)',
                    color: 'var(--primary-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: 'var(--fs-xs)'
                  }}>{row.name ? row.name[0] : 'U'}</div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 'bold', color: 'var(--text-primary)', fontSize: 'var(--fs-xs)' }}>{row.name}</span>
                    <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>{row.location}</span>
                  </div>
                </div>
              ),
              key: 'details'
            },
            {
              header: 'Contact Info',
              accessor: (row: CustomerDisplayItem) => (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '11px', color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Mail size={10} /> {row.email}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Phone size={10} /> {row.phone}</span>
                </div>
              ),
              key: 'contact'
            },
            { header: 'Orders Placed', accessor: 'ordersCount', key: 'orders' },
            { header: 'Lifetime Spend', accessor: 'spent', key: 'spend' },
            {
              header: 'Joined Date',
              accessor: (row: CustomerDisplayItem) => (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-secondary)' }}>
                  <Calendar size={10} /> {row.joined}
                </span>
              ),
              key: 'joined'
            }
          ]}
          data={customers}
        />
      </div>
    </div>
  );
}
