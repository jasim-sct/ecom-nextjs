'use client';

import React from 'react';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';
import Table from '@/components/ui/Table/Table';
import { useAppStore } from '@/store/appStore';

export default function ComparePage() {
  const products = useAppStore((state) => state.products);

  const compareList = products.slice(0, 2);

  return (
    <div style={containerStyle}>
      <Header />
      <main style={mainContent}>
        <h1 style={titleStyle}>Product Comparison</h1>
        <p style={subStyle}>Evaluate technical attributes side-by-side.</p>

        {compareList.length === 0 ? (
          <p>No products selected for comparison.</p>
        ) : (
          <Table
            columns={[
              { header: 'Specification Metric', accessor: 'key', key: 'metric' },
              ...compareList.map((p, idx) => ({
                header: p.name,
                accessor: (row: any) => row.vals[idx],
                key: `p_${p.id}`
              }))
            ]}
            data={[
              { key: 'Brand', vals: compareList.map(p => p.brand) },
              { key: 'Price', vals: compareList.map(p => `$${p.price}`) },
              { key: 'SKU Code', vals: compareList.map(p => p.sku) },
              { key: 'Rating', vals: compareList.map(p => `${p.rating} / 5.0`) },
            ]}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}

const containerStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
};

const mainContent: React.CSSProperties = {
  flexGrow: 1,
  maxWidth: '1000px',
  margin: '0 auto',
  padding: 'var(--sp-8) var(--sp-6) var(--sp-12) var(--sp-6)',
  width: '100%',
};

const titleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xl)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
};

const subStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
  marginBottom: 'var(--sp-8)',
};
