'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Plus, Edit, Trash, LayoutGrid, CheckCircle } from 'lucide-react';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';

interface CMSBlockItem {
  key: string;
  type: string;
  payload: Record<string, any>;
}

export default function AdminCMSVendorPage() {
  const queryClient = useQueryClient();
  const [blocks, setBlocks] = useState<CMSBlockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBlock, setEditingBlock] = useState<CMSBlockItem | null>(null);
  const [blockPayloadText, setBlockPayloadText] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadBlocks = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/vendor/public/cms');
      if (res.ok) {
        const data = await res.json();
        setBlocks(data.blocks);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlocks();
  }, []);

  const handleEditClick = (block: CMSBlockItem) => {
    setEditingBlock(block);
    setBlockPayloadText(JSON.stringify(block.payload, null, 2));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlock) return;

    try {
      let parsedPayload = {};
      try {
        parsedPayload = JSON.parse(blockPayloadText);
      } catch (err) {
        alert('Invalid JSON format in block payload configuration.');
        return;
      }

      const res = await fetch('/api/vendor/public/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: editingBlock.key,
          type: editingBlock.type,
          payload: parsedPayload
        })
      });

      if (res.ok) {
        showToast(`CMS Block [${editingBlock.key}] updated successfully.`);
        setEditingBlock(null);
        loadBlocks();
      } else {
        alert('Failed to save CMS block content.');
      }
    } catch (error) {
      alert('Network error while saving block configurations.');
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', fontFamily: 'var(--font-family)', position: 'relative' }}>
      
      {/* Toast Alert */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: '#111827',
          color: '#FFFFFF',
          padding: '12px 20px',
          borderRadius: '8px',
          fontSize: '13px',
          fontWeight: 600,
          boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle size={16} style={{ color: '#16A34A' }} />
          {toast}
        </div>
      )}

      {/* Header */}
      <div>
        <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: 0 }}>
          Vendor Platform CMS Builder
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
          Manage all modular components and dynamic text payloads for the public Vendor Business Website.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 'var(--sp-6)', alignItems: 'start' }}>
        
        {/* Blocks List */}
        <div style={cardStyle}>
          <h3 style={cardTitleStyle}>Active Website Blocks</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
            {blocks.map((block) => (
              <div key={block.key} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-secondary)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <LayoutGrid size={18} style={{ color: 'var(--primary-color)' }} />
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{block.key}</strong>
                    <span style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>Block Type: {block.type}</span>
                  </div>
                </div>

                <Button size="sm" variant="secondary" onClick={() => handleEditClick(block)}>
                  Edit Payload
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Editor Form */}
        <div style={cardStyle}>
          <h3 style={cardTitleStyle}>
            {editingBlock ? `Edit Payload: ${editingBlock.key}` : 'Select a Block to Edit'}
          </h3>

          {editingBlock ? (
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <div>
                <label style={labelStyle}>Block Unique Key</label>
                <input type="text" value={editingBlock.key} disabled style={{ ...inputStyle, backgroundColor: 'var(--bg-secondary)' }} />
              </div>

              <div>
                <label style={labelStyle}>Component Type</label>
                <input type="text" value={editingBlock.type} disabled style={{ ...inputStyle, backgroundColor: 'var(--bg-secondary)' }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={labelStyle}>JSON Configuration Payload</label>
                <textarea
                  value={blockPayloadText}
                  onChange={(e) => setBlockPayloadText(e.target.value)}
                  rows={12}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <Button type="button" variant="secondary" onClick={() => setEditingBlock(null)}>
                  Cancel
                </Button>
                <Button type="submit">
                  <Save size={14} style={{ marginRight: '6px' }} /> Save Block Configuration
                </Button>
              </div>
            </form>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '24px 0 0 0', textAlign: 'center' }}>
              Click "Edit Payload" on any active block card in the left list panel to begin editing.
            </p>
          )}
        </div>

      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--sp-6)',
  boxShadow: 'var(--shadow-sm)'
};

const cardTitleStyle: React.CSSProperties = {
  fontSize: 'var(--fs-sm)',
  fontWeight: 'var(--fw-bold)',
  color: 'var(--text-primary)',
  margin: 0
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 700,
  color: 'var(--text-secondary)',
  marginBottom: '6px'
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-sm)',
  fontSize: '13px',
  outline: 'none',
  color: 'var(--text-primary)'
};
