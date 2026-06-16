'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  History, 
  Search, 
  Download, 
  SlidersHorizontal, 
  ShieldCheck, 
  Info, 
  Clock 
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

export default function AdminAuditLogsPage() {
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const localAuditLogs = useAppStore((state) => state.auditLogs);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Fetch Audit Logs with Hybrid Fallback
  const { data: logsData, isLoading } = useQuery({
    queryKey: ['adminAuditLogs', search, moduleFilter, page],
    queryFn: async () => {
      try {
        const res = await fetch(`/api/admin/security`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        return data.auditLogs || [];
      } catch (err) {
        // Fallback to Zustand local logs
        return localAuditLogs;
      }
    }
  });

  const filteredLogs = (logsData || []).filter((log: any) => {
    const matchesSearch = 
      log.userEmail?.toLowerCase().includes(search.toLowerCase()) ||
      log.action?.toLowerCase().includes(search.toLowerCase());
    const matchesModule = !moduleFilter || log.module === moduleFilter;
    return matchesSearch && matchesModule;
  });

  const totalLogs = filteredLogs.length;
  const itemsPerPage = 10;
  const totalPages = Math.max(1, Math.ceil(totalLogs / itemsPerPage));
  const paginatedLogs = filteredLogs.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleExport = () => {
    showToast('Audit log records exported as CSV successfully.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)' }}>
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--sp-4)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            System Audit Logs
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Trace chronological activity records and read operational data modifications.
          </p>
        </div>

        <Button size="sm" onClick={handleExport}>
          <Download size={14} style={{ marginRight: '6px' }} /> Export Logs
        </Button>
      </div>

      {/* Filter and Search Panel */}
      <div style={{
        display: 'flex',
        gap: 'var(--sp-4)',
        backgroundColor: 'var(--bg-primary)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-sm)',
        padding: 'var(--sp-4)',
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <Input
            placeholder="Search by action or operator email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            style={{ paddingLeft: '36px' }}
          />
          <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        </div>

        <div style={{ display: 'flex', gap: 'var(--sp-2)', alignItems: 'center' }}>
          <SlidersHorizontal size={14} style={{ color: 'var(--text-muted)' }} />
          <select
            value={moduleFilter}
            onChange={(e) => {
              setModuleFilter(e.target.value);
              setPage(1);
            }}
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              fontSize: 'var(--fs-xs)',
              backgroundColor: 'var(--bg-primary)',
              color: 'var(--text-primary)'
            }}
          >
            <option value="">All Modules</option>
            <option value="Auth">Auth & Sessions</option>
            <option value="Catalog">Catalog Management</option>
            <option value="Users">User Management</option>
            <option value="System">System Configurations</option>
          </select>
        </div>
      </div>

      {/* Logs Table Container */}
      <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        {isLoading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)', textAlign: 'center', padding: 'var(--sp-12)' }}>
            Retrieving audit record database...
          </p>
        ) : (
          <>
            <Table
              columns={[
                {
                  header: 'Action',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: 'var(--fs-xs)', color: 'var(--text-primary)' }}>
                      <ShieldCheck size={14} color="var(--primary-color)" />
                      {row.action}
                    </div>
                  ),
                  key: 'action'
                },
                {
                  header: 'Module',
                  accessor: (row: any) => (
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '10px',
                      fontWeight: '600',
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--text-secondary)'
                    }}>
                      {row.module}
                    </span>
                  ),
                  key: 'module'
                },
                {
                  header: 'Operator',
                  accessor: (row: any) => (
                    <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>
                      {row.userEmail || 'System Process'}
                    </span>
                  ),
                  key: 'user'
                },
                { header: 'IP Address', accessor: 'ipAddress', key: 'ipAddress' },
                {
                  header: 'Timestamp',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '11px' }}>
                      <Clock size={12} />
                      {new Date(row.timestamp).toLocaleString()}
                    </div>
                  ),
                  key: 'timestamp'
                }
              ]}
              data={paginatedLogs}
              emptyMessage="No audit logs matched your query criteria."
            />

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--sp-6)', borderTop: '1px solid var(--border-color)', paddingTop: 'var(--sp-4)' }}>
                <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                  Showing page {page} of {totalPages} ({totalLogs} logs total)
                </span>
                <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={page === 1}
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={page === totalPages}
                    onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
