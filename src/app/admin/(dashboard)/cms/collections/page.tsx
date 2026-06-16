'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FolderHeart, Plus, Trash, Save, LayoutGrid, Check } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

interface CollectionItem {
  id: string;
  name: string;
  description: string;
  productIds: string[];
}

export default function AdminCMSCollectionsPage() {
  const products = useAppStore((state) => state.products);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [collectionsList, setCollectionsList] = useState<CollectionItem[]>([
    { id: 'col1', name: 'Summer Hot Deals', description: 'Curated promotional electronics and gear.', productIds: ['prod_1', 'prod_2'] },
    { id: 'col2', name: 'Trending Electronics', description: 'Holographic MR and cybernetics products.', productIds: ['prod_1'] }
  ]);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleToggleProduct = (prodId: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(prodId) ? prev.filter((id) => id !== prodId) : [...prev, prodId]
    );
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this collection?')) return;
    setCollectionsList((prev) => prev.filter((c) => c.id !== id));
    showToast('Curated collection deleted.');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const newCol: CollectionItem = {
      id: `col_${Date.now()}`,
      name,
      description,
      productIds: selectedProductIds
    };

    setCollectionsList((prev) => [newCol, ...prev]);
    showToast('New curated collection published successfully.');
    setName('');
    setDescription('');
    setSelectedProductIds([]);
  };

  const { data: collections } = useQuery({
    queryKey: ['adminCollectionsData', collectionsList],
    queryFn: () => collectionsList
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', position: 'relative' }}>
      {/* Toast */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: 'var(--text-primary)',
          color: 'var(--bg-primary)',
          padding: '12px 20px',
          borderRadius: 'var(--radius-sm)',
          fontSize: 'var(--fs-xs)',
          fontWeight: 'var(--fw-semibold)',
          boxShadow: 'var(--shadow-xl)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--status-success)', borderRadius: '50%' }} />
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
          Curated Product Collections
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Build promotional gallery grids, associate products, and customize search collections.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 'var(--sp-6)', alignItems: 'start', flexWrap: 'wrap' }}>
        
        {/* Collections Table */}
        <div style={sectionCardStyle}>
          <h3 style={sectionTitleStyle}>Active Curated Galleries</h3>
          <div style={{ marginTop: 'var(--sp-4)' }}>
            <Table
              columns={[
                {
                  header: 'Collection Title',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: 'var(--fs-xs)', color: 'var(--text-primary)' }}>
                      <FolderHeart size={14} color="var(--primary-color)" />
                      {row.name}
                    </div>
                  ),
                  key: 'name'
                },
                { header: 'Description', accessor: 'description', key: 'description' },
                {
                  header: 'Product Count',
                  accessor: (row: any) => (
                    <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                      {row.productIds.length} items linked
                    </span>
                  ),
                  key: 'items'
                },
                {
                  header: 'Actions',
                  accessor: (row: any) => (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDelete(row.id)}
                    >
                      <Trash size={12} />
                    </Button>
                  ),
                  key: 'actions'
                }
              ]}
              data={collections || []}
              emptyMessage="No curated collections registered."
            />
          </div>
        </div>

        {/* Builder Form */}
        <div style={sectionCardStyle}>
          <h3 style={sectionTitleStyle}>Create New Collection Gallery</h3>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)', marginTop: 'var(--sp-4)' }}>
            <Input
              label="Collection Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Featured Novelties"
              required
            />

            <Input
              label="Collection Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Trending items updated daily..."
            />

            {/* Associate products */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Associate Catalog Products</label>
              <div style={{
                maxHeight: '160px',
                overflowY: 'auto',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: 'var(--sp-2)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px'
              }}>
                {products.map((prod) => (
                  <label
                    key={prod.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '11px',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      padding: '6px',
                      borderRadius: 'var(--radius-xs)',
                      backgroundColor: selectedProductIds.includes(prod.id) ? 'var(--bg-secondary)' : 'transparent',
                      transition: 'background-color var(--transition-fast)'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedProductIds.includes(prod.id)}
                      onChange={() => handleToggleProduct(prod.id)}
                      style={{ accentColor: 'var(--primary-color)' }}
                    />
                    <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{prod.name}</span>
                    <span style={{ fontSize: '9px', color: 'var(--text-muted)', marginLeft: 'auto' }}>${prod.price}</span>
                  </label>
                ))}
              </div>
            </div>

            <Button type="submit">
              <Plus size={14} style={{ marginRight: '6px' }} /> Save Curated Collection
            </Button>
          </form>
        </div>

      </div>
    </div>
  );
}

const sectionCardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-6)',
  boxShadow: 'var(--shadow-sm)'
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)'
};
