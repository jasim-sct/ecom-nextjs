'use client';

import React, { useState, useEffect } from 'react';
import { Image, Upload, Link as LinkIcon, Trash2 } from 'lucide-react';
import Button from '@/components/ui/Button/Button';

interface MediaItem {
  id: string;
  name: string;
  url: string;
  size: string;
  resolution: string;
  type: string;
}

export default function VendorMediaLibrary() {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMedia() {
      try {
        setLoading(true);
        const res = await fetch('/api/vendor/media');
        if (res.ok) {
          const data = await res.json();
          setMediaItems(data.mediaItems || []);
        }
      } catch (err) {
        console.error('Failed to load media assets:', err);
      } finally {
        setLoading(false);
      }
    }
    loadMedia();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      
      let base64 = '';
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = async () => {
          base64 = reader.result as string;
          await submitFile(file, base64);
        };
        reader.readAsDataURL(file);
      } else {
        await submitFile(file);
      }
    }
  };

  const submitFile = async (file: File, base64?: string) => {
    try {
      const res = await fetch('/api/vendor/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          size: file.size,
          base64
        })
      });

      if (res.ok) {
        const data = await res.json();
        setMediaItems(prev => [data.mediaItem, ...prev]);
        alert('Asset uploaded successfully!');
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to upload asset');
      }
    } catch (err) {
      alert('Network error during file upload');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/vendor/media?id=${id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        setMediaItems(prev => prev.filter(m => m.id !== id));
      } else {
        alert('Failed to delete asset');
      }
    } catch (err) {
      alert('Network error during asset deletion');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', padding: 'var(--sp-4)', fontFamily: 'var(--font-family)' }}>
        <div style={{ height: '32px', width: '240px', backgroundColor: '#E9EBF0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
        <div style={{ height: '300px', backgroundColor: '#E9EBF0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', fontFamily: 'var(--font-family)' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--sp-4)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: 0 }}>
            Media & File Asset Library
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Manage product images, dimensions diagrams, and technical specification brochures.
          </p>
        </div>
        <div style={{ position: 'relative' }}>
          <Button style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Upload size={14} /> Upload Media Asset
          </Button>
          <input
            type="file"
            onChange={handleUpload}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0, cursor: 'pointer' }}
          />
        </div>
      </div>

      {/* Grid of files */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: 'var(--sp-6)'
      }}>
        {mediaItems.map((item) => (
          <div key={item.id} style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--sp-4)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--sp-3)',
            position: 'relative'
          }}>
            {/* Visual preview */}
            <div style={{
              height: '110px',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '42px',
              border: '1px solid var(--border-color)',
              color: 'var(--primary-color)',
              overflow: 'hidden'
            }}>
              {item.type.includes('pdf') ? (
                '📄'
              ) : (
                <img src={item.url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }} />
              )}
            </div>

            {/* Info details */}
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.name}
              </span>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                {item.size} • {item.resolution}
              </span>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: 'var(--sp-2)' }}>
              <Button size="sm" variant="ghost" onClick={() => {
                navigator.clipboard.writeText(item.url);
                alert('Asset CDN URL copied to clipboard!');
              }} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <LinkIcon size={12} /> Copy Link
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleDelete(item.id)} style={{ color: 'var(--status-error)' }}>
                <Trash2 size={12} />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
