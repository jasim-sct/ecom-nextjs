'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Percent, 
  Download, 
  Calendar,
  RefreshCw,
  ArrowUpRight
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import Button from '@/components/ui/Button/Button';

export default function AdminAnalyticsPage() {
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('7d');
  const [exporting, setExporting] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const productsCount = useAppStore((state) => state.products.length);
  const couponsCount = useAppStore((state) => state.coupons.length);

  // Fetch simulated live analytics
  const { data: analytics, isLoading, refetch } = useQuery({
    queryKey: ['adminAnalyticsData', timeRange],
    queryFn: async () => {
      // Simulate API response delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const multipliers = {
        '24h': { sales: 1.2, revenue: 14200, users: 45 },
        '7d': { sales: 8.4, revenue: 98400, users: 312 },
        '30d': { sales: 34.6, revenue: 412000, users: 1240 }
      };
      
      const mult = multipliers[timeRange];
      return {
        revenue: mult.revenue,
        salesCount: Math.round(mult.sales * 100),
        userRegistration: mult.users,
        avgOrderValue: Math.round(mult.revenue / (mult.sales * 100)),
        conversionRate: 3.42,
        revenueTrend: [
          { label: timeRange === '24h' ? '00:00' : 'Mon', value: 30 },
          { label: timeRange === '24h' ? '04:00' : 'Tue', value: 45 },
          { label: timeRange === '24h' ? '08:00' : 'Wed', value: 35 },
          { label: timeRange === '24h' ? '12:00' : 'Thu', value: 60 },
          { label: timeRange === '24h' ? '16:00' : 'Fri', value: 55 },
          { label: timeRange === '24h' ? '20:00' : 'Sat', value: 80 },
          { label: timeRange === '24h' ? '23:59' : 'Sun', value: 95 }
        ]
      };
    }
  });

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleExport = (type: 'csv' | 'pdf') => {
    setExporting(type);
    setTimeout(() => {
      setExporting(null);
      showToast(`Marketplace report exported to ${type.toUpperCase()} successfully.`);
    }, 1500);
  };

  const trendPath = analytics?.revenueTrend 
    ? analytics.revenueTrend.map((t, i) => `${i * 80 + 20},${180 - (t.value * 1.5)}`).join(' ')
    : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', position: 'relative' }}>
      {/* Toast Notification */}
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
          gap: '8px',
          animation: 'slideIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
        }}>
          <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--status-success)', borderRadius: '50%' }} />
          {toastMessage}
        </div>
      )}

      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--sp-4)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Analytics & Reports
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Real-time financial audits, customer conversion charts, and operational efficiency analytics.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--sp-2)', alignItems: 'center' }}>
          <div style={{
            display: 'flex',
            backgroundColor: 'var(--bg-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            padding: '2px'
          }}>
            {(['24h', '7d', '30d'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                style={{
                  padding: '6px 12px',
                  fontSize: '11px',
                  fontWeight: '600',
                  borderRadius: '6px',
                  border: 0,
                  backgroundColor: timeRange === range ? 'var(--bg-secondary)' : 'transparent',
                  color: timeRange === range ? 'var(--primary-color)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)'
                }}
              >
                {range.toUpperCase()}
              </button>
            ))}
          </div>

          <Button size="sm" variant="secondary" onClick={() => refetch()} aria-label="Refresh Data">
            <RefreshCw size={12} style={{ animation: isLoading ? 'spin 1s linear infinite' : 'none' }} />
          </Button>

          <Button size="sm" onClick={() => handleExport('csv')} disabled={!!exporting}>
            <Download size={12} style={{ marginRight: '6px' }} /> 
            {exporting === 'csv' ? 'Exporting...' : 'Export CSV'}
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--sp-4)' }}>
        {/* Revenue Card */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <span style={cardTitleStyle}>Estimated Revenue</span>
            <div style={{ ...iconContainerStyle, color: 'var(--primary-color)' }}><DollarSign size={16} /></div>
          </div>
          <h2 style={cardValueStyle}>
            {isLoading ? '...' : `$${analytics?.revenue.toLocaleString()}`}
          </h2>
          <div style={trendStyle}>
            <TrendingUp size={12} color="var(--status-success)" />
            <span style={{ color: 'var(--status-success)', fontWeight: 'bold' }}>+12.4%</span>
            <span style={{ color: 'var(--text-muted)' }}>vs last period</span>
          </div>
        </div>

        {/* Orders Card */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <span style={cardTitleStyle}>Purchase Orders</span>
            <div style={{ ...iconContainerStyle, color: 'var(--status-success)' }}><ShoppingCart size={16} /></div>
          </div>
          <h2 style={cardValueStyle}>
            {isLoading ? '...' : analytics?.salesCount.toLocaleString()}
          </h2>
          <div style={trendStyle}>
            <TrendingUp size={12} color="var(--status-success)" />
            <span style={{ color: 'var(--status-success)', fontWeight: 'bold' }}>+8.2%</span>
            <span style={{ color: 'var(--text-muted)' }}>vs last period</span>
          </div>
        </div>

        {/* Conversion Card */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <span style={cardTitleStyle}>Conversion Rate</span>
            <div style={{ ...iconContainerStyle, color: '#F59E0B' }}><Percent size={16} /></div>
          </div>
          <h2 style={cardValueStyle}>
            {isLoading ? '...' : `${analytics?.conversionRate}%`}
          </h2>
          <div style={trendStyle}>
            <TrendingDown size={12} color="var(--status-error)" />
            <span style={{ color: 'var(--status-error)', fontWeight: 'bold' }}>-0.5%</span>
            <span style={{ color: 'var(--text-muted)' }}>vs last period</span>
          </div>
        </div>

        {/* Catalog Items Card */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <span style={cardTitleStyle}>Active Listings</span>
            <div style={{ ...iconContainerStyle, color: '#8494FF' }}><Users size={16} /></div>
          </div>
          <h2 style={cardValueStyle}>
            {productsCount}
          </h2>
          <div style={trendStyle}>
            <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>{couponsCount} active coupons</span>
            <span style={{ color: 'var(--text-muted)' }}>available</span>
          </div>
        </div>
      </div>

      {/* Main Charts & Visualizations */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--sp-6)', alignItems: 'start' }}>
        
        {/* Sales Performance Chart Card */}
        <div style={sectionCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-4)' }}>
            <div>
              <h3 style={sectionTitleStyle}>Sales Progression</h3>
              <p style={sectionSubtitleStyle}>Visualizing invoice patterns across the selected timeline.</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-secondary)' }}>
              <Calendar size={12} /> Live stream: updated 1m ago
            </div>
          </div>

          {/* SVG Line Graph */}
          <div style={{ height: '240px', width: '100%', position: 'relative', marginTop: 'var(--sp-6)' }}>
            {isLoading ? (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>
                Recalculating analytics...
              </div>
            ) : (
              <>
                <svg viewBox="0 0 500 200" width="100%" height="100%" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Grid Lines */}
                  <line x1="0" y1="50" x2="500" y2="50" stroke="var(--border-color)" strokeWidth="1" strokeDasharray="4,4" />
                  <line x1="0" y1="100" x2="500" y2="100" stroke="var(--border-color)" strokeWidth="1" strokeDasharray="4,4" />
                  <line x1="0" y1="150" x2="500" y2="150" stroke="var(--border-color)" strokeWidth="1" strokeDasharray="4,4" />

                  {/* Area */}
                  <path d={`M 20 200 L 20 ${180 - (analytics?.revenueTrend[0].value || 0) * 1.5} ${trendPath} L 500 200 Z`} fill="url(#chartGrad)" />
                  
                  {/* Line */}
                  <path d={`M 20 ${180 - (analytics?.revenueTrend[0].value || 0) * 1.5} ${trendPath}`} fill="none" stroke="var(--primary-color)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

                  {/* Dots */}
                  {analytics?.revenueTrend.map((t, idx) => (
                    <circle
                      key={idx}
                      cx={idx * 80 + 20}
                      cy={180 - (t.value * 1.5)}
                      r="4.5"
                      fill="var(--primary-color)"
                      stroke="var(--bg-primary)"
                      strokeWidth="2.5"
                      style={{ cursor: 'pointer' }}
                    />
                  ))}
                </svg>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--sp-2)', fontSize: '10px', color: 'var(--text-muted)' }}>
                  {analytics?.revenueTrend.map((t, idx) => (
                    <span key={idx} style={{ width: '80px', textAlign: 'center' }}>{t.label}</span>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Device Distribution Card */}
        <div style={sectionCardStyle}>
          <h3 style={sectionTitleStyle}>Acquisition Channels</h3>
          <p style={sectionSubtitleStyle}>Breakdown of purchase sessions by device profile.</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)', marginTop: 'var(--sp-6)' }}>
            {[
              { channel: 'Desktop Browser', percentage: 58, value: '$238,960', color: 'var(--primary-color)' },
              { channel: 'Mobile App', percentage: 32, value: '$131,840', color: '#10B981' },
              { channel: 'Tablet App', percentage: 7, value: '$28,840', color: '#F59E0B' },
              { channel: 'APIs & Integration', percentage: 3, value: '$12,360', color: '#8494FF' }
            ].map((item, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)' }}>
                  <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{item.channel}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{item.percentage}% ({item.value})</span>
                </div>
                <div style={{ height: '6px', width: '100%', backgroundColor: 'var(--bg-secondary)', borderRadius: '99px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${item.percentage}%`, backgroundColor: item.color, borderRadius: '99px' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Top Performing Categories Table */}
      <div style={sectionCardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-4)' }}>
          <div>
            <h3 style={sectionTitleStyle}>Department Revenue Share</h3>
            <p style={sectionSubtitleStyle}>List of top departments ranked by total marketplace sales volume.</p>
          </div>
          <Button size="sm" variant="secondary" onClick={() => handleExport('pdf')}>
            Export Department Report
          </Button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 'var(--fs-xs)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th style={thStyle}>Category</th>
                <th style={thStyle}>Sales Count</th>
                <th style={thStyle}>Revenue Volume</th>
                <th style={thStyle}>Avg Order Size</th>
                <th style={thStyle}>Performance Rate</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'Electronics & Haptics', sales: 430, revenue: '$105,350', avgSize: '$245', rate: 'High' },
                { name: 'Specialty Apparel & Gear', sales: 310, revenue: '$117,800', avgSize: '$380', rate: 'Excellent' },
                { name: 'Marketplace Subscriptions', sales: 85, revenue: '$25,500', avgSize: '$300', rate: 'Stable' },
                { name: 'Automotive Accessories', sales: 45, revenue: '$9,900', avgSize: '$220', rate: 'Normal' }
              ].map((row, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)', height: '48px' }}>
                  <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{row.name}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{row.sales} orders</td>
                  <td style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{row.revenue}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{row.avgSize}</td>
                  <td>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '99px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      backgroundColor: row.rate === 'Excellent' || row.rate === 'High' ? 'var(--status-success-light)' : 'var(--bg-tertiary)',
                      color: row.rate === 'Excellent' || row.rate === 'High' ? 'var(--status-success)' : 'var(--text-secondary)'
                    }}>
                      {row.rate}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Styles
const cardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-6)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sp-1)',
  boxShadow: 'var(--shadow-sm)'
};

const cardHeaderStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 'var(--sp-2)'
};

const cardTitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  fontWeight: 'var(--fw-semibold)',
  color: 'var(--text-muted)'
};

const iconContainerStyle: React.CSSProperties = {
  padding: '6px',
  backgroundColor: 'var(--bg-secondary)',
  borderRadius: '8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
};

const cardValueStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xl)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)',
  margin: 'var(--sp-1) 0'
};

const trendStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '10px'
};

const sectionCardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-6)',
  boxShadow: 'var(--shadow-sm)'
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-md)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)'
};

const sectionSubtitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-xs)',
  color: 'var(--text-secondary)'
};

const thStyle: React.CSSProperties = {
  padding: 'var(--sp-3) 0',
  color: 'var(--text-muted)',
  fontWeight: '600'
};
