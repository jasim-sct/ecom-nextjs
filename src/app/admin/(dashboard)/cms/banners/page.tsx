'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Image as ImageIcon, Plus, Trash, ToggleLeft, ToggleRight, Save, Smartphone, Monitor } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

interface BannerItem {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl: string;
  device: 'all' | 'desktop' | 'mobile';
  active: boolean;
}

export default function AdminCMSBannersPage() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [bannersList, setBannersList] = useState<BannerItem[]>([
    { id: 'b1', title: 'Summer Hype Clearance Event', imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e', linkUrl: '/collections/summer-deals', device: 'all', active: true },
    { id: 'b2', title: 'Cybernetic Tech Drop', imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475', linkUrl: '/collections/electronics', device: 'desktop', active: true },
    { id: 'b3', title: 'Mobile App Launch Promo', imageUrl: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c', linkUrl: '/pages/mobile-app', device: 'mobile', active: false }
  ]);

  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [device, setDevice] = useState<'all' | 'desktop' | 'mobile'>('all');
  const [active, setActive] = useState(true);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleToggleActive = (id: string) => {
    setBannersList((prev) =>
      prev.map((b) => (b.id === id ? { ...b, active: !b.active } : b))
    );
    showToast('Banner active state updated.');
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this promo banner?')) return;
    setBannersList((prev) => prev.filter((b) => b.id !== id));
    showToast('Promo banner deleted from registry.');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !imageUrl) return;

    const newBanner: BannerItem = {
      id: `banner_${Date.now()}`,
      title,
      imageUrl,
      linkUrl,
      device,
      active
    };

    setBannersList((prev) => [newBanner, ...prev]);
    showToast('New marketing banner registered successfully.');
    setTitle('');
    setImageUrl('');
    setLinkUrl('');
    setDevice('all');
    setActive(true);
  };

  const { data: banners } = useQuery({
    queryKey: ['adminBannersData', bannersList],
    queryFn: () => bannersList
  });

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

      {/* Header */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
          Marketing Banners Slider Manager
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Configure homepage hero sliders, assign target redirect paths, and adjust mobile responsive assets.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 'var(--sp-6)', alignItems: 'start', flexWrap: 'wrap' }}>
        
        {/* Banners List */}
        <div style={sectionCardStyle}>
          <h3 style={sectionTitleStyle}>Live Banner Assets</h3>
          <div style={{ marginTop: 'var(--sp-4)' }}>
            <Table
              columns={[
                {
                  header: 'Banner Name',
                  accessor: (row: any) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
                      <div style={{
                        width: '40px',
                        height: '30px',
                        borderRadius: '4px',
                        backgroundColor: 'var(--bg-secondary)',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundImage: `url(${row.imageUrl})`
                      }} />
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: 'var(--fs-xs)' }}>{row.title}</span>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Redirect: {row.linkUrl || 'None'}</span>
                      </div>
                    </div>
                  ),
                  key: 'title'
                },
                {
                  header: 'Device View',
                  accessor: (row: any) => (
                    <span style={{ fontSize: '10px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)' }}>
                      {row.device === 'desktop' && <Monitor size={12} />}
                      {row.device === 'mobile' && <Smartphone size={12} />}
                      {row.device.toUpperCase()}
                    </span>
                  ),
                  key: 'device'
                },
                {
                  header: 'Status',
                  accessor: (row: any) => (
                    <button
                      onClick={() => handleToggleActive(row.id)}
                      style={{ border: 0, backgroundColor: 'transparent', cursor: 'pointer', color: row.active ? 'var(--status-success)' : 'var(--text-muted)' }}
                    >
                      {row.active ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                    </button>
                  ),
                  key: 'active'
                },
                {
                  header: 'Actions',
                  accessor: (row: any) => (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDelete(row.id)}
                    >
                      <Trash size={12} />
                    </Button>
                  ),
                  key: 'actions'
                }
              ]}
              data={banners || []}
              emptyMessage="No active promo banners registered."
            />
          </div>
        </div>

        {/* Create Form */}
        <div style={sectionCardStyle}>
          <h3 style={sectionTitleStyle}>Register Promo Slider Banner</h3>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)', marginTop: 'var(--sp-4)' }}>
            <Input
              label="Banner Title / Event Name"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Black Friday Special Deals"
              required
            />

            <Input
              label="Banner Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              required
            />

            <Input
              label="Target Redirect Link URL"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="e.g. /collections/clearance"
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Responsive Device View Target</label>
              <select
                value={device}
                onChange={(e: any) => setDevice(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  fontSize: 'var(--fs-xs)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)'
                }}
              >
                <option value="all">Universal (All Devices)</option>
                <option value="desktop">Desktop Display Only</option>
                <option value="mobile">Mobile Display Only</option>
              </select>
            </div>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px 0' }}>
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
              />
              <span>Activate banner slider immediately</span>
            </label>

            <Button type="submit">
              <Plus size={14} style={{ marginRight: '6px' }} /> Save Banner Asset
            </Button>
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
