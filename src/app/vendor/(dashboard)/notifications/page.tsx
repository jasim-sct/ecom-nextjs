'use client';

import React, { useState, useEffect } from 'react';
import { Bell, ShieldAlert, ShoppingBag } from 'lucide-react';
import Button from '@/components/ui/Button/Button';

interface NotificationItem {
  id: string;
  type: string;
  message: string;
  read: boolean;
  time: string;
}

export default function VendorNotificationsCenter() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/vendor/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch('/api/vendor/notifications', {
        method: 'POST'
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error('Failed to mark read:', error);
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
    <div style={{ maxWidth: '680px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', fontFamily: 'var(--font-family)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 'var(--fs-2xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', margin: 0 }}>
            Notifications
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)' }}>
            Stay updated with real-time order alerts, stock warnings, and policy notices.
          </p>
        </div>
        <Button size="sm" onClick={handleMarkAllRead}>Mark all read</Button>
      </div>

      {/* Notifications stack */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
        {notifications.map((not) => (
          <div key={not.id} style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--sp-4)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--sp-4)'
          }}>
            {/* Read/unread state dot */}
            <div style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: not.read ? 'transparent' : 'var(--primary-color)'
            }} />

            {/* Icon representation */}
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'var(--bg-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-secondary)'
            }}>
              {not.type === 'ORDER' ? <ShoppingBag size={14} /> : not.type === 'STOCK' ? <ShieldAlert size={14} style={{ color: 'var(--status-warning)' }} /> : <Bell size={14} />}
            </div>

            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-primary)', margin: 0, fontWeight: not.read ? 'normal' : 'bold' }}>
                {not.message}
              </p>
              <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>{not.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
