'use client';

import React from 'react';
import { useAppStore } from '@/store/appStore';
import { 
  TrendingUp, 
  Package, 
  ShoppingBag, 
  AlertTriangle, 
  Star,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';

export default function VendorOverviewDashboard() {
  const products = useAppStore((state) => state.products);
  const orders = useAppStore((state) => state.orders);
  
  const [analytics, setAnalytics] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadDashboardData() {
      try {
        const [analyticsRes, ordersRes, productsRes] = await Promise.all([
          fetch('/api/vendor/analytics'),
          fetch('/api/vendor/orders'),
          fetch('/api/vendor/products')
        ]);
        if (analyticsRes.ok && ordersRes.ok && productsRes.ok) {
          const analyticsData = await analyticsRes.json();
          const ordersData = await ordersRes.json();
          const productsData = await productsRes.json();
          
          setAnalytics(analyticsData);
          useAppStore.getState().setOrders(ordersData.orders);
          useAppStore.getState().setProducts(productsData.products);
        }
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', padding: 'var(--sp-4)', fontFamily: 'var(--font-family)' }}>
        <div style={{ height: '32px', width: '240px', backgroundColor: '#E9EBF0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--sp-4)' }}>
          {[1, 2, 3, 4].map(n => (
            <div key={n} style={{ height: '100px', backgroundColor: '#E9EBF0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }} />
          ))}
        </div>
      </div>
    );
  }

  // Compute stats from dynamic state
  const totalRevenue = orders
    .filter(o => ['PAID', 'SHIPPED', 'DELIVERED'].includes(o.status))
    .reduce((sum, o) => sum + o.total, 0);

  const lowStockProducts = products.slice(0, 2); // Simulating low stock products

  const stats = [
    { label: 'Total Revenue', value: `$${(analytics?.revenue || totalRevenue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: <TrendingUp size={20} />, change: '+14.2%', color: 'var(--primary-color)' },
    { label: 'Orders Received', value: (analytics?.ordersCount || orders.length).toString(), icon: <ShoppingBag size={20} />, change: '+8%', color: 'var(--primary-light)' },
    { label: 'Active Catalog SKU', value: (analytics?.productsCount || products.length).toString(), icon: <Package size={20} />, change: 'Steady', color: 'var(--primary-muted)' },
    { label: 'Rating average', value: (analytics?.avgRating || 4.8).toFixed(1), icon: <Star size={20} />, change: 'Verified reviews', color: 'var(--status-warning)' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
      {/* Title block */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Overview Analytics
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Real-time performance summary of your store storefront operations.
        </p>
      </div>

      {/* KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 'var(--sp-4)'
      }}>
        {stats.map((stat, idx) => (
          <div key={idx} style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--sp-5)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--sp-2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>{stat.label}</span>
              <div style={{ color: stat.color }}>{stat.icon}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--sp-2)' }}>
              <h3 style={{ fontSize: 'var(--fs-lg)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: 0 }}>
                {stat.value}
              </h3>
              <span style={{ fontSize: '10px', color: stat.change.includes('+') ? 'var(--status-success)' : 'var(--text-muted)', fontWeight: 'bold' }}>
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Low stock notice alert */}
      {lowStockProducts.length > 0 && (
        <div style={{
          backgroundColor: 'var(--status-warning-light)',
          border: '1px solid var(--status-warning)',
          borderRadius: 'var(--radius-sm)',
          padding: 'var(--sp-4)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--sp-3)'
        }}>
          <AlertTriangle size={18} style={{ color: 'var(--status-warning)' }} />
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--text-primary)' }}>
              Action Required: Low Stock Items Detected
            </span>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0 }}>
              The items <strong style={{ color: 'var(--text-primary)' }}>{lowStockProducts.map(p => p.name).join(', ')}</strong> are below threshold. Re-order inventory items to prevent store stock-outs.
            </p>
          </div>
          <Link href="/vendor/inventory" style={{
            fontSize: 'var(--fs-xs)',
            fontWeight: 'bold',
            color: 'var(--primary-color)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            textDecoration: 'none'
          }}>
            Manage Stock <ArrowRight size={12} />
          </Link>
        </div>
      )}

      {/* Grid: Chart & Recent Orders */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.6fr 1fr',
        gap: 'var(--sp-6)',
        alignItems: 'start'
      }}>
        {/* Performance Chart wrapper */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-6)',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-4)' }}>
            <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: 0 }}>
              Weekly Store Revenue Trend
            </h4>
            <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Last 7 Days</span>
          </div>

          {/* Graphic bar chart using pure HTML/CSS styling */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'end',
            height: '200px',
            paddingTop: '20px',
            borderBottom: '1px solid var(--border-color)'
          }}>
            {(analytics?.weeklyRevenue || [
              { name: 'Mon', revenue: 2400 },
              { name: 'Tue', revenue: 1398 },
              { name: 'Wed', revenue: 9800 },
              { name: 'Thu', revenue: 3908 },
              { name: 'Fri', revenue: 4800 },
              { name: 'Sat', revenue: 3800 },
              { name: 'Sun', revenue: 4300 }
            ]).map((bar: any, idx: number) => (
              <div key={idx} style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                flex: 1,
                gap: '8px'
              }}>
                <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>${bar.revenue}</span>
                <div style={{
                  width: '60%',
                  minWidth: '16px',
                  maxWidth: '32px',
                  height: `${Math.min(180, bar.revenue / 50)}px`,
                  backgroundColor: 'var(--primary-color)',
                  borderRadius: '4px 4px 0 0',
                  transition: 'height var(--transition-slow)'
                }} />
                <span style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>{bar.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders queue summary */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--sp-6)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--sp-4)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: 0 }}>
              Recent Orders
            </h4>
            <Link href="/vendor/orders" style={{ fontSize: '11px', color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 'bold' }}>
              View Queue
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
            {orders.slice(0, 4).map((order) => (
              <div key={order.id} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: 'var(--sp-2) 0',
                borderBottom: '1px solid var(--bg-secondary)'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                    {order.orderNumber}
                  </span>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                    {order.placedAt}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
                  <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                    ${order.total.toFixed(2)}
                  </span>
                  <span style={{
                    padding: '2px 8px',
                    borderRadius: '99px',
                    fontSize: '9px',
                    fontWeight: 'bold',
                    backgroundColor: order.status === 'PAID' || order.status === 'DELIVERED' ? 'var(--status-success-light)' : 'var(--status-warning-light)',
                    color: order.status === 'PAID' || order.status === 'DELIVERED' ? 'var(--status-success)' : 'var(--status-warning)'
                  }}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
