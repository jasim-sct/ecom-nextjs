'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  ShieldAlert, 
  Settings as SettingsIcon, 
  LogOut, 
  Users, 
  Activity, 
  Database,
  Search,
  ShoppingCart,
  ShoppingBag,
  Ticket,
  Plus,
  Package,
  History,
  TrendingUp,
  FileText,
  CheckCircle2,
  Lock,
  ChevronRight,
  Sparkles,
  Percent,
  Sliders,
  DollarSign
} from 'lucide-react';
import { useAppStore, MockProduct, MockOrder, MockCoupon, MockCMSPage, MockSecurityEvent, MockAuditLog } from '@/store/appStore';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Switch from '@/components/ui/Switch/Switch';
import Table from '@/components/ui/Table/Table';
import Modal from '@/components/ui/Modal/Modal';
import CommandPalette from '@/components/ui/CommandPalette/CommandPalette';

type PortalView = 'buyer' | 'vendor' | 'admin';

export default function DashboardPage() {
  const router = useRouter();

  // Zustand Store selectors
  const user = useAppStore((state) => state.user);
  const setUser = useAppStore((state) => state.setUser);
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const setPaletteOpen = useAppStore((state) => state.setCommandPaletteOpen);

  const activePortal = useAppStore((state) => state.activePortal);
  const setActivePortal = useAppStore((state) => state.setActivePortal);

  const products = useAppStore((state) => state.products);
  const addProduct = useAppStore((state) => state.addProduct);
  const updateProduct = useAppStore((state) => state.updateProduct);

  const cart = useAppStore((state) => state.cart);
  const addToCart = useAppStore((state) => state.addToCart);
  const removeFromCart = useAppStore((state) => state.removeFromCart);
  const updateCartQty = useAppStore((state) => state.updateCartQty);
  const clearCart = useAppStore((state) => state.clearCart);

  const orders = useAppStore((state) => state.orders);
  const addOrder = useAppStore((state) => state.addOrder);
  const updateOrderStatus = useAppStore((state) => state.updateOrderStatus);

  const auditLogs = useAppStore((state) => state.auditLogs);
  const addAuditLog = useAppStore((state) => state.addAuditLog);
  const securityEvents = useAppStore((state) => state.securityEvents);
  const addSecurityEvent = useAppStore((state) => state.addSecurityEvent);

  const coupons = useAppStore((state) => state.coupons);
  const addCoupon = useAppStore((state) => state.addCoupon);

  const cmsPages = useAppStore((state) => state.cmsPages);
  const addCMSPage = useAppStore((state) => state.addCMSPage);

  // Tab State
  const [activeTab, setActiveTab] = useState<string>('catalog');

  // Cart & Coupon Inputs
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<MockCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  // Search & Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [priceRange, setPriceRange] = useState<number>(1500);

  // Modals state
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrderConfirmed, setIsOrderConfirmed] = useState(false);
  const [lastOrderDetails, setLastOrderDetails] = useState<MockOrder | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<MockProduct | null>(null);

  // Forms state
  const [checkoutForm, setCheckoutForm] = useState({
    fullName: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    phone: '',
    cardNumber: '4111 2222 3333 4444',
    expiry: '12/28',
    cvv: '123',
  });

  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    brand: '',
    category: '',
    price: '',
    sku: '',
  });

  const [couponForm, setCouponForm] = useState({
    code: '',
    discountType: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED',
    value: '',
    minOrderAmount: '',
    expiresAt: '',
    usageLimit: '100',
  });

  const [cmsForm, setCmsForm] = useState({
    title: '',
    slug: '',
    content: '',
  });

  // Security Verification controls
  const [mfaCode, setMfaCode] = useState('');
  const [mfaSuccess, setMfaSuccess] = useState(false);

  // Redirect if not logged in
  if (!user) {
    return (
      <div style={loadingContainerStyle}>
        <div style={spinnerStyle} />
        <span style={{ marginTop: 'var(--sp-3)', fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Authenticating dashboard session...
        </span>
        <Button onClick={() => router.push('/login')} style={{ marginTop: 'var(--sp-4)' }}>Go to Sign In</Button>
      </div>
    );
  }

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  let discount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === 'PERCENTAGE') {
      discount = (subtotal * appliedCoupon.value) / 100;
    } else {
      discount = appliedCoupon.value;
    }
  }
  const total = Math.max(0, subtotal - discount);

  // Handler functions
  const handleLogout = () => {
    setUser(null);
    router.push('/login');
  };

  const handleApplyCoupon = () => {
    setCouponError(null);
    setAppliedCoupon(null);
    if (!couponCode) return;

    const coupon = coupons.find((c) => c.code === couponCode.toUpperCase());
    if (!coupon) {
      setCouponError('Invalid coupon code');
      return;
    }

    if (subtotal < coupon.minOrderAmount) {
      setCouponError(`Min order amount of $${coupon.minOrderAmount} required.`);
      return;
    }

    setAppliedCoupon(coupon);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const orderNumber = `ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: MockOrder = {
      id: `ord_${Date.now()}`,
      orderNumber,
      items: cart.map((i) => ({ name: i.product.name, qty: i.quantity, price: i.product.price, sku: i.product.sku })),
      subtotal,
      discount,
      total,
      status: 'PAID',
      placedAt: new Date().toLocaleDateString(),
      shippingAddress: checkoutForm,
    };

    addOrder(newOrder);

    // Add audit log
    addAuditLog({
      id: `l_${Date.now()}`,
      action: 'order.checkout',
      module: 'Orders',
      userEmail: user.email,
      ipAddress: '192.168.1.1',
      timestamp: new Date().toISOString(),
    });

    setLastOrderDetails(newOrder);
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setIsOrderConfirmed(true);
    clearCart();
    setAppliedCoupon(null);
    setCouponCode('');
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();

    const newProduct: MockProduct = {
      id: `prod_${Date.now()}`,
      name: productForm.name,
      slug: productForm.name.toLowerCase().replace(/\s+/g, '-'),
      description: productForm.description,
      brand: productForm.brand,
      category: productForm.category,
      price: Number(productForm.price),
      sku: productForm.sku,
      rating: 5.0,
      image: 'electronics',
      approvalStatus: user.role === 'Seller' ? 'PENDING' : 'APPROVED',
    };

    addProduct(newProduct);

    // Add audit log
    addAuditLog({
      id: `l_${Date.now()}`,
      action: 'product.create',
      module: 'Catalog',
      userEmail: user.email,
      ipAddress: '192.168.1.1',
      timestamp: new Date().toISOString(),
    });

    alert(`Product submitted successfully! Status: ${newProduct.approvalStatus}`);
    setProductForm({ name: '', description: '', brand: '', category: '', price: '', sku: '' });
    setActiveTab('products');
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const newCoupon: MockCoupon = {
      code: couponForm.code.toUpperCase(),
      discountType: couponForm.discountType,
      value: Number(couponForm.value),
      minOrderAmount: Number(couponForm.minOrderAmount) || 0,
      expiresAt: couponForm.expiresAt || '2026-12-31',
      usageLimit: Number(couponForm.usageLimit) || 100,
      usedCount: 0,
    };
    addCoupon(newCoupon);
    alert('Coupon created successfully!');
    setCouponForm({ code: '', discountType: 'PERCENTAGE', value: '', minOrderAmount: '', expiresAt: '', usageLimit: '100' });
    setActiveTab('metrics');
  };

  const handleCreateCMSPage = (e: React.FormEvent) => {
    e.preventDefault();
    const newPage: MockCMSPage = {
      title: cmsForm.title,
      slug: cmsForm.slug.toLowerCase().replace(/\s+/g, '-'),
      content: cmsForm.content,
      published: true,
    };
    addCMSPage(newPage);
    alert('CMS page published successfully!');
    setCmsForm({ title: '', slug: '', content: '' });
    setActiveTab('metrics');
  };

  // Filter products list
  const filteredProducts = products.filter((p) => {
    if (activePortal === 'buyer' && p.approvalStatus !== 'APPROVED') return false;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesBrand = selectedBrand === 'All' || p.brand === selectedBrand;
    const matchesPrice = p.price <= priceRange;
    return matchesSearch && matchesCategory && matchesBrand && matchesPrice;
  });

  const uniqueCategories = ['All', ...new Set(products.map((p) => p.category))];
  const uniqueBrands = ['All', ...new Set(products.map((p) => p.brand))];

  return (
    <div style={layoutContainerStyle}>
      <CommandPalette onTabChange={(tab) => {
        if (tab === 'security') {
          setActivePortal('admin');
          setActiveTab('compliance');
        } else if (tab === 'settings') {
          setActivePortal('buyer');
          setActiveTab('profile');
        } else {
          setActivePortal('buyer');
          setActiveTab('catalog');
        }
      }} />

      {/* SIDEBAR */}
      <aside style={sidebarStyle}>
        <div style={logoWrapperStyle}>
          <div style={logoBoxStyle}>⌘</div>
          <span style={logoTextStyle}>HyperCommerce</span>
        </div>

        {/* User profile details */}
        <div style={userCardStyle}>
          <div style={userInfoStyle}>
            <span style={userNameStyle}>{user.profile.firstName} {user.profile.lastName}</span>
            <span style={userRoleStyle}>{user.role}</span>
          </div>
        </div>

        {/* Portal/Workspace Select Toggle */}
        <div style={portalSwitcherWrapper}>
          <span style={switcherTitleStyle}>Workspace Console</span>
          <select
            value={activePortal}
            onChange={(e) => {
              const view = e.target.value as PortalView;
              setActivePortal(view);
              if (view === 'buyer') setActiveTab('catalog');
              if (view === 'vendor') setActiveTab('metrics');
              if (view === 'admin') setActiveTab('metrics');
            }}
            style={portalSelectStyle}
          >
            <option value="buyer">🛒 Buyer Workspace</option>
            {['Super Admin', 'Admin', 'Seller'].includes(user.role) && (
              <option value="vendor">🏬 Seller Workspace</option>
            )}
            {['Super Admin', 'Admin'].includes(user.role) && (
              <option value="admin">🔒 Admin Control Panel</option>
            )}
          </select>
        </div>

        {/* Dynamic Nav Links */}
        <nav style={navStyle}>
          {activePortal === 'buyer' && (
            <>
              <button onClick={() => setActiveTab('catalog')} style={activeTab === 'catalog' ? activeNavLinkStyle : navLinkStyle}>
                <ShoppingBag size={16} />
                <span>Product Catalog</span>
              </button>
              <button onClick={() => setActiveTab('orders')} style={activeTab === 'orders' ? activeNavLinkStyle : navLinkStyle}>
                <History size={16} />
                <span>Orders History</span>
              </button>
              <button onClick={() => setActiveTab('profile')} style={activeTab === 'profile' ? activeNavLinkStyle : navLinkStyle}>
                <SettingsIcon size={16} />
                <span>Profile Settings</span>
              </button>
            </>
          )}

          {activePortal === 'vendor' && (
            <>
              <button onClick={() => setActiveTab('metrics')} style={activeTab === 'metrics' ? activeNavLinkStyle : navLinkStyle}>
                <TrendingUp size={16} />
                <span>Revenue Metrics</span>
              </button>
              <button onClick={() => setActiveTab('products')} style={activeTab === 'products' ? activeNavLinkStyle : navLinkStyle}>
                <Package size={16} />
                <span>Manage Catalog</span>
              </button>
              <button onClick={() => setActiveTab('create-product')} style={activeTab === 'create-product' ? activeNavLinkStyle : navLinkStyle}>
                <Plus size={16} />
                <span>Add Product</span>
              </button>
            </>
          )}

          {activePortal === 'admin' && (
            <>
              <button onClick={() => setActiveTab('metrics')} style={activeTab === 'metrics' ? activeNavLinkStyle : navLinkStyle}>
                <LayoutDashboard size={16} />
                <span>Control Board</span>
              </button>
              <button onClick={() => setActiveTab('compliance')} style={activeTab === 'compliance' ? activeNavLinkStyle : navLinkStyle}>
                <ShieldAlert size={16} />
                <span>Security Auditing</span>
              </button>
              <button onClick={() => setActiveTab('coupons')} style={activeTab === 'coupons' ? activeNavLinkStyle : navLinkStyle}>
                <Ticket size={16} />
                <span>Coupon Config</span>
              </button>
              <button onClick={() => setActiveTab('cms')} style={activeTab === 'cms' ? activeNavLinkStyle : navLinkStyle}>
                <FileText size={16} />
                <span>CMS Page Editor</span>
              </button>
            </>
          )}
        </nav>

        {/* Sign Out Button */}
        <div style={{ marginTop: 'auto', padding: 'var(--sp-4)' }}>
          <button onClick={handleLogout} style={logoutButtonStyle}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* WORKSPACE CONTENT BODY */}
      <main style={mainContentStyle}>
        
        {/* HEADER BAR */}
        <header style={headerBarStyle}>
          <div>
            <h1 style={headerTitleStyle}>
              {activePortal === 'buyer' && 'Storefront Explorer'}
              {activePortal === 'vendor' && 'Vendor Hub'}
              {activePortal === 'admin' && 'Enterprise Security Console'}
            </h1>
            <p style={headerSubtitleStyle}>
              Secure workspace session. Press <kbd style={kbdStyle}>⌘K</kbd> to action commands.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 'var(--sp-4)', alignItems: 'center' }}>
            {activePortal === 'buyer' && (
              <button onClick={() => setIsCartOpen(true)} style={cartButtonStyle}>
                <ShoppingCart size={18} />
                <span>Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})</span>
              </button>
            )}
            <Button variant="secondary" size="sm" onClick={() => setPaletteOpen(true)}>
              <span>Actions Palette</span>
              <span style={shortcutBadgeStyle}>⌘K</span>
            </Button>
          </div>
        </header>

        {/* DYNAMIC VIEW CONTAINER */}
        <div style={workspaceStyle}>
          
          {/* ================================================================= */}
          {/* BUYER PORTAL WORKSPACE */}
          {activePortal === 'buyer' && (
            <div>
              {/* Product Catalog */}
              {activeTab === 'catalog' && (
                <div style={{ display: 'flex', gap: 'var(--sp-6)' }}>
                  
                  {/* Faceted Filters Sidebar */}
                  <div style={filtersSidebarStyle}>
                    <h4 style={filterGroupTitle}>Refine Listings</h4>
                    
                    {/* Category Selector */}
                    <div style={filterSection}>
                      <span style={filterLabelStyle}>Category</span>
                      <select 
                        value={selectedCategory} 
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        style={filterSelectStyle}
                      >
                        {uniqueCategories.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    {/* Brand Selector */}
                    <div style={filterSection}>
                      <span style={filterLabelStyle}>Brand</span>
                      <select 
                        value={selectedBrand} 
                        onChange={(e) => setSelectedBrand(e.target.value)}
                        style={filterSelectStyle}
                      >
                        {uniqueBrands.map((b) => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>

                    {/* Price Slider */}
                    <div style={filterSection}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', marginBottom: 'var(--sp-1)' }}>
                        <span style={filterLabelStyle}>Max Price</span>
                        <span style={{ fontWeight: 'var(--fw-semibold)' }}>${priceRange}</span>
                      </div>
                      <input 
                        type="range" 
                        min="50" 
                        max="1500" 
                        step="50"
                        value={priceRange} 
                        onChange={(e) => setPriceRange(Number(e.target.value))}
                        style={{ width: '100%', cursor: 'pointer' }}
                      />
                    </div>
                  </div>

                  {/* Products Grid list */}
                  <div style={{ flexGrow: 1 }}>
                    <div style={{ display: 'flex', gap: 'var(--sp-3)', marginBottom: 'var(--sp-6)' }}>
                      <div style={{ position: 'relative', flexGrow: 1 }}>
                        <Search size={16} style={searchIconInsideInput} />
                        <input
                          type="text"
                          placeholder="Search tech gears and apparel products..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          style={searchInputWithIconStyle}
                        />
                      </div>
                    </div>

                    <div style={catalogGridStyle}>
                      {filteredProducts.map((p) => (
                        <div key={p.id} style={productCardStyle}>
                          <div style={productImagePlaceholder} onClick={() => setSelectedProduct(p)}>
                            <ShoppingBag size={40} style={{ color: 'var(--primary-color)' }} />
                          </div>
                          <div style={productCardBody}>
                            <span style={productBrandStyle}>{p.brand}</span>
                            <h4 style={productTitleStyle} onClick={() => setSelectedProduct(p)}>{p.name}</h4>
                            <p style={productDescStyle}>{p.description}</p>
                            
                            <div style={productPriceRow}>
                              <div>
                                <span style={priceStyle}>${p.price}</span>
                                {p.compareAtPrice && (
                                  <span style={comparePriceStyle}>${p.compareAtPrice}</span>
                                )}
                              </div>
                              <Button size="sm" onClick={() => addToCart(p.id, p)}>
                                Buy
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* Order History */}
              {activeTab === 'orders' && (
                <div>
                  <h3 style={sectionTitleStyle}>Orders File Archive</h3>
                  <p style={sectionDescStyle}>List of verified ledger purchases and settlement states.</p>
                  
                  {orders.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 'var(--sp-8)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-primary)' }}>
                      <History size={40} style={{ marginBottom: 'var(--sp-3)', opacity: 0.4 }} />
                      <p style={{ color: 'var(--text-muted)' }}>No completed orders recorded on this account.</p>
                    </div>
                  ) : (
                    <Table
                      columns={[
                        { header: 'Order Number', accessor: 'orderNumber', key: 'num' },
                        { 
                          header: 'Fulfillment State', 
                          accessor: (row: MockOrder) => (
                            <span style={{ 
                              color: row.status === 'PAID' ? 'var(--status-success)' : 'var(--status-warning)',
                              fontWeight: 'var(--fw-semibold)'
                            }}>
                              {row.status}
                            </span>
                          ), 
                          key: 'status' 
                        },
                        { header: 'Subtotal', accessor: (row: MockOrder) => `$${row.subtotal}`, key: 'sub' },
                        { header: 'Discount Applied', accessor: (row: MockOrder) => `$${row.discount}`, key: 'disc' },
                        { header: 'Charged Total', accessor: (row: MockOrder) => `$${row.total}`, key: 'total' },
                        { header: 'Settlement Date', accessor: 'placedAt', key: 'date' },
                      ]}
                      data={orders}
                    />
                  )}
                </div>
              )}

              {/* Profile settings */}
              {activeTab === 'profile' && (
                <div style={settingsCardStyle}>
                  <h3 style={settingsCardTitle}>Simulated Security Center</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
                    
                    {/* MFA Toggler simulation */}
                    <div style={{ padding: 'var(--sp-4)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-secondary)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <h5 style={{ fontWeight: 'var(--fw-semibold)', color: 'var(--text-primary)' }}>Multi-Factor Authentication (OTP)</h5>
                          <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)', marginTop: '2px' }}>
                            Secure your merchant operations with OTP challenges.
                          </p>
                        </div>
                        <Switch
                          checked={mfaSuccess}
                          onChange={(checked) => {
                            if (checked) {
                              // Open challenges validation mock
                              const codePrompt = prompt('Enter a 6-digit OTP code to verify (use 123456):');
                              if (codePrompt === '123456') {
                                setMfaSuccess(true);
                                alert('MFA paired successfully!');
                              } else {
                                alert('Incorrect code verification failed.');
                              }
                            } else {
                              setMfaSuccess(false);
                            }
                          }}
                          label=""
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--sp-3)' }}>
                      <Input label="Verified First Name" value={user.profile.firstName} readOnly />
                      <Input label="Verified Last Name" value={user.profile.lastName} readOnly />
                    </div>
                    <Input label="Account Registration Email" value={user.email} readOnly />
                    
                    <div>
                      <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-medium)', marginBottom: 'var(--sp-2)' }}>
                        Theme Customization
                      </h4>
                      <Switch 
                        checked={theme === 'dark'} 
                        onChange={(checked) => setTheme(checked ? 'dark' : 'light')} 
                        label="Enable Dark Theme Mode" 
                      />
                    </div>

                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* VENDOR PORTAL WORKSPACE */}
          {activePortal === 'vendor' && (
            <div>
              {/* Sales KPIs */}
              {activeTab === 'metrics' && (
                <div style={gridStyle}>
                  
                  <div style={cardStyle}>
                    <div style={cardHeaderStyle}>
                      <DollarSign size={18} style={{ color: 'var(--primary-color)' }} />
                      <span style={cardTitleStyle}>Sales Volume</span>
                    </div>
                    <h2 style={metricValueStyle}>$4,350.00</h2>
                    <p style={cardDescStyle}>Simulated store settlements</p>
                  </div>

                  <div style={cardStyle}>
                    <div style={cardHeaderStyle}>
                      <Package size={18} style={{ color: 'var(--status-success)' }} />
                      <span style={cardTitleStyle}>Active SKUs</span>
                    </div>
                    <h2 style={metricValueStyle}>
                      {products.filter((p) => p.brand === user.profile.firstName + ' Corp' || p.brand === 'Nova Corp').length}
                    </h2>
                    <p style={cardDescStyle}>Products registered to store</p>
                  </div>

                  <div style={cardStyle}>
                    <div style={cardHeaderStyle}>
                      <History size={18} style={{ color: 'var(--status-warning)' }} />
                      <span style={cardTitleStyle}>Open Fulfillments</span>
                    </div>
                    <h2 style={metricValueStyle}>
                      {orders.filter((o) => o.status === 'PAID').length}
                    </h2>
                    <p style={cardDescStyle}>Pending warehouse dispatches</p>
                  </div>

                  {/* SVG Chart */}
                  <div style={{ ...cardStyle, gridColumn: 'span 3' }}>
                    <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-semibold)', marginBottom: 'var(--sp-4)' }}>
                      Weekly Performance Metrics
                    </h3>
                    <div style={barChartWrapper}>
                      <div style={chartBarCol}><div style={{ ...chartBar, height: '60px' }} /><span style={barLabel}>Mon</span></div>
                      <div style={chartBarCol}><div style={{ ...chartBar, height: '90px' }} /><span style={barLabel}>Tue</span></div>
                      <div style={chartBarCol}><div style={{ ...chartBar, height: '140px' }} /><span style={barLabel}>Wed</span></div>
                      <div style={chartBarCol}><div style={{ ...chartBar, height: '120px' }} /><span style={barLabel}>Thu</span></div>
                      <div style={chartBarCol}><div style={{ ...chartBar, height: '190px' }} /><span style={barLabel}>Fri</span></div>
                      <div style={chartBarCol}><div style={{ ...chartBar, height: '150px' }} /><span style={barLabel}>Sat</span></div>
                      <div style={chartBarCol}><div style={{ ...chartBar, height: '220px' }} /><span style={barLabel}>Sun</span></div>
                    </div>
                  </div>

                </div>
              )}

              {/* Catalog Management */}
              {activeTab === 'products' && (
                <div>
                  <h3 style={sectionTitleStyle}>Store Listings</h3>
                  <p style={sectionDescStyle}>Verify status flags and approve variant details.</p>
                  <Table
                    columns={[
                      { header: 'Product Name', accessor: 'name', key: 'name' },
                      { header: 'Brand Identity', accessor: 'brand', key: 'brand' },
                      { header: 'Category Type', accessor: 'category', key: 'cat' },
                      { header: 'SKU Code', accessor: 'sku', key: 'sku' },
                      { header: 'Price Value', accessor: (row: MockProduct) => `$${row.price}`, key: 'price' },
                      { 
                        header: 'Status', 
                        accessor: (row: MockProduct) => (
                          <span style={{ 
                            color: row.approvalStatus === 'APPROVED' ? 'var(--status-success)' : 'var(--status-warning)',
                            fontWeight: 'var(--fw-semibold)'
                          }}>
                            {row.approvalStatus}
                          </span>
                        ), 
                        key: 'status' 
                      },
                    ]}
                    data={products}
                  />
                </div>
              )}

              {/* Add Product Form */}
              {activeTab === 'create-product' && (
                <div style={settingsCardStyle}>
                  <h3 style={settingsCardTitle}>Submit New Listing Proposal</h3>
                  <form onSubmit={handleCreateProduct} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
                    <Input 
                      label="Product Name" 
                      placeholder="e.g. Aerogel Vest" 
                      value={productForm.name} 
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} 
                      required 
                    />
                    <Input 
                      label="Description" 
                      placeholder="Thermal aero material with standard grid design..." 
                      value={productForm.description} 
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} 
                      required 
                    />
                    <div style={{ display: 'flex', gap: 'var(--sp-3)' }}>
                      <Input 
                        label="Brand" 
                        placeholder="Nova Corp" 
                        value={productForm.brand} 
                        onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })} 
                        required 
                      />
                      <Input 
                        label="Category" 
                        placeholder="Apparel" 
                        value={productForm.category} 
                        onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} 
                        required 
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--sp-3)' }}>
                      <Input 
                        label="Selling Price ($)" 
                        type="number" 
                        placeholder="350" 
                        value={productForm.price} 
                        onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} 
                        required 
                      />
                      <Input 
                        label="SKU ID" 
                        placeholder="AERO-VEST-M" 
                        value={productForm.sku} 
                        onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })} 
                        required 
                      />
                    </div>
                    <Button type="submit" style={{ alignSelf: 'flex-start', marginTop: 'var(--sp-2)' }}>
                      Create Product Listing
                    </Button>
                  </form>
                </div>
              )}

            </div>
          )}

          {/* ================================================================= */}
          {/* ADMIN PORTAL WORKSPACE */}
          {activePortal === 'admin' && (
            <div>
              {/* Stats Overview */}
              {activeTab === 'metrics' && (
                <div style={gridStyle}>
                  
                  <div style={cardStyle}>
                    <div style={cardHeaderStyle}>
                      <Users size={18} style={{ color: 'var(--primary-color)' }} />
                      <span style={cardTitleStyle}>System Users</span>
                    </div>
                    <h2 style={metricValueStyle}>12</h2>
                    <p style={cardDescStyle}>Accounts registered in tenant</p>
                  </div>

                  <div style={cardStyle}>
                    <div style={cardHeaderStyle}>
                      <ShieldAlert size={18} style={{ color: 'var(--status-error)' }} />
                      <span style={cardTitleStyle}>Security Alerts</span>
                    </div>
                    <h2 style={metricValueStyle}>{securityEvents.length}</h2>
                    <p style={cardDescStyle}>Audit anomalies detected</p>
                  </div>

                  <div style={cardStyle}>
                    <div style={cardHeaderStyle}>
                      <Database size={18} style={{ color: 'var(--status-success)' }} />
                      <span style={cardTitleStyle}>Data Sync Node</span>
                    </div>
                    <h2 style={metricValueStyle}>Active</h2>
                    <p style={cardDescStyle}>Memory cache bounds verified</p>
                  </div>

                  {/* Product Approvals Panel */}
                  <div style={{ ...cardStyle, gridColumn: 'span 3' }}>
                    <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', marginBottom: 'var(--sp-4)', color: 'var(--text-primary)' }}>
                      Product Catalog Approval Queue
                    </h3>
                    <Table
                      columns={[
                        { header: 'Product', accessor: 'name', key: 'name' },
                        { header: 'Brand', accessor: 'brand', key: 'brand' },
                        { header: 'SKU', accessor: 'sku', key: 'sku' },
                        { 
                          header: 'Fulfillment Status', 
                          accessor: (row: MockProduct) => (
                            <span style={{ 
                              color: row.approvalStatus === 'APPROVED' ? 'var(--status-success)' : 'var(--status-warning)',
                              fontWeight: 'var(--fw-semibold)'
                            }}>
                              {row.approvalStatus}
                            </span>
                          ), 
                          key: 'status' 
                        },
                        {
                          header: 'Actions',
                          accessor: (row: MockProduct) => (
                            row.approvalStatus === 'PENDING' ? (
                              <Button size="sm" onClick={() => {
                                updateProduct(row.id, { approvalStatus: 'APPROVED' });
                                alert('Product approved in Catalog!');
                              }}>
                                Approve Listing
                              </Button>
                            ) : (
                              <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' }}>No actions required</span>
                            )
                          ),
                          key: 'actions'
                        }
                      ]}
                      data={products}
                    />
                  </div>

                </div>
              )}

              {/* Audit logs & compliance threat monitor */}
              {activeTab === 'compliance' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
                  
                  <div>
                    <h3 style={sectionTitleStyle}>Operational Audit Logs</h3>
                    <p style={sectionDescStyle}>System-wide logs detailing checkout actions and modifications.</p>
                    <Table
                      columns={[
                        { header: 'Action', accessor: 'action', key: 'action' },
                        { header: 'Module', accessor: 'module', key: 'module' },
                        { header: 'User Email', accessor: 'userEmail', key: 'email' },
                        { header: 'IP Address', accessor: 'ipAddress', key: 'ip' },
                        { header: 'Timestamp', accessor: 'timestamp', key: 'time' },
                      ]}
                      data={auditLogs}
                    />
                  </div>

                  <div>
                    <h3 style={sectionTitleStyle}>Active Threat Detection feed</h3>
                    <p style={sectionDescStyle}>Real-time tracking of failed connections or input syntax violations.</p>
                    <Table
                      columns={[
                        { header: 'Anomalous Event', accessor: 'eventType', key: 'event' },
                        { 
                          header: 'Risk Level', 
                          accessor: (row: MockSecurityEvent) => (
                            <span style={{ 
                              color: row.severity === 'CRITICAL' ? 'var(--status-error)' : 'var(--status-warning)',
                              fontWeight: 'var(--fw-semibold)'
                            }}>
                              {row.severity}
                            </span>
                          ), 
                          key: 'severity' 
                        },
                        { header: 'IP Address', accessor: 'ipAddress', key: 'ip' },
                        { header: 'Timestamp', accessor: 'timestamp', key: 'time' },
                      ]}
                      data={securityEvents}
                    />
                  </div>

                </div>
              )}

              {/* Coupons builder */}
              {activeTab === 'coupons' && (
                <div style={settingsCardStyle}>
                  <h3 style={settingsCardTitle}>Setup Discount Coupons</h3>
                  <form onSubmit={handleCreateCoupon} style={{ display: 'flex', gap: 'var(--sp-4)', flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 'var(--sp-6)' }}>
                    <Input 
                      label="Coupon Code" 
                      placeholder="ENTERPRISE50" 
                      value={couponForm.code} 
                      onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })} 
                      style={{ width: '150px' }} 
                      required 
                    />
                    <Input 
                      label="Percentage Value (%)" 
                      type="number" 
                      placeholder="20" 
                      value={couponForm.value} 
                      onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })} 
                      style={{ width: '150px' }} 
                      required 
                    />
                    <Input 
                      label="Min Order Subtotal ($)" 
                      type="number" 
                      placeholder="100" 
                      value={couponForm.minOrderAmount} 
                      onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: e.target.value })} 
                      style={{ width: '150px' }} 
                    />
                    <Button type="submit">Publish Coupon</Button>
                  </form>

                  <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-semibold)', marginBottom: 'var(--sp-2)' }}>Active System Coupons</h4>
                  <Table
                    columns={[
                      { header: 'Coupon Code', accessor: 'code', key: 'code' },
                      { header: 'Discount Type', accessor: 'discountType', key: 'type' },
                      { header: 'Value', accessor: (row: MockCoupon) => `${row.value}${row.discountType === 'PERCENTAGE' ? '%' : '$'}`, key: 'val' },
                      { header: 'Min Order required', accessor: (row: MockCoupon) => `$${row.minOrderAmount}`, key: 'min' },
                      { header: 'Usage count', accessor: (row: MockCoupon) => `${row.usedCount} / ${row.usageLimit}`, key: 'limit' },
                    ]}
                    data={coupons}
                  />
                </div>
              )}

              {/* CMS builder */}
              {activeTab === 'cms' && (
                <div style={settingsCardStyle}>
                  <h3 style={settingsCardTitle}>Platform Page CMS Creator</h3>
                  <form onSubmit={handleCreateCMSPage} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)', marginBottom: 'var(--sp-6)' }}>
                    <Input 
                      label="Page Title" 
                      placeholder="e.g. Returns and Refund Guidelines" 
                      value={cmsForm.title} 
                      onChange={(e) => setCmsForm({ ...cmsForm, title: e.target.value })} 
                      required 
                    />
                    <Input 
                      label="SEO Slug" 
                      placeholder="refund-guidelines" 
                      value={cmsForm.slug} 
                      onChange={(e) => setCmsForm({ ...cmsForm, slug: e.target.value })} 
                      required 
                    />
                    <div>
                      <label style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', fontWeight: 'var(--fw-medium)', marginBottom: 'var(--sp-1)', display: 'block' }}>Content Markup</label>
                      <textarea
                        value={cmsForm.content}
                        onChange={(e) => setCmsForm({ ...cmsForm, content: e.target.value })}
                        placeholder="Write standard markdown content blocks..."
                        style={textareaStyle}
                        required
                      />
                    </div>
                    <Button type="submit" style={{ alignSelf: 'flex-start' }}>Publish Page</Button>
                  </form>

                  <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-semibold)', marginBottom: 'var(--sp-2)' }}>Published CMS Content Pages</h4>
                  <Table
                    columns={[
                      { header: 'Page Title', accessor: 'title', key: 'title' },
                      { header: 'SEO Link Slug', accessor: 'slug', key: 'slug' },
                      { header: 'Published State', accessor: (row: MockCMSPage) => row.published ? 'LIVE' : 'DRAFT', key: 'pub' },
                    ]}
                    data={cmsPages}
                  />
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      {/* ================================================================= */}
      {/* BUYER SLIDEOUT DRAWERS & DIALOGS */}
      {/* Cart Drawer */}
      <Modal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} title="Active Shopping Cart">
        {cart.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--sp-8)', color: 'var(--text-muted)' }}>
            <ShoppingCart size={48} style={{ marginBottom: 'var(--sp-3)', opacity: 0.5 }} />
            <p>Your shopping cart is empty.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            {cart.map((item) => (
              <div key={item.variantId} style={cartItemRow}>
                <div>
                  <h5 style={{ fontWeight: 'var(--fw-semibold)', color: 'var(--text-primary)' }}>
                    {item.product.name}
                  </h5>
                  <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' }}>
                    SKU: {item.product.sku}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
                  <span style={{ fontWeight: 'var(--fw-semibold)' }}>${item.product.price}</span>
                  <div style={qtyControls}>
                    <button onClick={() => updateCartQty(item.variantId, item.quantity - 1)} style={qtyBtn}>-</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateCartQty(item.variantId, item.quantity + 1)} style={qtyBtn}>+</button>
                  </div>
                </div>
              </div>
            ))}

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)' }} />

            {/* Coupon input */}
            <div style={{ display: 'flex', gap: 'var(--sp-2)', alignItems: 'flex-end' }}>
              <Input
                label="Promotional Code"
                placeholder="ENTERPRISE20"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              />
              <Button size="sm" variant="secondary" onClick={handleApplyCoupon} style={{ height: '40px' }}>
                Verify Code
              </Button>
            </div>
            {couponError && <span style={{ color: 'var(--status-error)', fontSize: 'var(--fs-xs)' }}>{couponError}</span>}
            {appliedCoupon && (
              <span style={{ color: 'var(--status-success)', fontSize: 'var(--fs-xs)' }}>
                Applied code: {appliedCoupon.code} (-{appliedCoupon.value}{appliedCoupon.discountType === 'PERCENTAGE' ? '%' : '$'})
              </span>
            )}

            {/* Calculations Summary */}
            <div style={summaryBlock}>
              <div style={summaryRow}><span>Cart Items Subtotal</span><span>${subtotal}</span></div>
              {discount > 0 && <div style={summaryRow}><span style={{ color: 'var(--status-success)' }}>Discount Reduction</span><span style={{ color: 'var(--status-success)' }}>-${discount}</span></div>}
              <div style={{ ...summaryRow, fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-md)', color: 'var(--text-primary)' }}>
                <span>Grand Total</span><span>${total}</span>
              </div>
            </div>

            <Button size="lg" onClick={() => setIsCheckoutOpen(true)} style={{ marginTop: 'var(--sp-2)' }}>
              Proceed to Checkout Wizard
            </Button>
          </div>
        )}
      </Modal>

      {/* Checkout Modal Form */}
      <Modal isOpen={isCheckoutOpen} onClose={() => setIsCheckoutOpen(false)} title="Billing & Shipping Checkout">
        <form onSubmit={handleCheckoutSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          <Input 
            label="Full Name" 
            placeholder="John Doe" 
            value={checkoutForm.fullName} 
            onChange={(e) => setCheckoutForm({ ...checkoutForm, fullName: e.target.value })} 
            required 
          />
          <Input 
            label="Street Address" 
            placeholder="123 Orbital Science Blvd" 
            value={checkoutForm.address} 
            onChange={(e) => setCheckoutForm({ ...checkoutForm, address: e.target.value })} 
            required 
          />
          <div style={{ display: 'flex', gap: 'var(--sp-3)' }}>
            <Input 
              label="City" 
              placeholder="Houston" 
              value={checkoutForm.city} 
              onChange={(e) => setCheckoutForm({ ...checkoutForm, city: e.target.value })} 
              required 
            />
            <Input 
              label="State/Province" 
              placeholder="TX" 
              value={checkoutForm.state} 
              onChange={(e) => setCheckoutForm({ ...checkoutForm, state: e.target.value })} 
              required 
            />
          </div>
          <div style={{ display: 'flex', gap: 'var(--sp-3)' }}>
            <Input 
              label="Zip / Postal" 
              placeholder="77058" 
              value={checkoutForm.zip} 
              onChange={(e) => setCheckoutForm({ ...checkoutForm, zip: e.target.value })} 
              required 
            />
            <Input 
              label="Phone" 
              placeholder="281-555-0192" 
              value={checkoutForm.phone} 
              onChange={(e) => setCheckoutForm({ ...checkoutForm, phone: e.target.value })} 
              required 
            />
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)' }} />
          <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-semibold)', color: 'var(--text-primary)' }}>
            Simulated Card Gateway
          </h4>
          <Input label="Mock Card Number" value={checkoutForm.cardNumber} disabled />

          <Button type="submit" size="lg" style={{ marginTop: 'var(--sp-2)' }}>
            Place Secure Order (${total})
          </Button>
        </form>
      </Modal>

      {/* Product Details sheet */}
      <Modal isOpen={!!selectedProduct} onClose={() => setSelectedProduct(null)} title={selectedProduct?.name || 'Product Detail'}>
        {selectedProduct && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <div style={{ height: '220px', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <ShoppingBag size={64} style={{ color: 'var(--primary-color)' }} />
            </div>
            <div>
              <span style={productBrandStyle}>{selectedProduct.brand}</span>
              <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: '2px 0 var(--sp-2) 0' }}>{selectedProduct.name}</h3>
              <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{selectedProduct.description}</p>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--sp-2)' }}>
              <div>
                <span style={{ fontSize: 'var(--fs-lg)', fontWeight: 'var(--fw-bold)' }}>${selectedProduct.price}</span>
                {selectedProduct.compareAtPrice && (
                  <span style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-muted)', textDecoration: 'line-through', marginLeft: 'var(--sp-2)' }}>${selectedProduct.compareAtPrice}</span>
                )}
              </div>
              <Button onClick={() => {
                addToCart(selectedProduct.id, selectedProduct);
                setSelectedProduct(null);
                setIsCartOpen(true);
              }}>
                Add to Cart
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirmation Order */}
      <Modal isOpen={isOrderConfirmed} onClose={() => setIsOrderConfirmed(false)} title="Order Placement Successful">
        <div style={{ textAlign: 'center', padding: 'var(--sp-6)' }}>
          <CheckCircle2 size={56} style={{ color: 'var(--status-success)', margin: '0 auto var(--sp-4) auto' }} />
          <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 'var(--fw-bold)', marginBottom: 'var(--sp-2)' }}>
            Transaction settled successfully!
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--fs-sm)', marginBottom: 'var(--sp-4)' }}>
            Your simulated order number is:{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{lastOrderDetails?.orderNumber}</strong>
          </p>
          <div style={confirmationSummary}>
            <div style={summaryRow}><span>Charge Amount</span><span>${lastOrderDetails?.total}</span></div>
            <div style={summaryRow}><span>Fulfillment State</span><span>PAID & WAREHOUSE RESERVED</span></div>
          </div>
          <Button onClick={() => setIsOrderConfirmed(false)} style={{ marginTop: 'var(--sp-4)', width: '100%' }}>
            Continue Shopping
          </Button>
        </div>
      </Modal>

    </div>
  );
}

// Inline custom style definitions for visual beauty and compliance
const portalSwitcherWrapper: React.CSSProperties = {
  padding: 'var(--sp-2) var(--sp-6)',
  borderBottom: '1px solid var(--border-color)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-1)',
};

const switcherTitleStyle: React.CSSProperties = {
  fontSize: '9px',
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  fontWeight: 'var(--fw-semibold)',
};

const portalSelectStyle: React.CSSProperties = {
  width: '100%',
  padding: 'var(--sp-2)',
  fontSize: 'var(--fs-sm)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-sm)',
  backgroundColor: 'var(--bg-secondary)',
  color: 'var(--text-primary)',
  cursor: 'pointer',
  outline: 'none',
};

const cartButtonStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-2)',
  padding: 'var(--sp-2) var(--sp-4)',
  borderRadius: 'var(--radius-sm)',
  backgroundColor: 'rgba(99, 103, 255, 0.08)',
  color: 'var(--primary-color)',
  fontSize: 'var(--fs-sm)',
  fontWeight: 'var(--fw-medium)',
  border: '1px solid rgba(99, 103, 255, 0.2)',
  cursor: 'pointer',
};

const filtersSidebarStyle: React.CSSProperties = {
  width: '220px',
  flexShrink: 0,
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-4)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-4)',
  height: 'fit-content',
};

const filterGroupTitle: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  fontWeight: 'var(--fw-bold)',
  textTransform: 'uppercase',
  color: 'var(--text-primary)',
  letterSpacing: '0.05em',
  borderBottom: '1px solid var(--border-color)',
  paddingBottom: 'var(--sp-2)',
};

const filterSection: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-1)',
};

const filterLabelStyle: React.CSSProperties = {
  fontSize: '11px',
  color: 'var(--text-secondary)',
  fontWeight: 'var(--fw-medium)',
};

const filterSelectStyle: React.CSSProperties = {
  padding: 'var(--sp-1) var(--sp-2)',
  fontSize: 'var(--fs-xs)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-xs)',
  backgroundColor: 'var(--bg-secondary)',
  color: 'var(--text-primary)',
  outline: 'none',
  cursor: 'pointer',
};

const searchIconInsideInput: React.CSSProperties = {
  position: 'absolute',
  left: '12px',
  top: '50%',
  transform: 'translateY(-50%)',
  color: 'var(--text-muted)',
};

const searchInputWithIconStyle: React.CSSProperties = {
  width: '100%',
  padding: 'var(--sp-2) var(--sp-3) var(--sp-2) 36px',
  fontSize: 'var(--fs-sm)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-sm)',
  backgroundColor: 'var(--bg-primary)',
  color: 'var(--text-primary)',
  outline: 'none',
};

const catalogGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
  gap: 'var(--sp-6)',
};

const productCardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  overflow: 'hidden',
  boxShadow: 'var(--shadow-sm)',
  transition: 'transform var(--transition-fast)',
  display: 'flex',
  flexDirection: 'column',
};

const productImagePlaceholder: React.CSSProperties = {
  height: '160px',
  backgroundColor: 'var(--bg-secondary)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderBottom: '1px solid var(--border-color)',
  cursor: 'pointer',
};

const productCardBody: React.CSSProperties = {
  padding: 'var(--sp-4)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-2)',
  flexGrow: 1,
};

const productBrandStyle: React.CSSProperties = {
  fontSize: '10px',
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  fontWeight: 'var(--fw-semibold)',
};

const productTitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)',
  cursor: 'pointer',
};

const productDescStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)',
  lineHeight: '1.4',
  height: '34px',
  overflow: 'hidden',
};

const productPriceRow: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginTop: 'auto',
  paddingTop: 'var(--sp-2)',
};

const priceStyle: React.CSSProperties = {
  fontSize: 'var(--fs-md)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)',
};

const comparePriceStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-muted)',
  textDecoration: 'line-through',
  marginLeft: 'var(--sp-2)',
};

const cartItemRow: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: 'var(--sp-2) 0',
  borderBottom: '1px solid var(--border-color)',
};

const qtyControls: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-2)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-xs)',
  padding: '2px 6px',
};

const qtyBtn: React.CSSProperties = {
  cursor: 'pointer',
  padding: '0 4px',
  fontWeight: 'var(--fw-bold)',
  fontSize: 'var(--fs-sm)',
  background: 'none',
  border: 'none',
};

const summaryBlock: React.CSSProperties = {
  backgroundColor: 'var(--bg-secondary)',
  borderRadius: 'var(--radius-sm)',
  padding: 'var(--sp-4)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-2)',
  marginTop: 'var(--sp-2)',
};

const summaryRow: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
};

const confirmationSummary: React.CSSProperties = {
  backgroundColor: 'var(--bg-secondary)',
  borderRadius: 'var(--radius-sm)',
  padding: 'var(--sp-4)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-2)',
  textAlign: 'left',
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  height: '120px',
  padding: 'var(--sp-2)',
  fontSize: 'var(--fs-sm)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-sm)',
  backgroundColor: 'var(--bg-primary)',
  color: 'var(--text-primary)',
  outline: 'none',
  fontFamily: 'inherit',
};

const barChartWrapper: React.CSSProperties = {
  height: '240px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-end',
  padding: 'var(--sp-4) var(--sp-6)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-sm)',
  backgroundColor: 'var(--bg-secondary)',
};

const chartBarCol: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  width: '36px',
};

const chartBar: React.CSSProperties = {
  width: '100%',
  backgroundColor: 'var(--primary-color)',
  borderRadius: '4px 4px 0 0',
  transition: 'height 0.3s ease',
};

const barLabel: React.CSSProperties = {
  fontSize: '10px',
  color: 'var(--text-muted)',
  marginTop: 'var(--sp-2)',
  fontWeight: 'var(--fw-medium)',
};

const loadingContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '100vh',
  backgroundColor: 'var(--bg-secondary)',
};

const spinnerStyle: React.CSSProperties = {
  width: '40px',
  height: '40px',
  border: '3px solid var(--border-color)',
  borderBottomColor: 'var(--primary-color)',
  borderRadius: '50%',
  animation: 'spin 1s linear infinite',
};

const layoutContainerStyle: React.CSSProperties = {
  display: 'flex',
  minHeight: '100vh',
  backgroundColor: 'var(--bg-secondary)',
};

const sidebarStyle: React.CSSProperties = {
  width: '260px',
  backgroundColor: 'var(--bg-primary)',
  borderRight: '1px solid var(--border-color)',
  display: 'flex',
  flexDirection: 'column',
  flexShrink: 0,
};

const logoWrapperStyle: React.CSSProperties = {
  padding: 'var(--sp-6) var(--sp-6)',
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-2)',
  borderBottom: '1px solid var(--border-color)',
};

const logoBoxStyle: React.CSSProperties = {
  width: '24px',
  height: '24px',
  backgroundColor: 'var(--primary-color)',
  color: '#ffffff',
  borderRadius: 'var(--radius-xs)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 'var(--fw-bold)',
  fontSize: '14px',
};

const logoTextStyle: React.CSSProperties = {
  fontSize: 'var(--fs-md)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)',
  letterSpacing: '-0.02em',
};

const userCardStyle: React.CSSProperties = {
  padding: 'var(--sp-4) var(--sp-6)',
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-3)',
  borderBottom: '1px solid var(--border-color)',
};

const userInfoStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
};

const userNameStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'var(--fw-semibold)',
  color: 'var(--text-primary)',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const userRoleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-muted)',
  fontWeight: 'var(--fw-medium)',
};

const navStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-1)',
  padding: 'var(--sp-4) var(--sp-3)',
};

const navLinkStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-3)',
  padding: 'var(--sp-2) var(--sp-3)',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--text-secondary)',
  fontSize: 'var(--fs-sm)',
  fontWeight: 'var(--fw-medium)',
  transition: 'all var(--transition-fast)',
  width: '100%',
  textAlign: 'left',
  border: 'none',
  background: 'none',
  cursor: 'pointer',
};

const activeNavLinkStyle: React.CSSProperties = {
  ...navLinkStyle,
  backgroundColor: 'rgba(99, 103, 255, 0.08)',
  color: 'var(--primary-color)',
};

const logoutButtonStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-2)',
  color: 'var(--status-error)',
  fontSize: 'var(--fs-sm)',
  fontWeight: 'var(--fw-semibold)',
  width: '100%',
  padding: 'var(--sp-2) var(--sp-3)',
  borderRadius: 'var(--radius-sm)',
  transition: 'background-color var(--transition-fast)',
  border: 'none',
  background: 'none',
  cursor: 'pointer',
};

const mainContentStyle: React.CSSProperties = {
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  overflowY: 'auto',
  height: '100vh',
};

const headerBarStyle: React.CSSProperties = {
  padding: 'var(--sp-6) var(--sp-8)',
  borderBottom: '1px solid var(--border-color)',
  backgroundColor: 'var(--bg-primary)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const headerTitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-lg)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)',
  letterSpacing: '-0.02em',
  marginBottom: '2px',
};

const headerSubtitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
};

const shortcutBadgeStyle: React.CSSProperties = {
  fontSize: '9px',
  color: 'var(--text-muted)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-xs)',
  padding: '1px 4px',
  marginLeft: 'var(--sp-2)',
  backgroundColor: 'var(--bg-secondary)',
};

const workspaceStyle: React.CSSProperties = {
  padding: 'var(--sp-8)',
  flexGrow: 1,
};

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 'var(--sp-6)',
};

const cardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-6)',
  boxShadow: 'var(--shadow-sm)',
};

const cardHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-2)',
  marginBottom: 'var(--sp-3)',
};

const cardTitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  fontWeight: 'var(--fw-semibold)',
  color: 'var(--text-secondary)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const metricValueStyle: React.CSSProperties = {
  fontSize: 'var(--fs-2xl)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)',
  marginBottom: 'var(--sp-1)',
};

const cardDescStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-muted)',
};

const kbdStyle: React.CSSProperties = {
  fontFamily: 'var(--font-mono)',
  backgroundColor: 'var(--bg-tertiary)',
  padding: '2px 4px',
  borderRadius: '4px',
  fontSize: '11px',
  border: '1px solid var(--border-color)',
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-md)',
  fontWeight: 'var(--fw-semibold)',
  color: 'var(--text-primary)',
  marginBottom: '2px',
};

const sectionDescStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  color: 'var(--text-secondary)',
  marginBottom: 'var(--sp-4)',
};

const settingsCardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-6)',
  boxShadow: 'var(--shadow-sm)',
};

const settingsCardTitle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)',
  marginBottom: 'var(--sp-5)',
  borderBottom: '1px solid var(--border-color)',
  paddingBottom: 'var(--sp-3)',
};
