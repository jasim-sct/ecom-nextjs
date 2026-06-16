'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAppStore } from '@/store/appStore';
import CommandPalette from '@/components/ui/CommandPalette/CommandPalette';
import {
  LayoutDashboard,
  BarChart3,
  Users,
  ShieldCheck,
  ShieldAlert,
  Store,
  Package,
  Folders,
  Award,
  Star,
  Ticket,
  Boxes,
  ShoppingCart,
  CreditCard,
  FileText,
  Bell,
  History,
  Shield,
  Settings,
  ChevronLeft,
  Menu,
  Search,
  LogOut,
  User
} from 'lucide-react';
import styles from './layout.module.scss';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const isSessionInitialized = useAppStore((state) => state.isSessionInitialized);
  const user = useAppStore((state) => state.user);
  const setUser = useAppStore((state) => state.setUser);
  const setCommandPaletteOpen = useAppStore((state) => state.setCommandPaletteOpen);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // Redirect if not logged in or doesn't have admin role
  useEffect(() => {
    if (!isSessionInitialized) return;
    if (!user) {
      router.push('/admin/login');
      return;
    }
    const role = user.role?.toLowerCase() || '';
    if (!role.includes('admin')) {
      router.push('/admin/login');
    }
  }, [user, router, isSessionInitialized]);

  if (!isSessionInitialized || !user) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-secondary)' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Verifying administrative clearance...</p>
      </div>
    );
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.log('Skipping API logout...');
    }
    setUser(null);
    router.push('/admin/login');
  };

  const navGroups: NavGroup[] = [
    {
      title: 'Overview',
      items: [
        { label: 'Dashboard', href: '/admin/dashboard', icon: <LayoutDashboard /> },
        { label: 'Analytics', href: '/admin/analytics', icon: <BarChart3 /> },
      ],
    },
    {
      title: 'Directory',
      items: [
        { label: 'Users', href: '/admin/users', icon: <Users /> },
        { label: 'Roles', href: '/admin/roles', icon: <ShieldCheck /> },
        { label: 'Permissions', href: '/admin/permissions', icon: <ShieldAlert /> },
        { label: 'Vendors', href: '/admin/vendors', icon: <Store /> },
      ],
    },
    {
      title: 'Catalog',
      items: [
        { label: 'Products', href: '/admin/products', icon: <Package /> },
        { label: 'Categories', href: '/admin/categories', icon: <Folders /> },
        { label: 'Brands', href: '/admin/brands', icon: <Award /> },
        { label: 'Reviews', href: '/admin/reviews', icon: <Star /> },
        { label: 'Coupons', href: '/admin/coupons', icon: <Ticket /> },
        { label: 'Inventory', href: '/admin/inventory', icon: <Boxes /> },
      ],
    },
    {
      title: 'Operations',
      items: [
        { label: 'Orders', href: '/admin/orders', icon: <ShoppingCart /> },
        { label: 'Payments', href: '/admin/payments', icon: <CreditCard /> },
      ],
    },
    {
      title: 'Marketing & CMS',
      items: [
        { label: 'Pages', href: '/admin/cms/pages', icon: <FileText /> },
        { label: 'Banners', href: '/admin/cms/banners', icon: <FileText /> },
        { label: 'Collections', href: '/admin/cms/collections', icon: <Folders /> },
      ],
    },
    {
      title: 'Systems',
      items: [
        { label: 'Notifications', href: '/admin/notifications', icon: <Bell /> },
        { label: 'Audit Logs', href: '/admin/audit-logs', icon: <History /> },
        { label: 'Security', href: '/admin/security', icon: <Shield /> },
        { label: 'Settings', href: '/admin/settings', icon: <Settings /> },
      ],
    },
  ];

  // Helper to build page breadcrumbs
  const getBreadcrumbs = () => {
    const parts = pathname.split('/').filter(Boolean);
    return parts.map((part, index) => {
      const href = '/' + parts.slice(0, index + 1).join('/');
      const isLast = index === parts.length - 1;
      const label = part.charAt(0).toUpperCase() + part.slice(1).replace('-', ' ');
      return { label, href, isLast };
    });
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <div className={styles.wrapper}>
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarCollapsed ? styles.collapsed : ''} ${mobileOpen ? styles.open : ''}`}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>Ω</div>
          <span className={styles.logoText}>Antigravity</span>
        </div>

        <nav className={styles.navigation}>
          {navGroups.map((group, groupIdx) => (
            <div key={groupIdx} className={styles.navGroup}>
              <span className={styles.groupTitle}>{group.title}</span>
              {group.items.map((item, itemIdx) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={itemIdx}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`${styles.navLink} ${isActive ? styles.active : ''}`}
                  >
                    {item.icon}
                    <span className={styles.linkText}>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.avatar}>
            {user.username?.substring(0, 2).toUpperCase() || 'AD'}
          </div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{user.profile?.firstName} {user.profile?.lastName}</span>
            <span className={styles.userEmail}>{user.email}</span>
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className={styles.mainContainer}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className={styles.collapseBtn}
              aria-label="Toggle Sidebar"
            >
              <ChevronLeft style={{ transform: sidebarCollapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`${styles.collapseBtn} d-md-none`}
              style={{ display: 'none' }}
              aria-label="Toggle Mobile Menu"
            >
              <Menu />
            </button>

            <div className={styles.breadcrumbs}>
              {breadcrumbs.map((bc, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <span className={styles.separator}>/</span>}
                  {bc.isLast ? (
                    <span className={styles.current}>{bc.label}</span>
                  ) : (
                    <Link href={bc.href}>{bc.label}</Link>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className={styles.headerRight}>
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className={styles.searchBtn}
            >
              <Search size={14} />
              <span>Search dashboard...</span>
              <kbd className={styles.shortcut}>Ctrl K</kbd>
            </button>

            <Link href="/admin/notifications" className={styles.iconBtn} aria-label="Notifications">
              <Bell size={18} />
              <span className={styles.badge} />
            </Link>

            <div className={styles.profileDropdown}>
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className={styles.profileTrigger}
                aria-label="Profile Menu"
              >
                <div className={styles.avatarMini}>
                  {user.username?.substring(0, 2).toUpperCase() || 'AD'}
                </div>
              </button>

              {profileDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: 'var(--sp-2)',
                    width: '200px',
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    boxShadow: 'var(--shadow-md)',
                    zIndex: 200,
                    padding: 'var(--sp-2)'
                  }}
                >
                  <Link
                    href="/admin/settings"
                    onClick={() => setProfileDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--sp-2)',
                      padding: 'var(--sp-2)',
                      fontSize: 'var(--fs-xs)',
                      borderRadius: 'var(--radius-xs)',
                      color: 'var(--text-secondary)'
                    }}
                  >
                    <User size={14} />
                    Profile Settings
                  </Link>
                  <hr style={{ margin: 'var(--sp-1) 0', border: 0, borderTop: '1px solid var(--border-color)' }} />
                  <button
                    onClick={handleLogout}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--sp-2)',
                      width: '100%',
                      padding: 'var(--sp-2)',
                      fontSize: 'var(--fs-xs)',
                      borderRadius: 'var(--radius-xs)',
                      color: 'var(--status-error)',
                      textAlign: 'left'
                    }}
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className={styles.contentBody}>
          {children}
        </main>
      </div>

      {/* Command Palette */}
      <CommandPalette
        onTabChange={(tab) => {
          if (tab === 'home') router.push('/admin/dashboard');
          else if (tab === 'security') router.push('/admin/security');
          else if (tab === 'settings') router.push('/admin/settings');
        }}
      />
    </div>
  );
}
