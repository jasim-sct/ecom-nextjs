'use client';

import React, { useState, useEffect } from 'react';
import { useAppStore, MockProduct } from '@/store/appStore';
import { 
  Search, 
  Plus, 
  Grid, 
  List, 
  Eye, 
  Edit3, 
  SlidersHorizontal
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

export default function VendorProductsCatalog() {
  const router = useRouter();
  const products = useAppStore((state) => state.products);
  const setProducts = useAppStore((state) => state.setProducts);
  const updateProductStore = useAppStore((state) => state.updateProduct);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [quickEditProduct, setQuickEditProduct] = useState<MockProduct | null>(null);
  const [loading, setLoading] = useState(true);

  // Load products from backend API
  const loadProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/vendor/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products);
      }
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !category || p.category === category;
    const matchesStatus = !status || p.approvalStatus === status;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = Array.from(new Set(products.map((p) => p.category)));

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? filteredProducts.map((p) => p.id) : []);
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    setSelectedIds(prev => checked ? [...prev, id] : prev.filter(item => item !== id));
  };

  const handleSaveQuickEdit = async () => {
    if (!quickEditProduct) return;
    try {
      const res = await fetch(`/api/vendor/products/${quickEditProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          price: quickEditProduct.price,
          sku: quickEditProduct.sku
        })
      });
      if (res.ok) {
        const result = await res.json();
        updateProductStore(quickEditProduct.id, {
          price: quickEditProduct.price,
          sku: quickEditProduct.sku
        });
        setQuickEditProduct(null);
        alert('Product details updated successfully!');
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to update product');
      }
    } catch (error) {
      alert('Network error during quick edit');
    }
  };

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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--sp-4)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
            Products Directory
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Organize catalog listings, monitor approval status, and manage active SKUs.
          </p>
        </div>
        <Button onClick={() => router.push('/vendor/products/create')} style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
          <Plus size={16} /> Create Listing
        </Button>
      </div>

      {/* Filter Matrix */}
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
            placeholder="Search products by SKU or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '36px' }}
          />
          <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        </div>

        <div style={{ display: 'flex', gap: 'var(--sp-2)', alignItems: 'center' }}>
          <SlidersHorizontal size={14} style={{ color: 'var(--text-muted)' }} />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              fontSize: 'var(--fs-xs)',
              backgroundColor: '#FFFFFF',
              color: 'var(--text-primary)'
            }}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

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
            <option value="APPROVED">APPROVED</option>
            <option value="PENDING">PENDING</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>

        {/* View togglers */}
        <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
          <button
            onClick={() => setViewMode('table')}
            style={{
              padding: '8px 12px',
              backgroundColor: viewMode === 'table' ? 'var(--primary-muted)' : 'transparent',
              color: viewMode === 'table' ? 'var(--primary-color)' : 'var(--text-secondary)',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
            aria-label="Table View"
          >
            <List size={14} />
          </button>
          <button
            onClick={() => setViewMode('grid')}
            style={{
              padding: '8px 12px',
              backgroundColor: viewMode === 'grid' ? 'var(--primary-muted)' : 'transparent',
              color: viewMode === 'grid' ? 'var(--primary-color)' : 'var(--text-secondary)',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
            aria-label="Grid View"
          >
            <Grid size={14} />
          </button>
        </div>
      </div>

      {/* Grid or Table listing display */}
      {viewMode === 'table' ? (
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
          <Table
            columns={[
              {
                header: (
                  <input
                    type="checkbox"
                    checked={selectedIds.length === filteredProducts.length && filteredProducts.length > 0}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                ),
                accessor: (row: MockProduct) => (
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(row.id)}
                    onChange={(e) => handleSelectRow(row.id, e.target.checked)}
                  />
                ),
                key: 'select'
              },
              {
                header: 'Product Name',
                accessor: (row: MockProduct) => (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '4px',
                      backgroundColor: 'var(--bg-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '16px'
                    }}>
                      📦
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 'bold', color: 'var(--text-primary)', fontSize: 'var(--fs-xs)' }}>{row.name}</span>
                      <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>SKU: {row.sku}</span>
                    </div>
                  </div>
                ),
                key: 'name'
              },
              { header: 'Category', accessor: 'category', key: 'category' },
              { header: 'Price', accessor: (row: MockProduct) => `$${row.price.toFixed(2)}`, key: 'price' },
              {
                header: 'Approval Status',
                accessor: (row: MockProduct) => (
                  <span style={{
                    padding: '2px 8px',
                    borderRadius: '99px',
                    fontSize: '9px',
                    fontWeight: 'bold',
                    backgroundColor: row.approvalStatus === 'APPROVED' ? 'var(--status-success-light)' : row.approvalStatus === 'PENDING' ? 'var(--status-warning-light)' : 'var(--status-error-light)',
                    color: row.approvalStatus === 'APPROVED' ? 'var(--status-success)' : row.approvalStatus === 'PENDING' ? 'var(--status-warning)' : 'var(--status-error)'
                  }}>
                    {row.approvalStatus}
                  </span>
                ),
                key: 'status'
              },
              {
                header: 'Actions',
                accessor: (row: MockProduct) => (
                  <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
                    <Button size="sm" variant="ghost" onClick={() => router.push(`/vendor/products/${row.id}`)} title="View Preview">
                      <Eye size={12} />
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => router.push(`/vendor/products/${row.id}/edit`)} title="Edit Listing">
                      <Edit3 size={12} />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setQuickEditProduct(row)} title="Quick Edit">
                      Quick Edit
                    </Button>
                  </div>
                ),
                key: 'actions'
              }
            ]}
            data={filteredProducts}
            emptyMessage="No products catalog matches current filters."
          />
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: 'var(--sp-6)'
        }}>
          {filteredProducts.map((p) => (
            <div key={p.id} style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--sp-4)',
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--sp-3)',
              position: 'relative'
            }}>
              <div style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                padding: '2px 8px',
                borderRadius: '99px',
                fontSize: '9px',
                fontWeight: 'bold',
                backgroundColor: p.approvalStatus === 'APPROVED' ? 'var(--status-success-light)' : 'var(--status-warning-light)',
                color: p.approvalStatus === 'APPROVED' ? 'var(--status-success)' : 'var(--status-warning)'
              }}>
                {p.approvalStatus}
              </div>

              <div style={{
                height: '120px',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '48px'
              }}>
                📦
              </div>

              <div>
                <h5 style={{ margin: 0, fontSize: 'var(--fs-sm)', fontWeight: 'bold', color: 'var(--text-primary)' }}>{p.name}</h5>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>SKU: {p.sku}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 'var(--fs-sm)', fontWeight: 'bold', color: 'var(--text-primary)' }}>${p.price.toFixed(2)}</span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <Button size="sm" variant="ghost" onClick={() => router.push(`/vendor/products/${p.id}`)}><Eye size={12} /></Button>
                  <Button size="sm" variant="secondary" onClick={() => router.push(`/vendor/products/${p.id}/edit`)}><Edit3 size={12} /></Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QUICK EDIT MODAL DRAWERS */}
      {quickEditProduct && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(18, 18, 23, 0.4)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 200
        }} onClick={() => setQuickEditProduct(null)}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-xl)',
            width: '100%',
            maxWidth: '400px',
            padding: 'var(--sp-6)'
          }} onClick={(e) => e.stopPropagation()}>
            <h4 style={{ margin: '0 0 var(--sp-4) 0', fontSize: 'var(--fs-sm)', fontWeight: 'bold' }}>Quick Price/SKU Edit</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
              <Input
                label="Product Name"
                value={quickEditProduct.name}
                readOnly
              />
              <Input
                label="Pricing Value ($)"
                type="number"
                value={quickEditProduct.price}
                onChange={(e) => setQuickEditProduct({ ...quickEditProduct, price: Number(e.target.value) })}
              />
              <Input
                label="SKU Code"
                value={quickEditProduct.sku}
                onChange={(e) => setQuickEditProduct({ ...quickEditProduct, sku: e.target.value })}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-2)', marginTop: 'var(--sp-2)' }}>
                <Button variant="secondary" onClick={() => setQuickEditProduct(null)}>Cancel</Button>
                <Button onClick={handleSaveQuickEdit}>Save Price</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
