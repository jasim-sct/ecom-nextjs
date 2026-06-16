'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import styles from './Footer.module.scss';
import Button from '@/components/ui/Button/Button';
import Input from '@/components/ui/Input/Input';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.topSection}>
          <div className={styles.brandInfo}>
            <div className={styles.logo}>
              <div className={styles.logoIcon}>⌘</div>
              <span>HyperCommerce</span>
            </div>
            <p className={styles.brandDesc}>
              High-performance, futuristic eCommerce experience with Apple-level visuals and Nike-level product presentation.
            </p>
          </div>

          <div className={styles.linksGrid}>
            <div>
              <h5>Catalog</h5>
              <Link href="/products">All Products</Link>
              <Link href="/products?category=Electronics">Electronics</Link>
              <Link href="/products?category=Apparel">Apparel</Link>
            </div>
            <div>
              <h5>Company</h5>
              <Link href="/about">About Us</Link>
              <Link href="/contact">Contact Support</Link>
              <Link href="/faq">FAQs</Link>
            </div>
            <div>
              <h5>Portals</h5>
              <Link href="/account">Buyer Account</Link>
              <Link href="/vendor">Seller Console</Link>
              <Link href="/admin">Admin Control Panel</Link>
            </div>
          </div>

          <div className={styles.newsletter}>
            <h5>Join Our Newsletter</h5>
            <p>Get exclusive alerts on futuristic gears and discounts.</p>
            {subscribed ? (
              <span className={styles.successMsg}>✓ Subscribed successfully!</span>
            ) : (
              <form onSubmit={handleSubscribe} className={styles.newsForm}>
                <input
                  type="email"
                  placeholder="name@enterprise.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className={styles.newsInput}
                />
                <button type="submit" className={styles.newsSubmit}>
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        <div className={styles.bottomSection}>
          <p>© 2026 HyperCommerce Inc. All rights reserved.</p>
          <div className={styles.legalLinks}>
            <Link href="/about">Terms of Use</Link>
            <Link href="/about">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
