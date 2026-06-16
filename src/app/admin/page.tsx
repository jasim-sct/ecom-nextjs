'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/appStore';

export default function AdminRootPage() {
  const router = useRouter();
  const user = useAppStore((state) => state.user);

  useEffect(() => {
    if (user && user.role?.toLowerCase().includes('admin')) {
      router.push('/admin/dashboard');
    } else {
      router.push('/admin/login');
    }
  }, [user, router]);

  return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-secondary)' }}>
      <p style={{ color: 'var(--text-secondary)' }}>Redirecting to secure terminal...</p>
    </div>
  );
}
