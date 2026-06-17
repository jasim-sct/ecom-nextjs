'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Grid, List, Search, Heart, SlidersHorizontal, ChevronRight, Eye, ShoppingCart, Sliders } from 'lucide-react';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Modal from '@/components/ui/Modal/Modal';
import { useAppStore, MockProduct } from '@/store/appStore';

function ProductsContent() {
  const searchParams = useSearchParams();
  const products = useAppStore((state) => state.products);
  const setProducts = useAppStore((state) => state.setProducts);
  const addToCart = useAppStore((state) => state.addToCart);
  const wishlist = useAppStore((state) => state.wishlist);
  const addToWishlist = useAppStore((state) => state.addToWishlist);
  const removeFromWishlist = useAppStore((state) => state.removeFromWishlist);
  const isWishlisted = (id: string) => wishlist.some((p) => p.id === id);

  // Fetch real catalog products from MongoDB
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await fetch('/api/catalog/products');
        if (res.ok) {
          const data = await res.json();
          const mapped = data.products.map((item: any) => {
            const p = item.product;
            const variants = item.variants;
            const mainVariant = variants[0] || {};
            return {
              id: p._id,
              name: p.name,
              slug: p.slug,
              description: p.description,
              brand: p.brandId?.name || 'Unknown',
              category: p.categoryId?.name || 'Unknown',
              price: mainVariant.price || 0,
              compareAtPrice: mainVariant.compareAtPrice,
              sku: mainVariant.sku || '',
              rating: 4.5,
              image: p.categoryId?.name?.toLowerCase() || 'electronics',
              approvalStatus: p.approvalStatus,
              variants: variants,
            };
          });
          setProducts(mapped);
        }
      } catch (e) {
        console.error('Failed to load catalog products from backend:', e);
      }
    };
    loadProducts();
  }, [setProducts]);

  // States
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || 'All');
  const [priceRange, setPriceRange] = useState<number>(1500);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [quickViewProduct, setQuickViewProduct] = useState<MockProduct | null>(null);

  // Listen to searchParams updates
  useEffect(() => {
    const q = searchParams.get('search');
    const c = searchParams.get('category');
    const b = searchParams.get('brand');
    if (q !== null) setSearchQuery(q);
    if (c !== null) setSelectedCategory(c);
    if (b !== null) setSelectedBrand(b);
  }, [searchParams]);

  // Categories & Brands list
  const categories = ['All', ...new Set(products.map((p) => p.category))];
  const brands = ['All', ...new Set(products.map((p) => p.brand))];

  // Filters & Sorting logic
  let filtered = products.filter((p) => {
    if (p.approvalStatus !== 'APPROVED') return false;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesBrand = selectedBrand === 'All' || p.brand === selectedBrand;
    const matchesPrice = p.price <= priceRange;
    return matchesSearch && matchesCategory && matchesBrand && matchesPrice;
  });

  if (sortBy === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  // Pagination bounds
  const itemsPerPage = 6;
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedItems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div style={containerStyle}>
      <Header />

      <main style={mainContent}>
        {/* Breadcrumb path */}
        <div style={breadcrumbs}>
          <span>Home</span> <ChevronRight size={12} /> <span style={{ color: 'var(--text-primary)' }}>Products Catalog</span>
        </div>

        {/* Title Bar */}
        <div style={titleBar}>
          <div>
            <h1 style={pageTitle}>All Engineering Gears</h1>
            <p style={pageSubtitle}>Displaying {filtered.length} products verified in local stock.</p>
          </div>

          <div style={controlsRow}>
            {/* View Mode Toggle */}
            <div style={toggleGroup}>
              <button 
                onClick={() => setViewMode('grid')} 
                style={viewMode === 'grid' ? activeToggleBtn : toggleBtn}
                aria-label="Grid view"
              >
                <Grid size={16} />
              </button>
              <button 
                onClick={() => setViewMode('list')} 
                style={viewMode === 'list' ? activeToggleBtn : toggleBtn}
                aria-label="List view"
              >
                <List size={16} />
              </button>
            </div>

            {/* Sort Dropdown */}
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              style={selectStyle}
            >
              <option value="featured">Sort by: Featured</option>
              <option value="price-low">Sort by: Price: Low to High</option>
              <option value="price-high">Sort by: Price: High to Low</option>
              <option value="rating">Sort by: Top Rated</option>
            </select>
          </div>
        </div>

        <div style={layoutGrid}>
          {/* LEFT SIDEBAR FILTERS */}
          <aside style={sidebarStyle}>
            <div style={sidebarHeader}>
              <SlidersHorizontal size={16} />
              <span>Catalog Filters</span>
            </div>

            {/* Search Input filter */}
            <div style={filterSection}>
              <span style={filterLabel}>Search Keywords</span>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={searchIconInside} />
                <input
                  type="text"
                  placeholder="Filter name..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  style={searchInputStyle}
                />
              </div>
            </div>

            {/* Category Filter */}
            <div style={filterSection}>
              <span style={filterLabel}>Product Category</span>
              <div style={radioList}>
                {categories.map((cat) => (
                  <label key={cat} style={radioLabel}>
                    <input
                      type="radio"
                      name="categoryFilter"
                      checked={selectedCategory === cat}
                      onChange={() => { setSelectedCategory(cat); setCurrentPage(1); }}
                    />
                    <span>{cat}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Brand Filter */}
            <div style={filterSection}>
              <span style={filterLabel}>Brand Origin</span>
              <div style={radioList}>
                {brands.map((b) => (
                  <label key={b} style={radioLabel}>
                    <input
                      type="radio"
                      name="brandFilter"
                      checked={selectedBrand === b}
                      onChange={() => { setSelectedBrand(b); setCurrentPage(1); }}
                    />
                    <span>{b}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Slider */}
            <div style={filterSection}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: 'var(--sp-1)' }}>
                <span style={filterLabel}>Maximum Price</span>
                <strong style={{ color: 'var(--text-primary)' }}>${priceRange}</strong>
              </div>
              <input
                type="range"
                min="50"
                max="1500"
                step="50"
                value={priceRange}
                onChange={(e) => { setPriceRange(Number(e.target.value)); setCurrentPage(1); }}
                style={{ width: '100%', cursor: 'pointer' }}
              />
            </div>
          </aside>

          {/* CATALOG DISPLAY */}
          <div style={catalogContainer}>
            {paginatedItems.length === 0 ? (
              <div style={emptyState}>
                <Sliders size={40} style={{ opacity: 0.3, marginBottom: 'var(--sp-2)' }} />
                <h3>No match found for filters</h3>
                <p>Try resetting categories or maximum price limits.</p>
                <Button size="sm" onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSelectedBrand('All');
                  setPriceRange(1500);
                }}>Reset Filters</Button>
              </div>
            ) : (
              <div style={viewMode === 'grid' ? gridLayout : listLayout}>
                {paginatedItems.map((product) => (
                  <div key={product.id} style={productCard}>
                    <div style={imageWrapper}>
                      <div style={imagePlaceholder}>
                        <ShoppingCart size={40} style={{ color: 'var(--primary-color)' }} />
                      </div>
                      <div style={actionOverlays}>
                        <button 
                          onClick={() => setQuickViewProduct(product)} 
                          style={overlayActionBtn} 
                          title="Quick Preview"
                        >
                          <Eye size={14} />
                        </button>
                        <button 
                          onClick={() => isWishlisted(product.id) ? removeFromWishlist(product.id) : addToWishlist(product)} 
                          style={{
                            ...overlayActionBtn,
                            color: isWishlisted(product.id) ? 'var(--primary-color)' : 'var(--text-secondary)'
                          }} 
                          title={isWishlisted(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                        >
                          <Heart size={14} fill={isWishlisted(product.id) ? 'var(--primary-color)' : 'none'} />
                        </button>
                      </div>
                    </div>

                    <div style={cardBody}>
                      <span style={prodBrand}>{product.brand}</span>
                      <h3 style={prodTitle}>{product.name}</h3>
                      <p style={prodDesc}>{product.description}</p>
                      
                      <div style={prodFooter}>
                        <div>
                          <span style={prodPrice}>${product.price}</span>
                          {product.compareAtPrice && <span style={prodCompare}>${product.compareAtPrice}</span>}
                        </div>
                        <Button size="sm" onClick={() => addToCart(product.variants?.[0]?._id || product.id, product)}>Add to Cart</Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* PAGINATION CONTROLS */}
            {totalPages > 1 && (
              <div style={paginationRow}>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    style={currentPage === i + 1 ? activePageBtn : pageBtn}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* QUICK PREVIEW DIALOG */}
      <Modal isOpen={!!quickViewProduct} onClose={() => setQuickViewProduct(null)} title={quickViewProduct?.name || 'Quick Preview'}>
        {quickViewProduct && (
          <div style={quickViewContent}>
            <div style={quickViewImage}>
              <ShoppingCart size={64} style={{ color: 'var(--primary-color)' }} />
            </div>
            <div>
              <span style={prodBrand}>{quickViewProduct.brand}</span>
              <h2 style={{ fontSize: 'var(--fs-lg)', fontWeight: 'bold', margin: '2px 0 var(--sp-2) 0' }}>{quickViewProduct.name}</h2>
              <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: 'var(--sp-4)' }}>
                {quickViewProduct.description}
              </p>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 'var(--fs-lg)', fontWeight: 'bold' }}>${quickViewProduct.price}</span>
                <Button onClick={() => {
                  addToCart(quickViewProduct.id, quickViewProduct);
                  setQuickViewProduct(null);
                }}>
                  Add to Cart
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Footer />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div style={containerStyle}>
        <Header />
        <main style={mainContent}>
          <div style={{ textAlign: 'center', padding: 'var(--sp-12) 0' }}>
            <h3>Loading Products Catalog...</h3>
          </div>
        </main>
        <Footer />
      </div>
    }>
      <ProductsContent />
    </Suspense>
  );
}

// Inline Styles
const containerStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
};

const mainContent: React.CSSProperties = {
  flexGrow: 1,
  maxWidth: '1200px',
  margin: '0 auto',
  padding: 'var(--sp-6) var(--sp-6) var(--sp-12) var(--sp-6)',
  width: '100%',
};

const breadcrumbs: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-2)',
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-muted)',
  marginBottom: 'var(--sp-6)',
};

const titleBar: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-end',
  marginBottom: 'var(--sp-8)',
  borderBottom: '1px solid var(--border-color)',
  paddingBottom: 'var(--sp-4)',
};

const pageTitle: React.CSSProperties = {
  fontSize: 'var(--fs-xl)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
};

const pageSubtitle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
};

const controlsRow: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--sp-4)',
  alignItems: 'center',
};

const toggleGroup: React.CSSProperties = {
  display: 'flex',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-xs)',
  overflow: 'hidden',
};

const toggleBtn: React.CSSProperties = {
  background: 'none',
  border: 'none',
  padding: '6px 10px',
  cursor: 'pointer',
  color: 'var(--text-muted)',
  display: 'flex',
  alignItems: 'center',
};

const activeToggleBtn: React.CSSProperties = {
  ...toggleBtn,
  backgroundColor: 'var(--bg-secondary)',
  color: 'var(--primary-color)',
};

const selectStyle: React.CSSProperties = {
  padding: 'var(--sp-2) var(--sp-3)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-sm)',
  fontSize: 'var(--fs-xs)',
  backgroundColor: '#ffffff',
  outline: 'none',
  cursor: 'pointer',
};

const layoutGrid: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--sp-8)',
};

const sidebarStyle: React.CSSProperties = {
  width: '240px',
  flexShrink: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-6)',
};

const sidebarHeader: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-2)',
  fontSize: 'var(--fs-sm)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
  borderBottom: '1px solid var(--border-color)',
  paddingBottom: 'var(--sp-2)',
};

const filterSection: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-2)',
};

const filterLabel: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  fontWeight: 'bold',
  color: 'var(--text-secondary)',
};

const searchIconInside: React.CSSProperties = {
  position: 'absolute',
  left: '10px',
  top: '50%',
  transform: 'translateY(-50%)',
  color: 'var(--text-muted)',
};

const searchInputStyle: React.CSSProperties = {
  width: '100%',
  padding: 'var(--sp-2) var(--sp-3) var(--sp-2) 32px',
  fontSize: 'var(--fs-xs)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-sm)',
  outline: 'none',
};

const radioList: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-2)',
};

const radioLabel: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-2)',
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
};

const catalogContainer: React.CSSProperties = {
  flexGrow: 1,
};

const gridLayout: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 'var(--sp-6)',
};

const listLayout: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-4)',
};

const productCard: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  overflow: 'hidden',
  boxShadow: 'var(--shadow-sm)',
  display: 'flex',
  flexDirection: 'column',
  position: 'relative',
};

const imageWrapper: React.CSSProperties = {
  position: 'relative',
};

const imagePlaceholder: React.CSSProperties = {
  height: '200px',
  backgroundColor: 'var(--bg-secondary)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderBottom: '1px solid var(--border-color)',
};

const actionOverlays: React.CSSProperties = {
  position: 'absolute',
  top: '12px',
  right: '12px',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-2)',
};

const overlayActionBtn: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid var(--border-color)',
  borderRadius: '50%',
  width: '32px',
  height: '32px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  boxShadow: 'var(--shadow-sm)',
  color: 'var(--text-secondary)',
};

const cardBody: React.CSSProperties = {
  padding: 'var(--sp-4)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-1)',
};

const prodBrand: React.CSSProperties = {
  fontSize: '9px',
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  fontWeight: 'bold',
};

const prodTitle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
};

const prodDesc: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)',
  lineHeight: '1.4',
  height: '34px',
  overflow: 'hidden',
  marginBottom: 'var(--sp-2)',
};

const prodFooter: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginTop: 'var(--sp-2)',
};

const prodPrice: React.CSSProperties = {
  fontSize: 'var(--fs-md)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
};

const prodCompare: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-muted)',
  textDecoration: 'line-through',
  marginLeft: 'var(--sp-2)',
};

const emptyState: React.CSSProperties = {
  textAlign: 'center',
  padding: 'var(--sp-12) 0',
  border: '1px dashed var(--border-color)',
  borderRadius: '16px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 'var(--sp-2)',
};

const paginationRow: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  gap: 'var(--sp-2)',
  marginTop: 'var(--sp-8)',
};

const pageBtn: React.CSSProperties = {
  border: '1px solid var(--border-color)',
  backgroundColor: '#ffffff',
  color: 'var(--text-secondary)',
  width: '32px',
  height: '32px',
  borderRadius: 'var(--radius-xs)',
  cursor: 'pointer',
  fontSize: 'var(--fs-xs)',
};

const activePageBtn: React.CSSProperties = {
  ...pageBtn,
  backgroundColor: 'var(--primary-color)',
  color: '#ffffff',
  borderColor: 'var(--primary-color)',
};

const quickViewContent: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 'var(--sp-6)',
};

const quickViewImage: React.CSSProperties = {
  height: '240px',
  backgroundColor: 'var(--bg-secondary)',
  borderRadius: '8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: '1px solid var(--border-color)',
};
