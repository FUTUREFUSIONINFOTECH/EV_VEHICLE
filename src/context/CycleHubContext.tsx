import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AdminProfile,
  AuditLog,
  Brand,
  CartItem,
  Complaint,
  Coupon,
  CustomerProfile,
  HeldPosBill,
  Language,
  Order,
  OrderStatus,
  PosShift,
  Product,
  PurchaseRecord,
  Review,
  ServiceBooking,
  ServiceStatus,
  ShopBranch,
  StaffMember,
  StockMovement,
  Supplier,
  ThemeId,
  VerificationStatus,
} from '../types/cyclehub';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_BRANCHES,
  INITIAL_BRANCH_DRAWER_CASH,
  INITIAL_BRANDS,
  INITIAL_COMPLAINTS,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_POS_SHIFTS,
  INITIAL_PRODUCTS,
  INITIAL_PURCHASES,
  INITIAL_REVIEWS,
  INITIAL_SERVICES,
  INITIAL_STAFF,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_SUPPLIERS,
} from '../data/seedData';
import { PRODUCT_IMAGES } from '../data/assets';

const STORAGE_KEY = 'volthub_ev_state_v1';

interface PersistedState {
  theme: ThemeId;
  language: Language;
  branches: ShopBranch[];
  brands: Brand[];
  products: Product[];
  suppliers: Supplier[];
  purchases: PurchaseRecord[];
  stockMovements: StockMovement[];
  orders: Order[];
  services: ServiceBooking[];
  reviews: Review[];
  coupons: Coupon[];
  complaints: Complaint[];
  staff: StaffMember[];
  auditLogs: AuditLog[];
  cart: CartItem[];
  wishlist: string[];
  compareIds: string[];
  heldBills: HeldPosBill[];
  activePosStaffId: string | null;
  posShifts: PosShift[];
  activePosShiftId: string | null;
  branchDrawerCash: Record<string, number>;
  customerProfile: CustomerProfile;
  adminProfile: AdminProfile;
}

const DEFAULT_CUSTOMER_PROFILE: CustomerProfile = {
  signedIn: true,
  name: 'Aarav Krishnan',
  email: 'aarav@volthubev.in',
  phone: '+91 98401 77210',
  address: '42 Besant Avenue, Adyar, Chennai 600020',
  preferredBranchId: 'br-1',
  notifyOrders: true,
  notifyOffers: true,
  password: 'password123',
};

const DEFAULT_ADMIN_PROFILE: AdminProfile = {
  signedIn: false,
  name: 'Vikram Sundaram',
  email: 'admin@volthubev.in',
  phone: '+91 98400 10001',
  designation: 'Managing Director',
  companyName: 'VoltHub EV Retail Pvt. Ltd.',
  notifyLowStock: true,
  notifyReviews: true,
  password: 'admin123',
};

function getDefaults(): PersistedState {
  return {
    theme: 'emerald',
    language: 'en',
    branches: INITIAL_BRANCHES,
    brands: INITIAL_BRANDS,
    products: INITIAL_PRODUCTS,
    suppliers: INITIAL_SUPPLIERS,
    purchases: INITIAL_PURCHASES,
    stockMovements: INITIAL_STOCK_MOVEMENTS,
    orders: INITIAL_ORDERS,
    services: INITIAL_SERVICES,
    reviews: INITIAL_REVIEWS,
    coupons: INITIAL_COUPONS,
    complaints: INITIAL_COMPLAINTS,
    staff: INITIAL_STAFF,
    auditLogs: INITIAL_AUDIT_LOGS,
    cart: [{ productId: 'ev-2w-1', qty: 1 }],
    wishlist: ['ev-4w-1', 'ev-2w-7'],
    compareIds: ['ev-2w-1', 'ev-2w-2'],
    heldBills: [],
    activePosStaffId: null,
    posShifts: INITIAL_POS_SHIFTS,
    activePosShiftId: null,
    branchDrawerCash: INITIAL_BRANCH_DRAWER_CASH,
    customerProfile: DEFAULT_CUSTOMER_PROFILE,
    adminProfile: DEFAULT_ADMIN_PROFILE,
  };
}

function isCustomImage(url?: string) {
  return Boolean(url && (url.startsWith('data:') || url.startsWith('https://') || url.startsWith('http://')));
}

function hydrateEvImages(products: Product[], orders: Order[]) {
  const imageMap = PRODUCT_IMAGES as Record<string, string>;
  const freshProducts = products.map((p) => {
    const bundled = imageMap[p.id];
    if (!bundled) return p;
    const customImgs = (p.images ?? []).filter(isCustomImage);
    return {
      ...p,
      images: customImgs.length > 0 ? customImgs : [bundled],
    };
  });
  const freshOrders = orders.map((o) => ({
    ...o,
    items: (o.items ?? []).map((item) => {
      const bundled = imageMap[item.productId];
      if (!bundled || isCustomImage(item.image)) return item;
      return { ...item, image: bundled };
    }),
  }));
  return { freshProducts, freshOrders };
}

function loadInitialState(): PersistedState {
  const defaults = getDefaults();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const rawProducts = parsed.products && parsed.products.length > 0 ? parsed.products : defaults.products;
    const rawOrders = parsed.orders && parsed.orders.length > 0 ? parsed.orders : defaults.orders;
    const { freshProducts, freshOrders } = hydrateEvImages(rawProducts, rawOrders);
    return {
      ...defaults,
      ...parsed,
      products: freshProducts,
      orders: freshOrders,
      branches: parsed.branches && parsed.branches.length > 0 ? parsed.branches : defaults.branches,
      brands: parsed.brands && parsed.brands.length > 0 ? parsed.brands : defaults.brands,
      staff: parsed.staff && parsed.staff.length > 0 ? parsed.staff : defaults.staff,
      posShifts: Array.isArray(parsed.posShifts) && parsed.posShifts.length > 0 ? parsed.posShifts : defaults.posShifts,
      branchDrawerCash: { ...defaults.branchDrawerCash, ...(parsed.branchDrawerCash ?? {}) },
      activePosShiftId: parsed.activePosShiftId ?? null,
      customerProfile: { ...defaults.customerProfile, ...(parsed.customerProfile ?? {}) },
      adminProfile: { ...defaults.adminProfile, ...(parsed.adminProfile ?? {}) },
    };
  } catch {
    return defaults;
  }
}

function nowLabel() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function totalStockFromBranches(bs: Record<string, number>) {
  return Object.values(bs).reduce((s, n) => s + Math.max(0, n), 0);
}

interface CycleHubContextValue extends PersistedState {
  toast: string | null;
  showToast: (msg: string) => void;
  setTheme: (theme: ThemeId) => void;
  setLanguage: (lang: Language) => void;

  // Customer Auth & Profile
  signInCustomer: (email: string, password: string) => { ok: boolean; error?: string };
  signUpCustomer: (input: { name: string; email: string; phone: string; password: string; address?: string }) => void;
  signOutCustomer: () => void;
  updateCustomerProfile: (updates: Partial<CustomerProfile>) => void;

  // Admin Auth & Profile
  signInAdmin: (email: string, password: string) => { ok: boolean; error?: string };
  signUpAdmin: (input: { name: string; email: string; phone: string; designation: string; companyName: string; password: string }) => void;
  signOutAdmin: () => void;
  updateAdminProfile: (updates: Partial<AdminProfile>) => void;

  // Branches
  addBranch: (branch: Omit<ShopBranch, 'id'>) => void;
  toggleBranchActive: (id: string) => void;

  // Brands
  addBrand: (brand: Omit<Brand, 'id'>) => void;
  toggleBrandFeatured: (id: string) => void;
  toggleBrandActive: (id: string) => void;

  // Products
  addProduct: (product: Product, actor?: string) => void;
  updateProduct: (product: Product, actor?: string) => void;
  deleteProduct: (id: string, actor?: string) => void;
  setProductVerification: (id: string, status: VerificationStatus) => void;

  // Stock & Transfers
  adjustBranchStock: (productId: string, branchId: string, delta: number, actor?: string) => void;
  transferBranchStock: (productId: string, fromBranchId: string, toBranchId: string, qty: number, actor?: string) => boolean;

  // Suppliers & Purchases
  addSupplier: (supplier: Omit<Supplier, 'id' | 'totalPurchased'>) => void;
  recordPurchase: (input: Omit<PurchaseRecord, 'id' | 'supplierName' | 'branchName' | 'productTitle' | 'sku' | 'taxAmount' | 'totalCost'>) => void;

  // Staff & POS Login Auth + Cash Drawer Shifts
  addStaff: (input: Omit<StaffMember, 'id' | 'staffCode' | 'branchName' | 'assignedJobs' | 'createdAt'>) => StaffMember;
  updateStaffCredentials: (id: string, username: string, pin: string, posAccess: boolean) => void;
  updateStaffProfile: (id: string, updates: Partial<Pick<StaffMember, 'name' | 'phone' | 'email' | 'photoUrl' | 'pin'>>) => void;
  toggleStaffActive: (id: string) => void;
  loginPosStaff: (username: string, pin: string, openingCash?: number) => { ok: boolean; error?: string; staff?: StaffMember; shift?: PosShift };
  closePosShiftAndSignOff: (input: { countedCash: number; notes?: string }) => PosShift | null;
  logoutPosStaff: () => void;

  // Cart / Wishlist / Compare
  addToCart: (productId: string, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;

  // Orders
  placeOrder: (order: Omit<Order, 'id' | 'createdAt'>) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  addOrderReview: (orderId: string, rating: number, feedback: string) => void;

  // Services
  addServiceBooking: (booking: Omit<ServiceBooking, 'id' | 'createdAt' | 'status' | 'branchName'>) => ServiceBooking;
  updateServiceJob: (id: string, updates: Partial<Pick<ServiceBooking, 'status' | 'estimateAmount' | 'mechanicId' | 'mechanicName' | 'notes'>>) => void;

  // Reviews
  addReview: (review: Omit<Review, 'id' | 'createdAt' | 'status'>) => void;
  updateReviewStatus: (id: string, status: Review['status'], adminReply?: string) => void;

  // Marketing / Complaints / POS Held Bills
  toggleCoupon: (code: string) => void;
  addCoupon: (coupon: Coupon) => void;
  resolveComplaint: (id: string) => void;
  addComplaint: (complaint: Omit<Complaint, 'id' | 'createdAt' | 'status'>) => void;
  holdPosBill: (bill: Omit<HeldPosBill, 'id' | 'heldAt'>) => void;
  removeHeldPosBill: (id: string) => void;
  resetDemoData: () => void;
}

const CycleHubContext = createContext<CycleHubContextValue | null>(null);

export function CycleHubProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    if (state.theme === 'carbon') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout((window as unknown as { __chToastTimer?: number }).__chToastTimer);
    (window as unknown as { __chToastTimer?: number }).__chToastTimer = window.setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const pushAudit = (logs: AuditLog[], actor: string, action: string, target: string): AuditLog[] => [
    { id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, actor, action, target, timestamp: nowLabel() },
    ...logs.slice(0, 79),
  ];

  const value = useMemo<CycleHubContextValue>(
    () => ({
      ...state,
      toast,
      showToast,
      setTheme: (theme) => setState((s) => ({ ...s, theme })),
      setLanguage: (language) => setState((s) => ({ ...s, language })),

      signInCustomer: (email, password) => {
        const cleanEmail = email.trim().toLowerCase();
        if (!cleanEmail || !password.trim()) return { ok: false, error: 'Please enter email and password.' };
        if (cleanEmail === state.customerProfile.email.toLowerCase() && password !== state.customerProfile.password) {
          return { ok: false, error: 'Incorrect password for this account.' };
        }
        setState((s) => ({
          ...s,
          customerProfile: { ...s.customerProfile, email: email.trim(), signedIn: true },
        }));
        showToast(`Welcome back, ${state.customerProfile.name}!`);
        return { ok: true };
      },

      signUpCustomer: (input) => {
        setState((s) => ({
          ...s,
          customerProfile: {
            ...s.customerProfile,
            signedIn: true,
            name: input.name.trim(),
            email: input.email.trim(),
            phone: input.phone.trim(),
            password: input.password.trim(),
            address: input.address?.trim() || s.customerProfile.address,
          },
          auditLogs: pushAudit(s.auditLogs, input.name.trim(), 'Customer signed up', input.email.trim()),
        }));
        showToast(`Account created for ${input.name.trim()}`);
      },

      signOutCustomer: () => {
        setState((s) => ({ ...s, customerProfile: { ...s.customerProfile, signedIn: false } }));
        showToast('Signed out of customer account');
      },

      updateCustomerProfile: (updates) => {
        setState((s) => ({ ...s, customerProfile: { ...s.customerProfile, ...updates } }));
        showToast('Profile settings saved');
      },

      signInAdmin: (email, password) => {
        const cleanEmail = email.trim().toLowerCase();
        if (!cleanEmail || !password.trim()) return { ok: false, error: 'Please enter admin email and password.' };
        const isDefaultMatch =
          (cleanEmail === 'admin@volthubev.in' || cleanEmail === 'admin@cyclehub.in') && password === 'admin123';
        const isProfileMatch = cleanEmail === state.adminProfile.email.toLowerCase() && password === state.adminProfile.password;
        if (!isDefaultMatch && !isProfileMatch) {
          return { ok: false, error: 'Invalid credentials. Try demo: admin@volthubev.in / admin123' };
        }
        setState((s) => ({
          ...s,
          adminProfile: { ...s.adminProfile, signedIn: true },
          auditLogs: pushAudit(s.auditLogs, s.adminProfile.name, 'Signed into Super Admin', s.adminProfile.email),
        }));
        showToast(`Signed in as ${state.adminProfile.name}`);
        return { ok: true };
      },

      signUpAdmin: (input) => {
        setState((s) => ({
          ...s,
          adminProfile: {
            ...s.adminProfile,
            signedIn: true,
            name: input.name.trim(),
            email: input.email.trim(),
            phone: input.phone.trim(),
            designation: input.designation.trim() || 'Store Admin',
            companyName: input.companyName.trim() || 'VoltHub EV Retail Pvt. Ltd.',
            password: input.password.trim(),
          },
          auditLogs: pushAudit(s.auditLogs, input.name.trim(), 'Created Super Admin account', input.email.trim()),
        }));
        showToast(`Admin account created for ${input.name.trim()}`);
      },

      signOutAdmin: () => {
        setState((s) => ({ ...s, adminProfile: { ...s.adminProfile, signedIn: false } }));
        showToast('Signed out of Super Admin');
      },

      updateAdminProfile: (updates) => {
        setState((s) => ({ ...s, adminProfile: { ...s.adminProfile, ...updates } }));
        showToast('Admin profile updated');
      },

      addBranch: (input) => {
        const branch: ShopBranch = { ...input, id: `br-${Date.now()}` };
        setState((s) => ({
          ...s,
          branches: [...s.branches, branch],
          auditLogs: pushAudit(s.auditLogs, 'Super Admin', 'Added new shop branch', `${branch.name} (${branch.city})`),
        }));
        showToast(`Branch "${branch.name}" added`);
      },

      toggleBranchActive: (id) => {
        setState((s) => ({
          ...s,
          branches: s.branches.map((b) => (b.id === id ? { ...b, active: !b.active } : b)),
        }));
      },

      addBrand: (input) => {
        const brand: Brand = {
          ...input,
          categories: input.categories && input.categories.length > 0 ? input.categories : ['Two Wheeler'],
          id: `brd-${Date.now()}`,
        };
        setState((s) => ({
          ...s,
          brands: [...s.brands, brand],
          auditLogs: pushAudit(s.auditLogs, 'Super Admin', 'Added EV brand', brand.name),
        }));
        showToast(`Brand "${brand.name}" created`);
      },

      toggleBrandFeatured: (id) => {
        setState((s) => ({
          ...s,
          brands: s.brands.map((b) => (b.id === id ? { ...b, featured: !b.featured } : b)),
        }));
      },

      toggleBrandActive: (id) => {
        setState((s) => ({
          ...s,
          brands: s.brands.map((b) => (b.id === id ? { ...b, active: !b.active } : b)),
        }));
      },

      addProduct: (product, actor = 'Super Admin') => {
        setState((s) => {
          const existsBrand = s.brands.some((b) => b.name.toLowerCase() === product.brand.toLowerCase());
          const nextBrands = existsBrand
            ? s.brands
            : [
                ...s.brands,
                {
                  id: `brd-${Date.now()}`,
                  name: product.brand,
                  origin: 'India',
                  tagline: 'E-VEHICLES catalog brand',
                  accentColor: '#0f5f3c',
                  categories: [product.category],
                  featured: false,
                  active: true,
                },
              ];
          return {
            ...s,
            products: [product, ...s.products],
            brands: nextBrands,
            auditLogs: pushAudit(s.auditLogs, actor, 'Added product listing', `${product.title} (${product.images.length} photos)`),
          };
        });
        showToast(`${product.title} published live`);
      },

      updateProduct: (product, actor = 'Super Admin') => {
        setState((s) => ({
          ...s,
          products: s.products.map((p) => (p.id === product.id ? product : p)),
          auditLogs: pushAudit(s.auditLogs, actor, 'Updated product', product.title),
        }));
        showToast(`${product.title} updated`);
      },

      deleteProduct: (id, actor = 'Super Admin') => {
        setState((s) => {
          const target = s.products.find((p) => p.id === id);
          return {
            ...s,
            products: s.products.filter((p) => p.id !== id),
            cart: s.cart.filter((c) => c.productId !== id),
            wishlist: s.wishlist.filter((w) => w !== id),
            compareIds: s.compareIds.filter((c) => c !== id),
            auditLogs: pushAudit(s.auditLogs, actor, 'Deleted product', target?.title ?? id),
          };
        });
        showToast('Product removed');
      },

      setProductVerification: (id, status) => {
        setState((s) => {
          const target = s.products.find((p) => p.id === id);
          return {
            ...s,
            products: s.products.map((p) => (p.id === id ? { ...p, verificationStatus: status } : p)),
            auditLogs: pushAudit(s.auditLogs, 'Super Admin', `Marked product ${status}`, target?.title ?? id),
          };
        });
        showToast(`Status updated to ${status}`);
      },

      adjustBranchStock: (productId, branchId, delta, actor = 'Super Admin') => {
        setState((s) => {
          const branch = s.branches.find((b) => b.id === branchId);
          const prod = s.products.find((p) => p.id === productId);
          if (!prod || !branch) return s;
          const nextBranchStock = {
            ...prod.branchStock,
            [branchId]: Math.max(0, (prod.branchStock[branchId] ?? 0) + delta),
          };
          const move: StockMovement = {
            id: `STM-${Date.now().toString().slice(-5)}`,
            productId,
            productTitle: prod.title,
            branchId,
            branchName: branch.name,
            type: 'Manual Adjust',
            qtyChange: delta,
            reference: 'ADJ',
            actor,
            timestamp: nowLabel(),
          };
          return {
            ...s,
            products: s.products.map((p) =>
              p.id === productId ? { ...p, branchStock: nextBranchStock, stock: totalStockFromBranches(nextBranchStock) } : p
            ),
            stockMovements: [move, ...s.stockMovements.slice(0, 99)],
          };
        });
      },

      transferBranchStock: (productId, fromBranchId, toBranchId, qty, actor = 'Super Admin') => {
        if (fromBranchId === toBranchId || qty <= 0) return false;
        const prod = state.products.find((p) => p.id === productId);
        const fromBr = state.branches.find((b) => b.id === fromBranchId);
        const toBr = state.branches.find((b) => b.id === toBranchId);
        if (!prod || !fromBr || !toBr) return false;
        if ((prod.branchStock[fromBranchId] ?? 0) < qty) {
          showToast(`Insufficient stock at ${fromBr.name}`);
          return false;
        }
        setState((s) => {
          const target = s.products.find((p) => p.id === productId);
          if (!target) return s;
          const nextBs = {
            ...target.branchStock,
            [fromBranchId]: (target.branchStock[fromBranchId] ?? 0) - qty,
            [toBranchId]: (target.branchStock[toBranchId] ?? 0) + qty,
          };
          const ts = nowLabel();
          const ref = `TRF-${Math.floor(100 + Math.random() * 899)}`;
          return {
            ...s,
            products: s.products.map((p) =>
              p.id === productId ? { ...p, branchStock: nextBs, stock: totalStockFromBranches(nextBs) } : p
            ),
            stockMovements: [
              { id: `STM-I-${Date.now()}`, productId, productTitle: target.title, branchId: toBranchId, branchName: toBr.name, type: 'Transfer In', qtyChange: qty, reference: ref, actor, timestamp: ts },
              { id: `STM-O-${Date.now()}`, productId, productTitle: target.title, branchId: fromBranchId, branchName: fromBr.name, type: 'Transfer Out', qtyChange: -qty, reference: ref, actor, timestamp: ts },
              ...s.stockMovements.slice(0, 96),
            ],
            auditLogs: pushAudit(s.auditLogs, actor, `Transferred ${qty} units`, `${target.title} (${fromBr.name} → ${toBr.name})`),
          };
        });
        showToast(`Transferred ${qty} units to ${toBr.name}`);
        return true;
      },

      addSupplier: (input) => {
        const sup: Supplier = { ...input, id: `sup-${Date.now()}`, totalPurchased: 0 };
        setState((s) => ({
          ...s,
          suppliers: [sup, ...s.suppliers],
          auditLogs: pushAudit(s.auditLogs, 'Super Admin', 'Added supplier', sup.name),
        }));
        showToast(`Supplier "${sup.name}" added`);
      },

      recordPurchase: (input) => {
        setState((s) => {
          const sup = s.suppliers.find((x) => x.id === input.supplierId);
          const br = s.branches.find((x) => x.id === input.branchId);
          const prod = s.products.find((x) => x.id === input.productId);
          if (!sup || !br || !prod) return s;

          const base = input.qty * input.unitCost;
          const taxAmount = Math.round(base * 0.05);
          const totalCost = base + taxAmount;
          const id = `PUR-${Math.floor(910 + Math.random() * 900)}`;

          const purchase: PurchaseRecord = {
            ...input,
            id,
            supplierName: sup.name,
            branchName: br.name,
            productTitle: prod.title,
            sku: prod.sku,
            taxAmount,
            totalCost,
          };

          const nextBs = {
            ...prod.branchStock,
            [br.id]: (prod.branchStock[br.id] ?? 0) + input.qty,
          };

          return {
            ...s,
            purchases: [purchase, ...s.purchases],
            suppliers: s.suppliers.map((x) => (x.id === sup.id ? { ...x, totalPurchased: x.totalPurchased + totalCost } : x)),
            products: s.products.map((p) =>
              p.id === prod.id
                ? { ...p, costPrice: input.unitCost, branchStock: nextBs, stock: totalStockFromBranches(nextBs) }
                : p
            ),
            stockMovements: [
              {
                id: `STM-${Date.now()}`,
                productId: prod.id,
                productTitle: prod.title,
                branchId: br.id,
                branchName: br.name,
                type: 'Purchase In',
                qtyChange: input.qty,
                reference: id,
                actor: 'Super Admin',
                timestamp: nowLabel(),
              },
              ...s.stockMovements.slice(0, 98),
            ],
            auditLogs: pushAudit(s.auditLogs, 'Super Admin', `Recorded purchase ${id}`, `${sup.name} · ${prod.title} ×${input.qty}`),
          };
        });
        showToast('Purchase recorded & branch stock updated');
      },

      addStaff: (input) => {
        const branch = state.branches.find((b) => b.id === input.branchId) ?? state.branches[0];
        const staffMember: StaffMember = {
          ...input,
          id: `stf-${Date.now()}`,
          staffCode: `EMP-${Math.floor(110 + Math.random() * 880)}`,
          branchName: branch.name,
          assignedJobs: 0,
          createdAt: nowLabel().slice(0, 10),
        };
        setState((s) => ({
          ...s,
          staff: [staffMember, ...s.staff],
          auditLogs: pushAudit(s.auditLogs, 'Super Admin', 'Created staff & POS login', `${staffMember.name} (${staffMember.username})`),
        }));
        showToast(`Staff login created: ${staffMember.username}`);
        return staffMember;
      },

      updateStaffCredentials: (id, username, pin, posAccess) => {
        setState((s) => ({
          ...s,
          staff: s.staff.map((st) => (st.id === id ? { ...st, username: username.trim(), pin: pin.trim(), posAccess } : st)),
        }));
        showToast('Staff POS credentials updated');
      },

      updateStaffProfile: (id, updates) => {
        setState((s) => ({
          ...s,
          staff: s.staff.map((st) => (st.id === id ? { ...st, ...updates } : st)),
          auditLogs: pushAudit(s.auditLogs, updates.name ?? 'Staff', 'Updated staff profile/photo', id),
        }));
        showToast('Staff profile updated');
      },

      toggleStaffActive: (id) => {
        setState((s) => ({
          ...s,
          staff: s.staff.map((st) => (st.id === id ? { ...st, active: !st.active } : st)),
        }));
      },

      loginPosStaff: (username, pin, openingCash) => {
        const match = state.staff.find(
          (st) => st.username.toLowerCase() === username.trim().toLowerCase() && st.pin === pin.trim()
        );
        if (!match) return { ok: false, error: 'Invalid username or PIN. Check credentials in Super Admin → Staff.' };
        if (!match.active) return { ok: false, error: 'This staff account is currently inactive.' };
        if (!match.posAccess) return { ok: false, error: 'POS billing access is not enabled for this role.' };

        const previousDrawerAmount = Math.max(0, Math.round(state.branchDrawerCash[match.branchId] ?? 0));
        const openingAmount =
          typeof openingCash === 'number' && !Number.isNaN(openingCash)
            ? Math.max(0, Math.round(openingCash))
            : previousDrawerAmount;

        const newShift: PosShift = {
          id: `SHF-${Math.floor(1100 + Math.random() * 8800)}`,
          staffId: match.id,
          staffName: match.name,
          staffRole: match.role,
          branchId: match.branchId,
          branchName: match.branchName,
          openedAt: nowLabel(),
          previousDrawerAmount,
          openingAmount,
          cashSales: 0,
          nonCashSales: 0,
          totalBills: 0,
          expectedAmount: openingAmount,
          status: 'Open',
        };

        setState((s) => ({
          ...s,
          activePosStaffId: match.id,
          activePosShiftId: newShift.id,
          posShifts: [newShift, ...s.posShifts],
          branchDrawerCash: { ...s.branchDrawerCash, [match.branchId]: openingAmount },
          auditLogs: pushAudit(
            s.auditLogs,
            match.name,
            `Opened POS shift ${newShift.id}`,
            `${match.branchName} · Prev ₹${previousDrawerAmount.toLocaleString('en-IN')} → Start ₹${openingAmount.toLocaleString('en-IN')}`
          ),
        }));
        showToast(`Shift ${newShift.id} opened · Starting cash ₹${openingAmount.toLocaleString('en-IN')}`);
        return { ok: true, staff: match, shift: newShift };
      },

      closePosShiftAndSignOff: ({ countedCash, notes }) => {
        const cleanCounted = Math.max(0, Math.round(Number.isFinite(countedCash) ? countedCash : 0));
        let closedShift: PosShift | null = null;

        setState((s) => {
          const staffMember = s.staff.find((st) => st.id === s.activePosStaffId) ?? null;
          const existingShift = s.activePosShiftId
            ? s.posShifts.find((sh) => sh.id === s.activePosShiftId) ?? null
            : null;

          // Legacy session safety: if staff was logged in without an open shift record,
          // synthesize a shift from the branch drawer cash so Close Shift & Sign Off always works.
          const fallbackBranchId = existingShift?.branchId ?? staffMember?.branchId ?? s.branches[0]?.id ?? 'br-1';
          const fallbackBranchName =
            existingShift?.branchName ??
            staffMember?.branchName ??
            s.branches.find((b) => b.id === fallbackBranchId)?.name ??
            'Main Hub';
          const baseDrawer = Math.max(0, Math.round(s.branchDrawerCash[fallbackBranchId] ?? 0));

          const baseShift: PosShift = existingShift ?? {
            id: `SHF-${Math.floor(1100 + Math.random() * 8800)}`,
            staffId: staffMember?.id ?? 'legacy',
            staffName: staffMember?.name ?? 'POS Staff',
            staffRole: staffMember?.role ?? 'Cashier',
            branchId: fallbackBranchId,
            branchName: fallbackBranchName,
            openedAt: nowLabel(),
            previousDrawerAmount: baseDrawer,
            openingAmount: baseDrawer,
            cashSales: 0,
            nonCashSales: 0,
            totalBills: 0,
            expectedAmount: baseDrawer,
            status: 'Open',
          };

          const expectedAmount = baseShift.openingAmount + baseShift.cashSales;
          const variance = cleanCounted - expectedAmount;
          const varianceStatus: PosShift['varianceStatus'] =
            variance === 0 ? 'Exact' : variance > 0 ? 'Over' : 'Short';

          const completed: PosShift = {
            ...baseShift,
            closedAt: nowLabel(),
            expectedAmount,
            closingCountedAmount: cleanCounted,
            variance,
            varianceStatus,
            handoverToNext: cleanCounted,
            handoverNotes: notes?.trim() || undefined,
            status: 'Closed',
          };
          closedShift = completed;

          const nextShifts = existingShift
            ? s.posShifts.map((sh) => (sh.id === existingShift.id ? completed : sh))
            : [completed, ...s.posShifts];

          const varianceLabel =
            variance === 0 ? 'Exact' : variance > 0 ? `Over +₹${variance.toLocaleString('en-IN')}` : `Short -₹${Math.abs(variance).toLocaleString('en-IN')}`;

          return {
            ...s,
            activePosStaffId: null,
            activePosShiftId: null,
            posShifts: nextShifts,
            branchDrawerCash: { ...s.branchDrawerCash, [completed.branchId]: cleanCounted },
            auditLogs: pushAudit(
              s.auditLogs,
              completed.staffName,
              `Closed POS shift ${completed.id} (${varianceLabel})`,
              `${completed.branchName} · Handover ₹${cleanCounted.toLocaleString('en-IN')}`
            ),
          };
        });

        showToast(`Shift closed & signed off · Handover ₹${cleanCounted.toLocaleString('en-IN')}`);
        return closedShift;
      },

      logoutPosStaff: () => {
        setState((s) => ({ ...s, activePosStaffId: null, activePosShiftId: null }));
        showToast('Signed out of POS terminal');
      },

      addToCart: (productId, qty = 1) => {
        setState((s) => {
          const product = s.products.find((p) => p.id === productId);
          if (!product || product.stock <= 0) return s;
          const existing = s.cart.find((c) => c.productId === productId);
          const nextQty = Math.min(product.stock, (existing?.qty ?? 0) + qty);
          const cart = existing
            ? s.cart.map((c) => (c.productId === productId ? { ...c, qty: nextQty } : c))
            : [...s.cart, { productId, qty: nextQty }];
          return { ...s, cart };
        });
        showToast('Added to shopping bag');
      },

      updateCartQty: (productId, qty) => {
        setState((s) => {
          if (qty <= 0) return { ...s, cart: s.cart.filter((c) => c.productId !== productId) };
          const product = s.products.find((p) => p.id === productId);
          const capped = product ? Math.min(product.stock, qty) : qty;
          return { ...s, cart: s.cart.map((c) => (c.productId === productId ? { ...c, qty: capped } : c)) };
        });
      },

      removeFromCart: (productId) => setState((s) => ({ ...s, cart: s.cart.filter((c) => c.productId !== productId) })),
      clearCart: () => setState((s) => ({ ...s, cart: [] })),

      toggleWishlist: (productId) => {
        setState((s) => ({
          ...s,
          wishlist: s.wishlist.includes(productId) ? s.wishlist.filter((id) => id !== productId) : [...s.wishlist, productId],
        }));
      },

      toggleCompare: (productId) => {
        setState((s) => {
          if (s.compareIds.includes(productId)) return { ...s, compareIds: s.compareIds.filter((id) => id !== productId) };
          if (s.compareIds.length >= 3) {
            showToast('Compare up to 3 EV products');
            return s;
          }
          return { ...s, compareIds: [...s.compareIds, productId] };
        });
      },

      clearCompare: () => setState((s) => ({ ...s, compareIds: [] })),

      placeOrder: (orderInput) => {
        const prefix = orderInput.channel === 'POS' ? 'POS' : 'ORD';
        const order: Order = {
          ...orderInput,
          id: `${prefix}-${Math.floor(1100 + Math.random() * 8800)}`,
          createdAt: nowLabel(),
        };
        setState((s) => {
          const nextMoves: StockMovement[] = [];
          const nextProducts = s.products.map((p) => {
            const match = order.items.find((i) => i.productId === p.id);
            if (!match) return p;
            const brId = order.branchId || p.branchId;
            const nextBs = {
              ...p.branchStock,
              [brId]: Math.max(0, (p.branchStock[brId] ?? 0) - match.qty),
            };
            nextMoves.push({
              id: `STM-${Date.now()}-${p.id}`,
              productId: p.id,
              productTitle: p.title,
              branchId: brId,
              branchName: order.branchName,
              type: order.channel === 'POS' ? 'POS Sale' : 'Online Sale',
              qtyChange: -match.qty,
              reference: order.id,
              actor: order.cashierName ?? order.channel,
              timestamp: nowLabel(),
            });
            return { ...p, branchStock: nextBs, stock: totalStockFromBranches(nextBs) };
          });
          let nextShifts = s.posShifts;
          let nextDrawerCash = s.branchDrawerCash;
          if (order.channel === 'POS') {
            const cashAdded =
              order.paymentMethod === 'Cash'
                ? order.total
                : order.paymentMethod === 'Split Tender'
                ? Math.min(order.total, Math.max(0, Math.round(order.cashAmount ?? order.total / 2)))
                : 0;
            const nonCashAdded = Math.max(0, order.total - cashAdded);

            if (s.activePosShiftId && s.posShifts.some((sh) => sh.id === s.activePosShiftId && sh.status === 'Open')) {
              nextShifts = s.posShifts.map((sh) => {
                if (sh.id !== s.activePosShiftId) return sh;
                const nextCashSales = sh.cashSales + cashAdded;
                return {
                  ...sh,
                  cashSales: nextCashSales,
                  nonCashSales: sh.nonCashSales + nonCashAdded,
                  totalBills: sh.totalBills + 1,
                  expectedAmount: sh.openingAmount + nextCashSales,
                };
              });
            }
            if (cashAdded > 0 && order.branchId) {
              nextDrawerCash = {
                ...s.branchDrawerCash,
                [order.branchId]: Math.max(0, (s.branchDrawerCash[order.branchId] ?? 0) + cashAdded),
              };
            }
          }

          return {
            ...s,
            products: nextProducts,
            stockMovements: [...nextMoves, ...s.stockMovements].slice(0, 100),
            orders: [order, ...s.orders],
            posShifts: nextShifts,
            branchDrawerCash: nextDrawerCash,
            cart: order.channel === 'POS' ? s.cart : [],
            auditLogs: pushAudit(s.auditLogs, order.cashierName ?? order.channel, `Completed ${order.channel} order`, `${order.id} · ₹${order.total.toLocaleString('en-IN')}`),
          };
        });
        showToast(`${order.id} confirmed & branch stock updated`);
        return order;
      },

      updateOrderStatus: (orderId, status) => {
        setState((s) => ({
          ...s,
          orders: s.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
          auditLogs: pushAudit(s.auditLogs, 'Operations', `Order status -> ${status}`, orderId),
        }));
        showToast(`${orderId} updated to ${status}`);
      },

      addOrderReview: (orderId, rating, feedback) => {
        const cleanRating = Math.min(5, Math.max(1, Math.round(rating)));
        const cleanFeedback = feedback.trim();
        if (!cleanFeedback) return;

        setState((s) => {
          const order = s.orders.find((o) => o.id === orderId);
          if (!order || order.status !== 'Delivered') return s;
          const stamp = nowLabel();
          const firstItem = order.items[0];
          const reviewId = `REV-ORD-${order.id}`;
          const existingRevIdx = s.reviews.findIndex((r) => r.orderId === order.id);

          const linkedReview: Review = {
            id: existingRevIdx >= 0 ? s.reviews[existingRevIdx].id : reviewId,
            orderId: order.id,
            productId: firstItem?.productId,
            productTitle: firstItem?.title ?? `Order ${order.id}`,
            customerName: order.customerName,
            rating: cleanRating,
            title: `${cleanRating}★ Order Feedback (${order.id})`,
            comment: cleanFeedback,
            type: 'Product',
            verifiedPurchase: true,
            status: 'Published',
            createdAt: stamp.slice(0, 10),
          };

          const nextReviews =
            existingRevIdx >= 0
              ? s.reviews.map((r, i) => (i === existingRevIdx ? linkedReview : r))
              : [linkedReview, ...s.reviews];

          const nextProducts =
            existingRevIdx < 0 && firstItem?.productId
              ? s.products.map((p) => {
                  if (p.id !== firstItem.productId) return p;
                  const count = p.reviewCount + 1;
                  const avg = Number(((p.rating * p.reviewCount + cleanRating) / count).toFixed(1));
                  return { ...p, rating: avg, reviewCount: count };
                })
              : s.products;

          return {
            ...s,
            orders: s.orders.map((o) =>
              o.id === orderId
                ? { ...o, orderRating: cleanRating, orderFeedback: cleanFeedback, ratedAt: stamp }
                : o
            ),
            reviews: nextReviews,
            products: nextProducts,
            auditLogs: pushAudit(
              s.auditLogs,
              order.customerName,
              `Rated delivered order ${order.id}`,
              `${cleanRating}★ · ${firstItem?.title ?? order.id}`
            ),
          };
        });
        showToast(`Thank you! ${cleanRating}★ feedback linked to ${orderId}`);
      },

      addServiceBooking: (input) => {
        const br = state.branches.find((b) => b.id === input.branchId) ?? state.branches[0];
        const booking: ServiceBooking = {
          ...input,
          id: `SRV-${Math.floor(310 + Math.random() * 680)}`,
          branchName: br.name,
          status: 'Requested',
          createdAt: nowLabel(),
        };
        setState((s) => ({
          ...s,
          services: [booking, ...s.services],
          auditLogs: pushAudit(s.auditLogs, booking.customerName, 'Booked service job', `${booking.id} · ${br.name}`),
        }));
        showToast(`Service ${booking.id} booked at ${br.name}`);
        return booking;
      },

      updateServiceJob: (id, updates) => {
        setState((s) => ({
          ...s,
          services: s.services.map((srv) => (srv.id === id ? { ...srv, ...updates } : srv)),
        }));
        showToast(`Service job ${id} updated`);
      },

      addReview: (input) => {
        const review: Review = {
          ...input,
          id: `REV-${Date.now().toString().slice(-4)}`,
          status: 'Published',
          createdAt: nowLabel().slice(0, 10),
        };
        setState((s) => {
          const nextProducts = review.productId
            ? s.products.map((p) => {
                if (p.id !== review.productId) return p;
                const count = p.reviewCount + 1;
                const avg = Number(((p.rating * p.reviewCount + review.rating) / count).toFixed(1));
                return { ...p, rating: avg, reviewCount: count };
              })
            : s.products;
          return {
            ...s,
            reviews: [review, ...s.reviews],
            products: nextProducts,
            auditLogs: pushAudit(s.auditLogs, review.customerName, 'Submitted customer review', `${review.productTitle} (${review.rating}★)`),
          };
        });
        showToast('Thank you! Review published & sent to Super Admin');
      },

      updateReviewStatus: (id, status, adminReply) => {
        setState((s) => ({
          ...s,
          reviews: s.reviews.map((r) => (r.id === id ? { ...r, status, adminReply: adminReply ?? r.adminReply } : r)),
        }));
        showToast(`Review marked ${status}`);
      },

      toggleCoupon: (code) => {
        setState((s) => ({
          ...s,
          coupons: s.coupons.map((c) => (c.code === code ? { ...c, active: !c.active } : c)),
        }));
      },

      addCoupon: (coupon) => {
        setState((s) => ({ ...s, coupons: [coupon, ...s.coupons] }));
        showToast(`Coupon ${coupon.code} added`);
      },

      resolveComplaint: (id) => {
        setState((s) => ({
          ...s,
          complaints: s.complaints.map((c) => (c.id === id ? { ...c, status: 'Resolved' } : c)),
        }));
        showToast(`Ticket ${id} resolved`);
      },

      addComplaint: (input) => {
        const ticket: Complaint = {
          ...input,
          id: `CMP-${Math.floor(45 + Math.random() * 900)}`,
          status: 'Open',
          createdAt: nowLabel(),
        };
        setState((s) => ({ ...s, complaints: [ticket, ...s.complaints] }));
        showToast(`Ticket ${ticket.id} submitted`);
      },

      holdPosBill: (bill) => {
        setState((s) => ({
          ...s,
          heldBills: [{ ...bill, id: `HLD-${Math.floor(100 + Math.random() * 899)}`, heldAt: nowLabel() }, ...s.heldBills],
        }));
        showToast('Bill placed on hold');
      },

      removeHeldPosBill: (id) => setState((s) => ({ ...s, heldBills: s.heldBills.filter((b) => b.id !== id) })),

      resetDemoData: () => {
        localStorage.removeItem(STORAGE_KEY);
        setState(getDefaults());
        showToast('E-VEHICLES demo data reset to fresh defaults');
      },
    }),
    [state, toast]
  );

  return <CycleHubContext.Provider value={value}>{children}</CycleHubContext.Provider>;
}

export function useCycleHub() {
  const ctx = useContext(CycleHubContext);
  if (!ctx) throw new Error('useCycleHub must be used within CycleHubProvider');
  return ctx;
}
