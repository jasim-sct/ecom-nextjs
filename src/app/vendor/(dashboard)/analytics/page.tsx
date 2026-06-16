'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';
import Button from '@/components/ui/Button/Button';

interface StatItem {
  label: string;
  value: string;
  change: string;
  desc: string;
}

export default function VendorAnalyticsDashboard() {
  const [stats, setStats] = useState<StatItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        setLoading(true);
        const res = await fetch('/api/vendor/analytics');
        if (res.ok) {
          const data = await res.json();
          setStats(data.stats);
        }
      } catch (err) {
        console.error('Failed to load analytics stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', padding: 'var(--sp-4)', fontFamily: 'var(--font-family)' }}>
        <div style={{ height: '32px', width: '240px', backgroundColor: '#E9EBF0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
        <div style={{ height: '200px', backgroundColor: '#E9EBF0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', fontFamily: 'var(--font-family)' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: 0 }}>
            Analytics Insights
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Deep-dive performance telemetry, conversion statistics, and custom intervals.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
          <Button variant="secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={14} /> Date range: Last 30 Days <ChevronDown size={12} />
          </Button>
        </div>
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
            boxShadow: 'var(--shadow-sm)'
          }}>
            <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>{stat.label}</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '4px' }}>
              <h3 style={{ fontSize: 'var(--fs-lg)', fontWeight: 'bold', margin: 0 }}>{stat.value}</h3>
              <span style={{ fontSize: '10px', color: 'var(--status-success)', fontWeight: 'bold' }}>{stat.change}</span>
            </div>
            <p style={{ fontSize: '10px', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>{stat.desc}</p>
          </div>
        ))}
      </div>

      {/* Area charts and graphics panels */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 'var(--sp-6)' }}>
        {/* Revenue conversion timeline */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
          <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'bold', margin: '0 0 var(--sp-4) 0' }}>Daily Conversion Performance</h4>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'end',
            height: '180px',
            borderBottom: '1px solid var(--border-color)',
            paddingTop: '20px'
          }}>
            {[
              { day: 'W1', val: '60px' },
              { day: 'W2', val: '90px' },
              { day: 'W3', val: '120px' },
              { day: 'W4', val: '80px' },
              { day: 'W5', val: '150px' },
              { day: 'W6', val: '110px' }
            ].map((bar, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <div style={{
                  width: '40%',
                  height: bar.val,
                  backgroundColor: 'var(--primary-light)',
                  borderRadius: '4px 4px 0 0'
                }} />
                <span style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '8px' }}>{bar.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Share donut mock */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          <h4 style={{ fontSize: 'var(--fs-sm)', fontWeight: 'bold', margin: 0 }}>Category Sales Weight</h4>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '140px' }}>
            <div style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              border: '12px solid var(--primary-muted)',
              borderTopColor: 'var(--primary-color)',
              borderRightColor: 'var(--primary-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '11px',
              fontWeight: 'bold'
            }}>
              72% Elec
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Electronics</span> <strong>72%</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Apparel</span> <strong>18%</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Others</span> <strong>10%</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}
