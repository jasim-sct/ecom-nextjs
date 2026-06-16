'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash, FileText, Save } from 'lucide-react';
import { useAppStore, MockCMSPage } from '@/store/appStore';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

export default function AdminCMSPagesPage() {
  const queryClient = useQueryClient();
  const cmsPagesStore = useAppStore((state) => state.cmsPages);
  const addCMSPage = useAppStore((state) => state.addCMSPage);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [content, setContent] = useState('');
  const [published, setPublished] = useState(false);
  const [editingPage, setEditingPage] = useState<MockCMSPage | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Fetch CMS Pages with Hybrid Fallback
  const { data: pagesData, isLoading } = useQuery({
    queryKey: ['adminCMSPagesList'],
    queryFn: async () => {
      try {
        const res = await fetch('/api/admin/cms');
        if (!res.ok) throw new Error();
        const data = await res.json();
        return data.pages || [];
      } catch (err) {
        return cmsPagesStore;
      }
    }
  });

  const handleEditClick = (page: MockCMSPage) => {
    setEditingPage(page);
    setTitle(page.title);
    setSlug(page.slug);
    setContent(page.content);
    setPublished(page.published);
  };

  const handleCancelEdit = () => {
    setEditingPage(null);
    setTitle('');
    setSlug('');
    setContent('');
    setPublished(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !slug || !content) return;

    if (editingPage) {
      // Edit mode
      useAppStore.setState((state) => ({
        cmsPages: state.cmsPages.map((p) => (p.slug === editingPage.slug ? { title, slug, content, published } : p))
      }));
      showToast('Static page changes saved successfully.');
      handleCancelEdit();
    } else {
      // Create mode
      addCMSPage({ title, slug, content, published });
      showToast('New static page created and added to registry.');
      setTitle('');
      setSlug('');
      setContent('');
      setPublished(false);
    }
    queryClient.invalidateQueries({ queryKey: ['adminCMSPagesList'] });
  };

  const handleDelete = (pageSlug: string) => {
    if (!confirm('Are you sure you want to permanently delete this CMS page?')) return;
    useAppStore.setState((state) => ({
      cmsPages: state.cmsPages.filter((p) => p.slug !== pageSlug)
    }));
    showToast('CMS page content permanently deleted.');
    queryClient.invalidateQueries({ queryKey: ['adminCMSPagesList'] });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', position: 'relative' }}>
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

      {/* Title */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
          CMS Pages Editor
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Publish static website documents, policy agreements, and customize customer help directories.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 'var(--sp-6)', alignItems: 'start', flexWrap: 'wrap' }}>
        
        {/* Pages Table */}
        <div style={sectionCardStyle}>
          <h3 style={sectionTitleStyle}>Registered Static Pages</h3>
          {isLoading ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)' }}>Reading CMS directory...</p>
          ) : (
            <Table
              columns={[
                {
                  header: 'Title',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: 'var(--fs-xs)', color: 'var(--text-primary)' }}>
                      <FileText size={14} color="var(--primary-color)" />
                      {row.title}
                    </div>
                  ),
                  key: 'title'
                },
                { header: 'Slug', accessor: 'slug', key: 'slug' },
                {
                  header: 'Status',
                  accessor: (row: any) => (
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '99px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      backgroundColor: row.published ? 'var(--status-success-light)' : 'var(--status-warning-light)',
                      color: row.published ? 'var(--status-success)' : 'var(--status-warning)'
                    }}>
                      {row.published ? 'PUBLISHED' : 'DRAFT'}
                    </span>
                  ),
                  key: 'published'
                },
                {
                  header: 'Actions',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleEditClick(row)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDelete(row.slug)}
                      >
                        Delete
                      </Button>
                    </div>
                  ),
                  key: 'actions'
                }
              ]}
              data={pagesData || []}
              emptyMessage="No static CMS pages registered."
            />
          )}
        </div>

        {/* Editor Form */}
        <div style={sectionCardStyle}>
          <h3 style={sectionTitleStyle}>
            {editingPage ? `Modify Page: ${editingPage.title}` : 'Build New Static Page'}
          </h3>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)', marginTop: 'var(--sp-4)' }}>
            <Input
              label="Page Title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!editingPage) {
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
                }
              }}
              placeholder="e.g. Terms of Service"
              required
            />

            <Input
              label="URL Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g. terms-of-service"
              required
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Page Content (HTML/Markdown)</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={8}
                placeholder="Write page content here..."
                required
                style={{
                  width: '100%',
                  padding: 'var(--sp-2) var(--sp-3)',
                  fontSize: 'var(--fs-xs)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  fontFamily: 'monospace',
                  outline: 'none'
                }}
              />
            </div>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px 0' }}>
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
              />
              <span>Publish page immediately</span>
            </label>

            <div style={{ display: 'flex', gap: 'var(--sp-2)', justifyContent: 'flex-end' }}>
              {editingPage && (
                <Button type="button" variant="secondary" onClick={handleCancelEdit}>
                  Cancel
                </Button>
              )}
              <Button type="submit">
                <Save size={14} style={{ marginRight: '6px' }} /> {editingPage ? 'Save Changes' : 'Create Page'}
              </Button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}

const sectionCardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-6)',
  boxShadow: 'var(--shadow-sm)'
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)'
};
