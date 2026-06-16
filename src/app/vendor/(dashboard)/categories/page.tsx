'use client';

import React from 'react';
import { useAppStore } from '@/store/appStore';
import { Tag, BookOpen, AlertCircle } from 'lucide-react';
import Table from '@/components/ui/Table/Table';

export default function VendorCategoriesBrowse() {
  const products = useAppStore((state) => state.products);

  // Group by category to see counts
  const categoryCounts = products.reduce((acc: Record<string, number>, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});

  const categoriesData = [
    { name: 'Electronics', slug: 'electronics', count: categoryCounts['Electronics'] || 0, status: 'ACTIVE', restrictions: 'None' },
    { name: 'Apparel', slug: 'apparel', count: categoryCounts['Apparel'] || 0, status: 'ACTIVE', restrictions: 'None' },
    { name: 'Software', slug: 'software', count: categoryCounts['Software'] || 0, status: 'ACTIVE', restrictions: 'Digital delivery setup required' },
    { name: 'Hardware', slug: 'hardware', count: categoryCounts['Hardware'] || 0, status: 'ACTIVE', restrictions: 'Heavy shipping fees apply' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Catalog Categories
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Browse marketplace category routing channels and associated listing parameters.
        </p>
      </div>

      {/* Info Notice */}
      <div style={{
        backgroundColor: 'var(--primary-muted)',
        border: '1px solid var(--primary-light)',
        borderRadius: 'var(--radius-sm)',
        padding: 'var(--sp-4)',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--sp-3)',
        color: 'var(--primary-color)'
      }}>
        <AlertCircle size={18} />
        <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold' }}>
          Notice: Certain categories (like Software) require marketplace manager approval prior to listing propagation.
        </span>
      </div>

      {/* Category list table */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        <Table
          columns={[
            {
              header: 'Category Name',
              accessor: (row: any) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Tag size={16} style={{ color: 'var(--primary-color)' }} />
                  <span style={{ fontWeight: 'bold', color: 'var(--text-primary)', fontSize: 'var(--fs-xs)' }}>{row.name}</span>
                </div>
              ),
              key: 'name'
            },
            { header: 'URL Slug Path', accessor: (row: any) => `/${row.slug}`, key: 'slug' },
            { header: 'Your Active SKUs', accessor: 'count', key: 'count' },
            { header: 'Fulfillment Restriction', accessor: 'restrictions', key: 'restrictions' },
            {
              header: 'Category Status',
              accessor: (row: any) => (
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '99px',
                  fontSize: '9px',
                  fontWeight: 'bold',
                  backgroundColor: 'var(--status-success-light)',
                  color: 'var(--status-success)'
                }}>
                  {row.status}
                </span>
              ),
              key: 'status'
            }
          ]}
          data={categoriesData}
        />
      </div>
    </div>
  );
}
