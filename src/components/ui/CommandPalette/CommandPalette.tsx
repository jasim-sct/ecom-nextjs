import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Home, Shield, Settings, Moon, LogOut, Sun } from 'lucide-react';
import styles from './CommandPalette.module.scss';
import { useAppStore } from '@/store/appStore';
import { useRouter } from 'next/navigation';

interface CommandItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  shortcut?: string;
  action: () => void;
}

export const CommandPalette: React.FC<{
  onTabChange?: (tab: 'home' | 'security' | 'settings') => void;
}> = ({ onTabChange }) => {
  const router = useRouter();
  const isOpen = useAppStore((state) => state.isCommandPaletteOpen);
  const setOpen = useAppStore((state) => state.setCommandPaletteOpen);
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const setUser = useAppStore((state) => state.setUser);

  const [search, setSearch] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const overlayRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.log('Skipping API logout, routing local session...');
    }
    setUser(null);
    setOpen(false);
    router.push('/login');
  };

  const commands: CommandItem[] = [
    {
      id: 'home',
      label: 'Go to Dashboard Home',
      icon: <Home size={16} />,
      shortcut: 'G + H',
      action: () => {
        if (onTabChange) onTabChange('home');
        setOpen(false);
      },
    },
    {
      id: 'security',
      label: 'View Security Audit Logs',
      icon: <Shield size={16} />,
      shortcut: 'G + S',
      action: () => {
        if (onTabChange) onTabChange('security');
        setOpen(false);
      },
    },
    {
      id: 'settings',
      label: 'Open Account Settings',
      icon: <Settings size={16} />,
      shortcut: 'G + P',
      action: () => {
        if (onTabChange) onTabChange('settings');
        setOpen(false);
      },
    },
    {
      id: 'theme',
      label: `Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`,
      icon: theme === 'light' ? <Moon size={16} /> : <Sun size={16} />,
      shortcut: 'T + T',
      action: () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
        setOpen(false);
      },
    },
    {
      id: 'logout',
      label: 'Log out of Console',
      icon: <LogOut size={16} />,
      shortcut: '⌥ + L',
      action: () => {
        handleLogout();
      },
    },
  ];

  // Filter commands
  const filtered = commands.filter((cmd) =>
    cmd.label.toLowerCase().includes(search.toLowerCase())
  );

  // Global key listener for Toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!isOpen);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setOpen]);

  // Navigate options & handle execution
  useEffect(() => {
    if (!isOpen) return;

    const handleNav = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[activeIndex]) {
          filtered[activeIndex].action();
        }
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleNav);
    return () => window.removeEventListener('keydown', handleNav);
  }, [isOpen, activeIndex, filtered, setOpen]);

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSearch('');
      setActiveIndex(0);
    }
  }, [isOpen]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) {
      setOpen(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div ref={overlayRef} className={styles.overlay} onClick={handleBackdropClick}>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className={styles.palette}
          >
            <div className={styles.searchBar}>
              <Search className={styles.icon} size={20} />
              <input
                ref={inputRef}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Type a command or search..."
                className={styles.input}
              />
            </div>
            
            <ul className={styles.list}>
              {filtered.length === 0 ? (
                <li style={{ padding: 'var(--sp-4)', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No results found.
                </li>
              ) : (
                filtered.map((cmd, idx) => (
                  <li
                    key={cmd.id}
                    className={`${styles.item} ${idx === activeIndex ? styles.active : ''}`}
                    onClick={cmd.action}
                    onMouseEnter={() => setActiveIndex(idx)}
                  >
                    {cmd.icon}
                    <span className={styles.label}>{cmd.label}</span>
                    {cmd.shortcut && <span className={styles.shortcut}>{cmd.shortcut}</span>}
                  </li>
                ))
              )}
            </ul>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
