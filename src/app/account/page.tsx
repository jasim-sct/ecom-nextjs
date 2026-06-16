'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User, 
  ShoppingBag, 
  MapPin, 
  Lock, 
  Bell, 
  Heart, 
  RotateCcw, 
  Sliders, 
  History, 
  SlidersHorizontal,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Switch from '@/components/ui/Switch/Switch';
import Table from '@/components/ui/Table/Table';
import { useAppStore, MockOrder } from '@/store/appStore';

export default function AccountPage() {
  const router = useRouter();
  const user = useAppStore((state) => state.user);
  const orders = useAppStore((state) => state.orders);
  const products = useAppStore((state) => state.products);
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);

  const [activeSubTab, setActiveSubTab] = useState<string>('dashboard');

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--sp-12)' }}>
        <h3>Please Sign In to Access Your Account</h3>
        <Button onClick={() => router.push('/login')} style={{ marginTop: 'var(--sp-4)' }}>Sign In</Button>
      </div>
    );
  }

  const wishlistProducts = useAppStore((state) => state.wishlist);

  return (
    <div style={containerStyle}>
      <Header />

      <main style={mainContent}>
        <div style={layoutGrid}>
          {/* SIDEBAR */}
          <aside style={sidebarStyle}>
            <div style={userCard}>
              <div style={userAvatar}>⌘</div>
              <div>
                <strong>{user.profile.firstName} {user.profile.lastName}</strong>
                <span>{user.email}</span>
              </div>
            </div>

            <nav style={navLinks}>
              <button onClick={() => setActiveSubTab('dashboard')} style={activeSubTab === 'dashboard' ? activeNavLink : navLink}>
                <SlidersHorizontal size={14} /> Account Overview
              </button>
              <button onClick={() => setActiveSubTab('orders')} style={activeSubTab === 'orders' ? activeNavLink : navLink}>
                <ShoppingBag size={14} /> My Orders
              </button>
              <button onClick={() => setActiveSubTab('returns')} style={activeSubTab === 'returns' ? activeNavLink : navLink}>
                <RotateCcw size={14} /> Returns & Refunds
              </button>
              <button onClick={() => setActiveSubTab('wishlist')} style={activeSubTab === 'wishlist' ? activeNavLink : navLink}>
                <Heart size={14} /> Wishlist
              </button>
              <button onClick={() => setActiveSubTab('addresses')} style={activeSubTab === 'addresses' ? activeNavLink : navLink}>
                <MapPin size={14} /> Saved Addresses
              </button>
              <button onClick={() => setActiveSubTab('security')} style={activeSubTab === 'security' ? activeNavLink : navLink}>
                <Lock size={14} /> Security Center
              </button>
              <button onClick={() => setActiveSubTab('preferences')} style={activeSubTab === 'preferences' ? activeNavLink : navLink}>
                <Sliders size={14} /> Preferences
              </button>
            </nav>
          </aside>

          {/* DYNAMIC CONTENT */}
          <div style={contentArea}>
            {activeSubTab === 'dashboard' && (
              <div style={dashWrapper}>
                <h2 style={sectionTitle}>Account Overview</h2>
                
                {/* Stats Grid */}
                <div style={statsGrid}>
                  <div style={statCard}>
                    <span>Total Orders Placed</span>
                    <h3>{orders.length}</h3>
                  </div>
                  <div style={statCard}>
                    <span>Items on Wishlist</span>
                    <h3>{wishlistProducts.length}</h3>
                  </div>
                  <div style={statCard}>
                    <span>Active Returns</span>
                    <h3>0</h3>
                  </div>
                </div>

                {/* Recent Orders Table */}
                <div style={{ marginTop: 'var(--sp-6)' }}>
                  <h3 style={subSectionTitle}>Recent Orders</h3>
                  {orders.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>No orders placed yet.</p>
                  ) : (
                    <Table
                      columns={[
                        { header: 'Order ID', accessor: 'orderNumber', key: 'ord' },
                        { header: 'Date', accessor: 'placedAt', key: 'date' },
                        { header: 'Amount Paid', accessor: (row: MockOrder) => `$${row.total.toFixed(2)}`, key: 'amt' },
                        { header: 'Fulfillment State', accessor: 'status', key: 'status' },
                      ]}
                      data={orders.slice(0, 3)}
                    />
                  )}
                </div>

                {/* Timeline */}
                <div style={{ marginTop: 'var(--sp-8)' }}>
                  <h3 style={subSectionTitle}>Recent Activity</h3>
                  <div style={timeline}>
                    <div style={timelineItem}>
                      <div style={timelineBullet} />
                      <div>
                        <strong>Account Setup Successful</strong>
                        <span>Completed security and role assignment</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'orders' && (
              <div>
                <h2 style={sectionTitle}>Order History Ledger</h2>
                {orders.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No purchases recorded.</p>
                ) : (
                  <Table
                    columns={[
                      { header: 'Order ID', accessor: 'orderNumber', key: 'ord' },
                      { header: 'Placed At', accessor: 'placedAt', key: 'date' },
                      { header: 'Subtotal', accessor: (row: MockOrder) => `$${row.subtotal.toFixed(2)}`, key: 'sub' },
                      { header: 'Grand Total', accessor: (row: MockOrder) => `$${row.total.toFixed(2)}`, key: 'tot' },
                      { header: 'Fulfillment State', accessor: 'status', key: 'status' },
                    ]}
                    data={orders}
                  />
                )}
              </div>
            )}

            {activeSubTab === 'returns' && (
              <div>
                <h2 style={sectionTitle}>Returns & Refunds</h2>
                <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                  No active return requests. To request a refund, select a valid order from your orders list within 30 days of purchase.
                </p>
              </div>
            )}

            {activeSubTab === 'wishlist' && (
              <div>
                <h2 style={sectionTitle}>Saved Wishlist Items</h2>
                <div style={wishlistGrid}>
                  {wishlistProducts.map((p) => (
                    <div key={p.id} style={wishCard}>
                      <div style={wishImg}>
                        <ShoppingBag size={24} style={{ color: 'var(--primary-color)' }} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <strong>{p.name}</strong>
                        <span>${p.price}</span>
                      </div>
                      <Button size="sm" onClick={() => router.push(`/product/${p.slug}`)}>View</Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSubTab === 'addresses' && (
              <div>
                <h2 style={sectionTitle}>Saved Addresses</h2>
                <div style={addressGrid}>
                  <div style={addrCard}>
                    <strong>Primary Billing & Shipping</strong>
                    <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      123 Corporate Sky Blvd <br />
                      Houston, TX 77058
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'security' && (
              <div>
                <h2 style={sectionTitle}>Security Settings</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)', maxWidth: '400px' }}>
                  <Input label="Verify Current Password" type="password" placeholder="••••••••" />
                  <Input label="New Password" type="password" placeholder="••••••••" />
                  <Button style={{ alignSelf: 'flex-start' }}>Update Password</Button>
                </div>
              </div>
            )}

            {activeSubTab === 'preferences' && (
              <div>
                <h2 style={sectionTitle}>User Preferences</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
                  <Switch
                    checked={theme === 'dark'}
                    onChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                    label="Enable System Dark Theme"
                  />
                </div>
              </div>
            )}
          </div>

        </div>
      </main>

      <Footer />
    </div>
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
  padding: 'var(--sp-8) var(--sp-6) var(--sp-12) var(--sp-6)',
  width: '100%',
};

const layoutGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '260px 1fr',
  gap: 'var(--sp-8)',
  alignItems: 'flex-start',
};

const sidebarStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-secondary)',
  border: '1px solid var(--border-color)',
  borderRadius: '20px',
  padding: 'var(--sp-6)',
};

const userCard: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-3)',
  borderBottom: '1px solid var(--border-color)',
  paddingBottom: 'var(--sp-4)',
  marginBottom: 'var(--sp-4)',
};

const userAvatar: React.CSSProperties = {
  width: '36px',
  height: '36px',
  borderRadius: '50%',
  backgroundColor: 'var(--primary-color)',
  color: '#ffffff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 'bold',
};

const navLinks: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-1)',
};

const navLink: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--sp-3)',
  padding: 'var(--sp-2) var(--sp-3)',
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)',
  backgroundColor: 'transparent',
  border: 'none',
  textAlign: 'left',
  width: '100%',
  cursor: 'pointer',
  borderRadius: 'var(--radius-sm)',
  fontWeight: 'semibold',
};

const activeNavLink: React.CSSProperties = {
  ...navLink,
  backgroundColor: '#ffffff',
  color: 'var(--primary-color)',
  boxShadow: 'var(--shadow-sm)',
};

const contentArea: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid var(--border-color)',
  borderRadius: '20px',
  padding: 'var(--sp-8)',
  boxShadow: 'var(--shadow-sm)',
  minHeight: '460px',
};

const sectionTitle: React.CSSProperties = {
  fontSize: 'var(--fs-md)',
  fontWeight: 'bold',
  color: 'var(--text-primary)',
  marginBottom: 'var(--sp-6)',
  borderBottom: '1px solid var(--border-color)',
  paddingBottom: 'var(--sp-2)',
};

const subSectionTitle: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  fontWeight: 'bold',
  color: 'var(--text-secondary)',
  marginBottom: 'var(--sp-3)',
};

const statsGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 'var(--sp-4)',
};

const statCard: React.CSSProperties = {
  backgroundColor: 'var(--bg-secondary)',
  border: '1px solid var(--border-color)',
  borderRadius: '12px',
  padding: 'var(--sp-4)',
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
};

const timeline: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-4)',
  position: 'relative',
  paddingLeft: 'var(--sp-4)',
  borderLeft: '2px solid var(--border-color)',
};

const timelineItem: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 'var(--sp-3)',
  position: 'relative',
};

const timelineBullet: React.CSSProperties = {
  position: 'absolute',
  left: '-21px',
  top: '4px',
  width: '8px',
  height: '8px',
  borderRadius: '50%',
  backgroundColor: 'var(--primary-color)',
  border: '2px solid #ffffff',
};

const wishlistGrid: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-3)',
};

const wishCard: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: 'var(--sp-3)',
  border: '1px solid var(--border-color)',
  borderRadius: '12px',
  backgroundColor: 'var(--bg-secondary)',
};

const wishImg: React.CSSProperties = {
  width: '40px',
  height: '40px',
  backgroundColor: '#ffffff',
  border: '1px solid var(--border-color)',
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const addressGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, 1fr)',
  gap: 'var(--sp-4)',
};

const addrCard: React.CSSProperties = {
  border: '1px solid var(--border-color)',
  borderRadius: '12px',
  padding: 'var(--sp-4)',
  backgroundColor: 'var(--bg-secondary)',
};

const dashWrapper: React.CSSProperties = {};
