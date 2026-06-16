'use client';

import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';
import Table from '@/components/ui/Table/Table';

interface CampaignItem {
  id: string;
  name: string;
  discountPercent: number;
  appliesTo: string;
  active: boolean;
  start: string;
  end: string;
}

export default function VendorDiscountsCampaigns() {
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    discountPercent: '10',
    appliesTo: 'All Electronics',
    start: '2026-06-16',
    end: '2026-12-31'
  });

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/vendor/discounts');
      if (res.ok) {
        const data = await res.json();
        setCampaigns(data.campaigns);
      }
    } catch (error) {
      console.error('Failed to load campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return;

    try {
      const res = await fetch('/api/vendor/discounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          discountPercent: Number(form.discountPercent),
          appliesTo: form.appliesTo,
          start: form.start,
          end: form.end
        })
      });

      if (res.ok) {
        const data = await res.json();
        setCampaigns(prev => [...prev, data.campaign]);
        alert('Global discount rule created successfully!');
        setForm({ name: '', discountPercent: '10', appliesTo: 'All Electronics', start: '2026-06-16', end: '2026-12-31' });
        setCreatorOpen(false);
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to create campaign');
      }
    } catch (error) {
      alert('Network error during campaign registration');
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const campaign = campaigns.find(c => c.id === id);
      if (!campaign) return;

      const res = await fetch(`/api/vendor/discounts`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          active: !campaign.active
        })
      });

      if (res.ok) {
        setCampaigns(prev => prev.map(c => c.id === id ? { ...c, active: !c.active } : c));
      } else {
        alert('Failed to update campaign status');
      }
    } catch (error) {
      alert('Network error during status toggle');
    }
  };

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
            Discount Campaigns
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Establish global discount schedules, select targeted categories, and activate seasonal promotions.
          </p>
        </div>
        <Button onClick={() => setCreatorOpen(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={16} /> Create Campaign
        </Button>
      </div>

      {/* Main Table */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-6)', boxShadow: 'var(--shadow-sm)' }}>
        <Table
          columns={[
            {
              header: 'Campaign Name',
              accessor: (row: CampaignItem) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: 'bold', fontSize: 'var(--fs-xs)' }}>{row.name}</span>
                  <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>Target: {row.appliesTo}</span>
                </div>
              ),
              key: 'name'
            },
            { header: 'Discount (%)', accessor: (row: CampaignItem) => `${row.discountPercent}% Off`, key: 'pct' },
            { header: 'Start Date', accessor: 'start', key: 'start' },
            { header: 'End Date', accessor: 'end', key: 'end' },
            {
              header: 'Campaign Status',
              accessor: (row: CampaignItem) => (
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '99px',
                  fontSize: '9px',
                  fontWeight: 'bold',
                  backgroundColor: row.active ? 'var(--status-success-light)' : 'var(--border-color)',
                  color: row.active ? 'var(--status-success)' : 'var(--text-muted)'
                }}>
                  {row.active ? 'ACTIVE' : 'INACTIVE'}
                </span>
              ),
              key: 'status'
            },
            {
              header: 'Actions',
              accessor: (row: CampaignItem) => (
                <Button size="sm" variant="secondary" onClick={() => handleToggle(row.id)}>
                  {row.active ? 'Deactivate' : 'Activate'}
                </Button>
              ),
              key: 'actions'
            }
          ]}
          data={campaigns}
        />
      </div>

      {/* Modal drawer */}
      {creatorOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(18, 18, 23, 0.4)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 200
        }} onClick={() => setCreatorOpen(false)}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-xl)',
            width: '100%',
            maxWidth: '420px',
            padding: 'var(--sp-6)'
          }} onClick={(e) => e.stopPropagation()}>
            <h4 style={{ margin: '0 0 var(--sp-4) 0', fontSize: 'var(--fs-sm)', fontWeight: 'bold' }}>Create Discount Campaign</h4>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
              <Input
                label="Campaign Name"
                placeholder="e.g. Winter Holiday Sale"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />

              <Input
                label="Discount Ratio (%)"
                type="number"
                value={form.discountPercent}
                onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
                required
              />

              <Input
                label="Applies To (Target)"
                placeholder="e.g. All Electronics"
                value={form.appliesTo}
                onChange={(e) => setForm({ ...form, appliesTo: e.target.value })}
                required
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
                <Input
                  label="Start Date"
                  type="date"
                  value={form.start}
                  onChange={(e) => setForm({ ...form, start: e.target.value })}
                />
                <Input
                  label="End Date"
                  type="date"
                  value={form.end}
                  onChange={(e) => setForm({ ...form, end: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-2)', marginTop: 'var(--sp-2)' }}>
                <Button variant="secondary" onClick={() => setCreatorOpen(false)}>Cancel</Button>
                <Button type="submit">Publish Campaign</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
