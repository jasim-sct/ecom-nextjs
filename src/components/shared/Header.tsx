'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Heart, Search, User, Sliders, LayoutDashboard, LogOut, Command } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import styles from './Header.module.scss';

export const Header: React.FC = () => {
  const router = useRouter();
  const cart = useAppStore((state) => state.cart);
  const user = useAppStore((state) => state.user);
  const setUser = useAppStore((state) => state.setUser);
  const setPaletteOpen = useAppStore((state) => state.setCommandPaletteOpen);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [activeMegaMenu, setActiveMegaMenu] = useState<string | null>(null);

  const totalCartQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchValue.trim())}`);
      setSearchOpen(false);
      setSearchValue('');
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error('Logout error:', e);
    }
    setUser(null);
    router.push('/login');
  };

  return (
    <header className={styles.header}>
      {/* Announcement Bar */}
      <div className={styles.announcementBar}>
        <span>✨ NEXT-GEN HYPERCOMMERCE WORKSPACE IS ONLINE • FREE SHIPPING FOR ENTERPRISE MEMBERS</span>
      </div>

      <div className={styles.navBar}>
        <div className={styles.navContainer}>
          {/* Logo */}
          <Link href="/" className={styles.logo}>
            <div className={styles.logoIcon}>⌘</div>
            <span>HyperCommerce</span>
          </Link>

          {/* Navigation Links with Mega Menu Hover triggers */}
          <nav className={styles.navLinks}>
            <div 
              className={styles.navItem}
              onMouseEnter={() => setActiveMegaMenu('catalog')}
              onMouseLeave={() => setActiveMegaMenu(null)}
            >
              <Link href="/products" className={styles.link}>Shop All</Link>
              {activeMegaMenu === 'catalog' && (
                <div className={styles.megaMenu}>
                  <div className={styles.megaGrid}>
                    <div>
                      <h5>Categories</h5>
                      <Link href="/products?category=Electronics">Electronics</Link>
                      <Link href="/products?category=Apparel">Apparel</Link>
                      <Link href="/products">Space Gears</Link>
                    </div>
                    <div>
                      <h5>Trending Collections</h5>
                      <Link href="/products?brand=Nova%20Corp">Nova Wear</Link>
                      <Link href="/products?brand=Omni%20Vision">Omni Vision Glass</Link>
                      <Link href="/products">Enterprise Specials</Link>
                    </div>
                    <div>
                      <h5>Corporate Programs</h5>
                      <Link href="/about">Corporate Shipments</Link>
                      <Link href="/faq">Support Center FAQ</Link>
                      <Link href="/contact">Direct Inquiries</Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <Link href="/products?category=Electronics" className={styles.link}>Electronics</Link>
            <Link href="/products?category=Apparel" className={styles.link}>Apparel</Link>
            <Link href="/about" className={styles.link}>About</Link>
            <Link href="/faq" className={styles.link}>FAQs</Link>
          </nav>

          {/* Action Icons */}
          <div className={styles.actions}>
            {/* Command Palette Trigger */}
            <button 
              onClick={() => setPaletteOpen(true)} 
              className={styles.actionBtn} 
              aria-label="Command Palette"
              title="Press Cmd+K"
            >
              <Command size={18} />
            </button>

            {/* Inline search bar toggle */}
            <div className={styles.searchWrapper}>
              {searchOpen ? (
                <form onSubmit={handleSearchSubmit} className={styles.searchForm}>
                  <input
                    type="text"
                    placeholder="Search catalog..."
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    autoFocus
                    className={styles.searchInput}
                  />
                  <button type="submit" className={styles.searchSubmit}>
                    <Search size={16} />
                  </button>
                </form>
              ) : (
                <button onClick={() => setSearchOpen(true)} className={styles.actionBtn} aria-label="Open Search">
                  <Search size={18} />
                </button>
              )}
            </div>

            {/* Wishlist Link */}
            <Link href="/wishlist" className={styles.actionBtn} aria-label="Wishlist">
              <Heart size={18} />
            </Link>

            {/* Cart Link */}
            <Link href="/cart" className={styles.cartBtn} aria-label="Shopping Cart">
              <ShoppingCart size={18} />
              {totalCartQty > 0 && <span className={styles.cartBadge}>{totalCartQty}</span>}
            </Link>

            {/* User Account / Workspace Dropdown */}
            <div className={styles.userDropdownWrapper}>
              <button className={styles.actionBtn} aria-label="User Account">
                {user ? (
                  user.profile.avatarUrl ? (
                    <img src={user.profile.avatarUrl} alt="Avatar" className={styles.avatarImg} />
                  ) : (
                    <div className={styles.avatarInitials}>
                      {user.profile.firstName ? user.profile.firstName[0] : ''}
                      {user.profile.lastName ? user.profile.lastName[0] : ''}
                    </div>
                  )
                ) : (
                  <User size={18} />
                )}
              </button>
              <div className={styles.userDropdown}>
                {user ? (
                  <>
                    <div className={styles.dropdownHeader}>
                      <strong>{user.profile.firstName} {user.profile.lastName}</strong>
                      <span>{user.email}</span>
                    </div>
                    <Link href="/account"><LayoutDashboard size={14} /> My Account</Link>
                    {['Super Admin', 'Admin', 'Seller'].includes(user.role) && (
                      <Link href="/vendor"><Sliders size={14} /> Vendor Dashboard</Link>
                    )}
                    {['Super Admin', 'Admin'].includes(user.role) && (
                      <Link href="/admin"><Sliders size={14} /> Admin Console</Link>
                    )}
                    <button onClick={handleLogout} className={styles.logoutBtn}>
                      <LogOut size={14} /> Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login">Sign In</Link>
                    <Link href="/register">Register</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
export default Header;
