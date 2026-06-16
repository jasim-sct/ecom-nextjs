'use client';

import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAppStore } from '@/store/appStore';

function SessionInitializer() {
  const setUser = useAppStore((state) => state.setUser);
  const setTheme = useAppStore((state) => state.setTheme);
  const setSessionInitialized = useAppStore((state) => state.setSessionInitialized);

  useEffect(() => {
    const initSession = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const result = await res.json();
          setUser({
            id: result.user.id,
            email: result.user.email,
            username: result.user.username,
            role: result.user.role,
            profile: result.user.profile,
            settings: result.user.settings || { theme: 'light', emailNotifications: true, mfaEnabled: false },
            permissions: result.user.permissions || [],
          });
          if (result.user.settings?.theme) {
            setTheme(result.user.settings.theme);
          }

          // Fetch real backend cart
          const cartRes = await fetch('/api/orders/cart');
          if (cartRes.ok) {
            const cartData = await cartRes.json();
            const mappedCart = cartData.items.map((i: any) => ({
              variantId: i.variantId,
              quantity: i.quantity,
              product: {
                id: i.variantId,
                name: i.product?.name || 'Unknown',
                slug: i.product?.slug || 'unknown',
                description: '',
                brand: i.product?.brandName || 'Unknown',
                category: 'Apparel',
                price: i.price || 0,
                sku: i.sku || '',
                rating: 4.5,
                image: 'electronics',
                approvalStatus: 'APPROVED'
              }
            }));
            useAppStore.getState().setCart(mappedCart);
          }
        }
      } catch (e) {
        console.error('Session initialization error:', e);
      } finally {
        setSessionInitialized(true);
      }
    };
    initSession();
  }, [setUser, setTheme, setSessionInitialized]);

  return null;
}

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  // Prevent query client instantiation on every render during SSR
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes cache refresh default
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <SessionInitializer />
      {children}
    </QueryClientProvider>
  );
}
