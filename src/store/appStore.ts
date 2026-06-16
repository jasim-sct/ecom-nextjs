import { create } from 'zustand';

export interface UserSession {
  id: string;
  email: string;
  username: string;
  role: 'Super Admin' | 'Admin' | 'Seller' | 'Customer';
  profile: {
    firstName: string;
    lastName: string;
    avatarUrl?: string;
  };
  settings: {
    theme: 'light' | 'dark';
    emailNotifications: boolean;
    mfaEnabled: boolean;
  };
  permissions: string[];
}

export interface MockProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  brand: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  sku: string;
  rating: number;
  image: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  variants?: any[];
}

export interface MockOrder {
  id: string;
  orderNumber: string;
  items: any[];
  subtotal: number;
  discount: number;
  total: number;
  status: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  placedAt: string;
  shippingAddress: any;
}

export interface MockAuditLog {
  id: string;
  action: string;
  module: string;
  userEmail: string;
  ipAddress: string;
  timestamp: string;
}

export interface MockSecurityEvent {
  id: string;
  eventType: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  ipAddress: string;
  timestamp: string;
}

export interface MockCoupon {
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  value: number;
  minOrderAmount: number;
  expiresAt: string;
  usageLimit: number;
  usedCount: number;
}

export interface MockCMSPage {
  title: string;
  slug: string;
  content: string;
  published: boolean;
}

interface AppState {
  user: UserSession | null;
  setUser: (user: UserSession | null) => void;
  isSessionInitialized: boolean;
  setSessionInitialized: (initialized: boolean) => void;
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  
  // eCommerce States
  activePortal: 'buyer' | 'vendor' | 'admin';
  setActivePortal: (portal: 'buyer' | 'vendor' | 'admin') => void;
  
  products: MockProduct[];
  setProducts: (products: MockProduct[]) => void;
  addProduct: (product: MockProduct) => void;
  updateProduct: (id: string, updated: Partial<MockProduct>) => void;
  
  cart: { variantId: string; product: MockProduct; quantity: number }[];
  setCart: (cart: { variantId: string; product: MockProduct; quantity: number }[]) => void;
  addToCart: (variantId: string, product: MockProduct) => void;
  removeFromCart: (variantId: string) => void;
  updateCartQty: (variantId: string, qty: number) => void;
  clearCart: () => void;
  
  orders: MockOrder[];
  setOrders: (orders: MockOrder[]) => void;
  addOrder: (order: MockOrder) => void;
  updateOrderStatus: (id: string, status: MockOrder['status']) => void;
  
  auditLogs: MockAuditLog[];
  addAuditLog: (log: MockAuditLog) => void;
  
  securityEvents: MockSecurityEvent[];
  addSecurityEvent: (event: MockSecurityEvent) => void;
  
  coupons: MockCoupon[];
  setCoupons: (coupons: MockCoupon[]) => void;
  addCoupon: (coupon: MockCoupon) => void;
  
  cmsPages: MockCMSPage[];
  addCMSPage: (page: MockCMSPage) => void;
  
  wishlist: MockProduct[];
  addToWishlist: (product: MockProduct) => void;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
}

// Initial Mock Datasets
const initialProducts: MockProduct[] = [
  {
    id: 'p1',
    name: 'Quantum Tech Suit v4',
    slug: 'quantum-tech-suit',
    description: 'Futuristic atmospheric protection suit with built-in HUD, temperature control, and bio-monitoring.',
    brand: 'Nova Corp',
    category: 'Apparel',
    price: 1200,
    compareAtPrice: 1500,
    sku: 'QUANTUM-SUIT-M',
    rating: 4.8,
    image: 'apparel',
    approvalStatus: 'APPROVED',
  },
  {
    id: 'p2',
    name: 'HoloLens Pro MR Glasses',
    slug: 'hololens-pro-glasses',
    description: 'Mixed reality augmented display glasses for high-performance designers and engineers.',
    brand: 'Omni Vision',
    category: 'Electronics',
    price: 850,
    compareAtPrice: 999,
    sku: 'HOLOLENS-PRO',
    rating: 4.6,
    image: 'electronics',
    approvalStatus: 'APPROVED',
  },
  {
    id: 'p3',
    name: 'Cybernetic Mechanical Keyboard',
    slug: 'cybernetic-keyboard',
    description: 'Haptic feedback mechanical keyboard with programmable hotkeys and magnetic switches.',
    brand: 'Nova Corp',
    category: 'Electronics',
    price: 245,
    sku: 'CYBER-KEY-XT',
    rating: 4.9,
    image: 'electronics',
    approvalStatus: 'APPROVED',
  },
  {
    id: 'p4',
    name: 'Mars Explorer Jacket',
    slug: 'mars-explorer-jacket',
    description: 'Thermal insulated lightweight jacket built with aerogel lining.',
    brand: 'Omni Threads',
    category: 'Apparel',
    price: 380,
    compareAtPrice: 420,
    sku: 'MARS-JKT-L',
    rating: 4.5,
    image: 'apparel',
    approvalStatus: 'PENDING', // Needs admin approval!
  }
];

const initialCoupons: MockCoupon[] = [
  {
    code: 'ENTERPRISE20',
    discountType: 'PERCENTAGE',
    value: 20,
    minOrderAmount: 100,
    expiresAt: '2027-12-31',
    usageLimit: 1000,
    usedCount: 12,
  },
  {
    code: 'CYBERSAVE50',
    discountType: 'FIXED',
    value: 50,
    minOrderAmount: 200,
    expiresAt: '2026-12-31',
    usageLimit: 500,
    usedCount: 45,
  }
];

const initialCMSPages: MockCMSPage[] = [
  {
    title: 'About Our Space Shipments',
    slug: 'space-shipments',
    content: 'All our shipments are audited, insulated, and tracked via orbital telemetry nodes.',
    published: true,
  },
  {
    title: 'Terms of HyperCommerce',
    slug: 'terms',
    content: 'By purchasing from our platform, you agree to fast, automated smart-contracts.',
    published: true,
  }
];

const initialAuditLogs: MockAuditLog[] = [
  { id: 'l1', action: 'user.login', module: 'Auth', userEmail: 'admin@store.io', ipAddress: '192.168.1.1', timestamp: new Date().toISOString() },
  { id: 'l2', action: 'product.approve', module: 'Catalog', userEmail: 'admin@store.io', ipAddress: '192.168.1.1', timestamp: new Date(Date.now() - 3600000).toISOString() },
];

const initialSecurityEvents: MockSecurityEvent[] = [
  { id: 's1', eventType: 'login.failed', severity: 'MEDIUM', ipAddress: '88.192.2.4', timestamp: new Date().toISOString() },
  { id: 's2', eventType: 'sql_injection_attempt', severity: 'CRITICAL', ipAddress: '42.12.3.89', timestamp: new Date(Date.now() - 7200000).toISOString() }
];

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  setUser: (user) => set({ user }),
  isSessionInitialized: false,
  setSessionInitialized: (isSessionInitialized) => set({ isSessionInitialized }),
  isCommandPaletteOpen: false,
  setCommandPaletteOpen: (open) => set({ isCommandPaletteOpen: open }),
  theme: 'light',
  setTheme: (theme) => {
    set({ theme });
    if (typeof window !== 'undefined') {
      document.documentElement.style.setProperty('--bg-primary', theme === 'dark' ? '#121217' : '#FFFFFF');
      document.documentElement.style.setProperty('--bg-secondary', theme === 'dark' ? '#0E0E12' : '#F8F9FA');
      document.documentElement.style.setProperty('--bg-tertiary', theme === 'dark' ? '#1E1E26' : '#F1F3F5');
      document.documentElement.style.setProperty('--text-primary', theme === 'dark' ? '#F8F9FA' : '#121217');
      document.documentElement.style.setProperty('--text-secondary', theme === 'dark' ? '#A1A8BA' : '#5C6479');
      document.documentElement.style.setProperty('--border-color', theme === 'dark' ? '#252630' : '#E9EBF0');
    }
  },
  
  // eCommerce states implementation
  activePortal: 'buyer',
  setActivePortal: (portal) => set({ activePortal: portal }),
  
  products: initialProducts,
  setProducts: (products) => set({ products }),
  addProduct: (product) => set((state) => ({ products: [product, ...state.products] })),
  updateProduct: (id, updated) => set((state) => ({
    products: state.products.map((p) => p.id === id ? { ...p, ...updated } : p)
  })),
  
  cart: [],
  setCart: (cart) => set({ cart }),
  addToCart: (variantId, product) => {
    set((state) => {
      const existing = state.cart.find((i) => i.variantId === variantId);
      let newCart;
      if (existing) {
        newCart = state.cart.map((i) => i.variantId === variantId ? { ...i, quantity: i.quantity + 1 } : i);
      } else {
        newCart = [...state.cart, { variantId, product, quantity: 1 }];
      }
      if (state.user) {
        fetch('/api/orders/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: newCart.map(i => ({ variantId: i.variantId, quantity: i.quantity })) })
        }).catch(err => console.error('Sync error:', err));
      }
      return { cart: newCart };
    });
  },
  removeFromCart: (variantId) => {
    set((state) => {
      const newCart = state.cart.filter((i) => i.variantId !== variantId);
      if (state.user) {
        fetch('/api/orders/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: newCart.map(i => ({ variantId: i.variantId, quantity: i.quantity })) })
        }).catch(err => console.error('Sync error:', err));
      }
      return { cart: newCart };
    });
  },
  updateCartQty: (variantId, quantity) => {
    set((state) => {
      let newCart;
      if (quantity <= 0) {
        newCart = state.cart.filter((i) => i.variantId !== variantId);
      } else {
        newCart = state.cart.map((i) => i.variantId === variantId ? { ...i, quantity } : i);
      }
      if (state.user) {
        fetch('/api/orders/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: newCart.map(i => ({ variantId: i.variantId, quantity: i.quantity })) })
        }).catch(err => console.error('Sync error:', err));
      }
      return { cart: newCart };
    });
  },
  clearCart: () => {
    set((state) => {
      if (state.user) {
        fetch('/api/orders/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: [] })
        }).catch(err => console.error('Sync error:', err));
      }
      return { cart: [] };
    });
  },
  
  orders: [],
  setOrders: (orders) => set({ orders }),
  addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),
  updateOrderStatus: (id, status) => set((state) => ({
    orders: state.orders.map((o) => o.id === id ? { ...o, status } : o)
  })),
  
  auditLogs: initialAuditLogs,
  addAuditLog: (log) => set((state) => ({ auditLogs: [log, ...state.auditLogs] })),
  
  securityEvents: initialSecurityEvents,
  addSecurityEvent: (event) => set((state) => ({ securityEvents: [event, ...state.securityEvents] })),
  
  coupons: initialCoupons,
  setCoupons: (coupons) => set({ coupons }),
  addCoupon: (coupon) => set((state) => ({ coupons: [coupon, ...state.coupons] })),
  
  cmsPages: initialCMSPages,
  addCMSPage: (page) => set((state) => ({ cmsPages: [page, ...state.cmsPages] })),
  
  wishlist: [],
  addToWishlist: (product) => set((state) => {
    if (state.wishlist.some((p) => p.id === product.id)) return state;
    return { wishlist: [...state.wishlist, product] };
  }),
  removeFromWishlist: (productId) => set((state) => ({
    wishlist: state.wishlist.filter((p) => p.id !== productId)
  })),
  clearWishlist: () => set({ wishlist: [] }),
}));
