'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { 
  Users, 
  Store, 
  Package, 
  Database,
  ArrowRight,
  TrendingUp,
  ShoppingCart,
  Plus,
  PlusCircle,
  Ticket,
  Bell
} from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Table from '@/components/ui/Table/Table';

export default function AdminDashboardPage() {
  const router = useRouter();

  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ['adminAnalytics'],
    queryFn: () => fetch('/api/admin/analytics').then((res) => res.json()),
  });

  const stats = [
    {
      label: 'System Users',
      value: analyticsData?.usersCount ?? 0,
      icon: <Users size={20} color="var(--primary-color)" />,
      change: '+12.5% this month',
      link: '/admin/users'
    },
    {
      label: 'Active Vendors',
      value: analyticsData?.vendorsCount ?? 0,
      icon: <Store size={20} color="#10B981" />,
      change: '+4 new applications',
      link: '/admin/vendors'
    },
    {
      label: 'Total Products',
      value: analyticsData?.productsCount ?? 0,
      icon: <Package size={20} color="#F59E0B" />,
      change: '+84 listings pending',
      link: '/admin/products'
    },
    {
      label: 'Database Status',
      value: analyticsData?.databaseStatus ?? 'CONNECTED',
      icon: <Database size={20} color="#10B981" />,
      change: 'Latency: 14ms',
      link: '/admin/security'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-8)' }}>
      {/* Page Title & Intro */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Control Board
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Real-time overview of your marketplace ecosystem, logistics, and verification queues.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
          <Button size="sm" variant="secondary" onClick={() => router.push('/admin/notifications')}>
            <Bell size={14} style={{ marginRight: '6px' }} /> Dispatch Notif
          </Button>
          <Button size="sm" onClick={() => router.push('/admin/products/create')}>
            <Plus size={14} style={{ marginRight: '6px' }} /> Catalog Listing
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--sp-4)' }}>
        {stats.map((stat, idx) => (
          <div
            key={idx}
            onClick={() => router.push(stat.link)}
            style={{
              backgroundColor: 'var(--bg-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--sp-6)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--sp-2)',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
              boxShadow: 'var(--shadow-sm)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = 'var(--primary-color)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.borderColor = 'var(--border-color)';
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'var(--fw-semibold)', color: 'var(--text-muted)' }}>
                {stat.label}
              </span>
              <div style={{ padding: '6px', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px' }}>
                {stat.icon}
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--sp-2)' }}>
              {isLoading ? (
                <div className="skeleton-line" style={{ width: '60px', height: '32px', borderRadius: '4px', backgroundColor: 'var(--border-color)', animation: 'pulse 1.5s infinite' }} />
              ) : (
                <h3 style={{ fontSize: 'var(--fs-xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
                  {stat.value}
                </h3>
              )}
            </div>

            <span style={{ fontSize: '10px', color: stat.label === 'Database Status' ? '#10B981' : 'var(--text-secondary)', fontWeight: '500' }}>
              {stat.change}
            </span>
          </div>
        ))}
      </div>

      {/* Quick Action Matrix */}
      <div>
        <h3 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-4)' }}>
          Operational Shortcuts
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--sp-4)' }}>
          {[
            { label: 'Register User', route: '/admin/users/create', icon: <PlusCircle size={16} /> },
            { label: 'New Category', route: '/admin/categories/create', icon: <PlusCircle size={16} /> },
            { label: 'Register Brand', route: '/admin/brands/create', icon: <PlusCircle size={16} /> },
            { label: 'Publish Coupon', route: '/admin/coupons', icon: <Ticket size={16} /> },
          ].map((action, idx) => (
            <button
              key={idx}
              onClick={() => router.push(action.route)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: 'var(--sp-4)',
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                fontSize: 'var(--fs-xs)',
                fontWeight: 'var(--fw-medium)',
                color: 'var(--text-secondary)',
                transition: 'all var(--transition-fast)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--bg-secondary)';
                e.currentTarget.style.color = 'var(--primary-color)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
                {action.icon}
                {action.label}
              </span>
              <ArrowRight size={14} />
            </button>
          ))}
        </div>
      </div>

      {/* Simulated Charts and Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--sp-8)', alignItems: 'start' }}>
        {/* Sales Performance Area */}
        <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-6)' }}>
            <div>
              <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>Sales Performance</h3>
              <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>Daily order values and transaction growth.</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', fontSize: 'var(--fs-xs)', color: 'var(--status-success)', fontWeight: 'bold' }}>
              <TrendingUp size={16} /> +18.4%
            </div>
          </div>

          {/* Premium Simulated Line Graph using SVG */}
          <div style={{ height: '200px', width: '100%', position: 'relative' }}>
            <svg viewBox="0 0 500 200" width="100%" height="100%" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Grid Lines */}
              <line x1="0" y1="50" x2="500" y2="50" stroke="var(--border-color)" strokeWidth="1" strokeDasharray="5,5" />
              <line x1="0" y1="100" x2="500" y2="100" stroke="var(--border-color)" strokeWidth="1" strokeDasharray="5,5" />
              <line x1="0" y1="150" x2="500" y2="150" stroke="var(--border-color)" strokeWidth="1" strokeDasharray="5,5" />
              
              {/* Area path */}
              <path d="M 0 160 Q 100 120 200 140 T 400 80 T 500 40 L 500 200 L 0 200 Z" fill="url(#chartGrad)" />
              {/* Line path */}
              <path d="M 0 160 Q 100 120 200 140 T 400 80 T 500 40" fill="none" stroke="var(--primary-color)" strokeWidth="3" />
              
              {/* Dot Markers */}
              <circle cx="200" cy="140" r="4" fill="var(--primary-color)" stroke="#ffffff" strokeWidth="2" />
              <circle cx="400" cy="80" r="4" fill="var(--primary-color)" stroke="#ffffff" strokeWidth="2" />
              <circle cx="500" cy="40" r="4" fill="var(--primary-color)" stroke="#ffffff" strokeWidth="2" />
            </svg>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--sp-2)', fontSize: '9px', color: 'var(--text-muted)' }}>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>
          </div>
        </div>

        {/* System Logs Stream */}
        <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-4)' }}>
            System Feed
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            {[
              { text: 'Role SUPER_ADMIN seeded in permissions table.', time: '10m ago', type: 'seeding' },
              { text: 'Cronjob: Verified brand directories sync complete.', time: '1h ago', type: 'system' },
              { text: 'Coupon code WINTER30 updated by admin@enterprise.io', time: '3h ago', type: 'audit' },
              { text: 'Database connections healthy (4 active pools).', time: '6h ago', type: 'db' },
            ].map((feed, idx) => (
              <div key={idx} style={{ display: 'flex', gap: 'var(--sp-3)', fontSize: 'var(--fs-xs)' }}>
                <div style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  backgroundColor: feed.type === 'seeding' ? 'var(--primary-color)' : feed.type === 'system' ? '#10B981' : '#F59E0B',
                  marginTop: '4px',
                  flexShrink: 0
                }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 'var(--fw-medium)' }}>{feed.text}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>{feed.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity Log */}
      <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', marginBottom: 'var(--sp-4)' }}>
          Fulfillment log feed (Latest Orders)
        </h3>

        {isLoading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Fetching transactions...</p>
        ) : (
          <Table
            columns={[
              { header: 'Order ID', accessor: '_id', key: 'id' },
              { header: 'Price Charged', accessor: (row: any) => `$${Number(row.total || 0).toFixed(2)}`, key: 'price' },
              { 
                header: 'Status', 
                accessor: (row: any) => (
                  <span style={{ 
                    padding: '2px 8px', 
                    borderRadius: '99px', 
                    fontSize: '10px', 
                    fontWeight: 'bold',
                    backgroundColor: row.status === 'PAID' || row.status === 'COMPLETED' ? 'var(--status-success-light)' : 'var(--status-warning-light)',
                    color: row.status === 'PAID' || row.status === 'COMPLETED' ? 'var(--status-success)' : 'var(--status-warning)'
                  }}>
                    {row.status}
                  </span>
                ), 
                key: 'status' 
              },
              { header: 'Settlement Date', accessor: (row: any) => new Date(row.createdAt).toLocaleDateString(), key: 'date' },
            ]}
            data={analyticsData?.orders || []}
            emptyMessage="No orders have been submitted to the database yet."
          />
        )}
      </div>
    </div>
  );
}
