'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { 
  TrendingUp, 
  Package, 
  Sliders, 
  ShoppingBag, 
  Star, 
  Settings, 
  Search, 
  Bell, 
  User, 
  LogOut, 
  ChevronLeft, 
  ChevronRight, 
  Menu, 
  Tag, 
  Users, 
  Image, 
  MessageSquare, 
  FileText, 
  Percent, 
  Store, 
  Sparkles,
  Command,
  Heart,
  Plus
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';

export default function VendorDashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAppStore((state) => state.user);
  const setUser = useAppStore((state) => state.setUser);
  
  // Navigation Sidebar states
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [favorites, setFavorites] = useState<string[]>(['/vendor/dashboard', '/vendor/products']);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Keyboard shortcut listener for Command Palette (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!user || !['Super Admin', 'Admin', 'Seller'].includes(user.role)) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        fontFamily: 'var(--font-family)',
        backgroundColor: '#FFFFFF',
        color: 'var(--text-primary)',
        padding: 'var(--sp-6)',
        textAlign: 'center'
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: 'var(--status-error-light)',
          color: 'var(--status-error)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
          marginBottom: 'var(--sp-4)'
        }}>
          ⚠️
        </div>
        <h2 style={{ fontSize: 'var(--fs-lg)', fontWeight: 'var(--fw-bold)' }}>Access Restricted</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--fs-sm)', maxWidth: '380px', marginTop: 'var(--sp-2)', marginBottom: 'var(--sp-6)' }}>
          To view the Vendor Management Console, please log in with a Seller or Administrator account.
        </p>
        <Button onClick={() => router.push('/vendor/login')}>
          Sign In to Vendor Console
        </Button>
      </div>
    );
  }

  const navItems = [
    { label: 'Dashboard', path: '/vendor/dashboard', icon: <TrendingUp size={16} /> },
    { label: 'Store Profile', path: '/vendor/store', icon: <Store size={16} /> },
    { label: 'Products', path: '/vendor/products', icon: <Package size={16} /> },
    { label: 'Categories', path: '/vendor/categories', icon: <Tag size={16} /> },
    { label: 'Inventory Manager', path: '/vendor/inventory', icon: <Sliders size={16} /> },
    { label: 'Orders Queue', path: '/vendor/orders', icon: <ShoppingBag size={16} /> },
    { label: 'Customers', path: '/vendor/customers', icon: <Users size={16} /> },
    { label: 'Reviews Moderate', path: '/vendor/reviews', icon: <Star size={16} /> },
    { label: 'Coupons Builder', path: '/vendor/coupons', icon: <Percent size={16} /> },
    { label: 'Discount Campaigns', path: '/vendor/discounts', icon: <Percent size={16} /> },
    { label: 'Analytics Insights', path: '/vendor/analytics', icon: <TrendingUp size={16} /> },
    { label: 'Reports Hub', path: '/vendor/reports', icon: <FileText size={16} /> },
    { label: 'Notifications', path: '/vendor/notifications', icon: <Bell size={16} /> },
    { label: 'Messages Chat', path: '/vendor/messages', icon: <MessageSquare size={16} /> },
    { label: 'Media Library', path: '/vendor/media-library', icon: <Image size={16} /> },
    { label: 'Console Settings', path: '/vendor/settings', icon: <Settings size={16} /> },
  ];

  const filteredNavItems = navItems.filter(item => 
    item.label.toLowerCase().includes(navSearch.toLowerCase())
  );

  const toggleFavorite = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(path) ? prev.filter(p => p !== path) : [...prev, path]
    );
  };

  const handleLogout = () => {
    setUser(null);
    router.push('/vendor/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'var(--font-family)', backgroundColor: '#FFFFFF' }}>
      
      {/* SIDEBAR PANEL */}
      <aside style={{
        width: isCollapsed ? '70px' : '260px',
        backgroundColor: '#FFFFFF',
        borderRight: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100vh',
        transition: 'width var(--transition-normal)',
        zIndex: 100
      }}>
        {/* Header Block */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          padding: 'var(--sp-4)',
          borderBottom: '1px solid var(--border-color)',
          minHeight: '64px'
        }}>
          {!isCollapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
              <span style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'var(--primary-color)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '18px'
              }}>🏬</span>
              <span style={{ fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-sm)', color: 'var(--text-primary)' }}>
                Vendor Hub
              </span>
            </div>
          )}
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            style={{
              background: 'none',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-xs)',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            aria-label="Toggle Sidebar"
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Search Navigation (Only when not collapsed) */}
        {!isCollapsed && (
          <div style={{ padding: 'var(--sp-3)', borderBottom: '1px solid var(--border-color)' }}>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Quick search links..."
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 10px 6px 30px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  fontSize: 'var(--fs-xs)',
                  outline: 'none',
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)'
                }}
              />
              <Search size={12} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>
          </div>
        )}

        {/* Favorites Links */}
        {!isCollapsed && favorites.length > 0 && (
          <div style={{ padding: 'var(--sp-3) var(--sp-4) 0 var(--sp-4)' }}>
            <span style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Favorites
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: 'var(--sp-2)' }}>
              {navItems.filter(item => favorites.includes(item.path)).map((item) => (
                <button
                  key={item.path}
                  onClick={() => router.push(item.path)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--sp-2)',
                    background: 'none',
                    border: 'none',
                    textAlign: 'left',
                    padding: '4px 6px',
                    fontSize: '11px',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    borderRadius: 'var(--radius-xs)'
                  }}
                >
                  <Heart size={10} fill="var(--primary-color)" style={{ color: 'var(--primary-color)' }} />
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Navigation list */}
        <nav style={{
          flex: 1,
          overflowY: 'auto',
          padding: 'var(--sp-3)',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px'
        }}>
          {filteredNavItems.map((item) => {
            const isActive = pathname === item.path;
            const isFav = favorites.includes(item.path);

            return (
              <div
                key={item.path}
                onClick={() => router.push(item.path)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 'var(--sp-2) var(--sp-3)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: isActive ? 'var(--primary-muted)' : 'transparent',
                  color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontSize: 'var(--fs-xs)',
                  fontWeight: isActive ? 'var(--fw-semibold)' : 'var(--fw-normal)',
                  transition: 'background var(--transition-fast)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
                  {item.icon}
                  {!isCollapsed && <span>{item.label}</span>}
                </div>
                {!isCollapsed && (
                  <button
                    onClick={(e) => toggleFavorite(item.path, e)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: isFav ? 'var(--primary-color)' : 'var(--text-muted)',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center'
                    }}
                    aria-label="Add to favorites"
                  >
                    <Heart size={10} fill={isFav ? 'var(--primary-color)' : 'transparent'} />
                  </button>
                )}
              </div>
            );
          })}
        </nav>

        {/* Profile / Logout block */}
        <div style={{
          padding: 'var(--sp-4)',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          gap: 'var(--sp-2)'
        }}>
          {!isCollapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-muted)',
                color: 'var(--primary-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: 'var(--fs-xs)'
              }}>
                {user.profile.firstName[0]}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                  {user.profile.firstName} {user.profile.lastName}
                </span>
                <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>
                  {user.role}
                </span>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              borderRadius: 'var(--radius-xs)'
            }}
            title="Log Out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </aside>

      {/* MAIN LAYOUT BLOCK */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        
        {/* HEADER BAR */}
        <header style={{
          height: '64px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 var(--sp-6)',
          position: 'sticky',
          top: 0,
          zIndex: 90
        }}>
          {/* Left search/palette clicker */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-4)' }}>
            <button
              onClick={() => setPaletteOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-secondary)',
                fontSize: 'var(--fs-xs)',
                cursor: 'pointer',
                outline: 'none',
                minWidth: '220px',
                textAlign: 'left'
              }}
            >
              <Search size={14} />
              <span>Search (⌘K)</span>
              <kbd style={{
                marginLeft: 'auto',
                fontSize: '9px',
                backgroundColor: 'var(--bg-primary)',
                padding: '2px 4px',
                border: '1px solid var(--border-color)',
                borderRadius: '3px'
              }}>⌘K</kbd>
            </button>

            {/* Quick Link Button */}
            <Button 
              size="sm"
              onClick={() => router.push('/vendor/products/create')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: 'var(--primary-color)', color: '#FFFFFF' }}
            >
              <Plus size={14} /> Add Listing
            </Button>
          </div>

          {/* Right menu block */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-4)' }}>
            {/* Notification bell icon */}
            <button 
              onClick={() => router.push('/vendor/notifications')}
              style={{
                position: 'relative',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                padding: '4px'
              }}
            >
              <Bell size={18} />
              <span style={{
                position: 'absolute',
                top: '2px',
                right: '2px',
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-color)'
              }} />
            </button>

            {/* Profile widget */}
            <div 
              onClick={() => router.push('/vendor/settings')}
              style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', cursor: 'pointer' }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-color)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '12px'
              }}>
                {user.profile.firstName[0]}
              </div>
            </div>
          </div>
        </header>

        {/* SCROLLABLE MAIN CONTENT AREA */}
        <main style={{
          flex: 1,
          padding: 'var(--sp-8) var(--sp-8) var(--sp-12) var(--sp-8)',
          overflowY: 'auto'
        }}>
          {children}
        </main>
      </div>

      {/* COMMAND PALETTE DIALOG */}
      {paletteOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(18, 18, 23, 0.4)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          paddingTop: '10vh',
          zIndex: 200
        }} onClick={() => setPaletteOpen(false)}>
          <div style={{
            width: '100%',
            maxWidth: '540px',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-xl)',
            overflow: 'hidden'
          }} onClick={(e) => e.stopPropagation()}>
            {/* Input field */}
            <div style={{ display: 'flex', alignItems: 'center', padding: 'var(--sp-4)', borderBottom: '1px solid var(--border-color)' }}>
              <Search size={18} style={{ color: 'var(--text-muted)', marginRight: 'var(--sp-2)' }} />
              <input
                type="text"
                autoFocus
                placeholder="Search pages, commands, settings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  fontSize: 'var(--fs-base)',
                  color: 'var(--text-primary)',
                  backgroundColor: 'transparent'
                }}
              />
              <kbd style={{
                fontSize: '10px',
                backgroundColor: 'var(--bg-secondary)',
                padding: '2px 4px',
                border: '1px solid var(--border-color)',
                borderRadius: '3px',
                color: 'var(--text-muted)'
              }}>ESC</kbd>
            </div>

            {/* List results */}
            <div style={{ maxHeight: '320px', overflowY: 'auto', padding: 'var(--sp-2)' }}>
              <div style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-muted)', padding: '6px 12px', textTransform: 'uppercase' }}>
                Navigation Console
              </div>
              {navItems.filter(item => item.label.toLowerCase().includes(searchQuery.toLowerCase())).map((item) => (
                <div
                  key={item.path}
                  onClick={() => {
                    router.push(item.path);
                    setPaletteOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontSize: 'var(--fs-xs)',
                    color: 'var(--text-secondary)',
                    transition: 'background var(--transition-fast)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
