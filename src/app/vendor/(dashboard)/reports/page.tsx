'use client';

import React, { useState, useEffect } from 'react';
import { FileText, Download } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Table from '@/components/ui/Table/Table';

interface ReportItem {
  id: string;
  title: string;
  range: string;
  format: string;
  generated: string;
  details: string;
}

export default function VendorReportsHub() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReports() {
      try {
        setLoading(true);
        const res = await fetch('/api/vendor/reports');
        if (res.ok) {
          const data = await res.json();
          setReports(data.reports || []);
        }
      } catch (err) {
        console.error('Failed to load reports:', err);
      } finally {
        setLoading(false);
      }
    }
    loadReports();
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
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
          Reports Export Center
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Generate financial records, export CSV inventories, and download audit sheets.
        </p>
      </div>

      {/* Main Reports list */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        <Table
          columns={[
            {
              header: 'Report Title',
              accessor: (row: ReportItem) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileText size={16} style={{ color: 'var(--primary-color)' }} />
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 'bold', fontSize: 'var(--fs-xs)' }}>{row.title}</span>
                    <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>{row.details}</span>
                  </div>
                </div>
              ),
              key: 'title'
            },
            { header: 'Date Coverage', accessor: 'range', key: 'range' },
            { header: 'File Formats', accessor: 'format', key: 'format' },
            { header: 'Generated At', accessor: 'generated', key: 'generated' },
            {
              header: 'Actions',
              accessor: (row: ReportItem) => (
                <Button size="sm" variant="secondary" onClick={() => alert(`Starting download for ${row.title}...\n\nData snippet:\n${row.details}`)} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Download size={12} /> Download Asset
                </Button>
              ),
              key: 'actions'
            }
          ]}
          data={reports}
        />
      </div>
    </div>
  );
}
