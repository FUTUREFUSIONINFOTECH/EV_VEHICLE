export type WorkspaceView = 'website' | 'mobile' | 'admin' | 'seller' | 'dual';

export type ThemeId =
  | 'emerald'
  | 'cobalt'
  | 'crimson'
  | 'indigo'
  | 'terracotta'
  | 'teal'
  | 'plum'
  | 'carbon';

export type Language = 'en' | 'ta';

export type ProductGroup = 'vehicle' | 'component' | 'accessory';

export type CycleCategory =
  | 'Two Wheeler'
  | 'Three Wheeler'
  | 'Four Wheeler'
  | 'Commercial Vehicles'
  | 'Passenger Vehicles'
  | 'Special Purpose Vehicles'
  | 'EV Components & Accessories';

export type EVCategory = CycleCategory;

export type ProductCondition = 'New' | 'Used';
export type UsedGrade = 'Excellent' | 'Good' | 'Fair' | 'For Parts';
export type VerificationStatus = 'Approved' | 'Pending Verification' | 'Rejected';

export interface ShopBranch {
  id: string;
  code: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  managerName: string;
  hours: string;
  serviceModes: ('Shop Visit' | 'Home Service' | 'Pickup & Drop')[];
  monthlyTarget: number;
  active: boolean;
}

export interface Brand {
  id: string;
  name: string;
  origin: string;
  tagline: string;
  accentColor: string;
  categories: CycleCategory[];
  featured: boolean;
  active: boolean;
}

export interface WarrantyDetails {
  vehicleWarranty: string;       // e.g. "3 Years / 30,000 km"
  batteryWarranty: string;       // e.g. "8 Years / 1,60,000 km (≥70% SoH)"
  motorWarranty: string;         // e.g. "5 Years / 80,000 km"
  chargerWarranty: string;       // e.g. "2 Years standard replacement"
  coverageTerms: string;         // Full details of covered parts/services
  exclusions: string;            // Exclusions & care terms
  extendedAvailable: boolean;    // Optional extended plan
  extendedCost?: number;         // Extended plan price in INR
}

export interface ProductSpecs {
  batteryCapacity: string;       // e.g. "45 kWh"
  batteryChemistry: string;      // e.g. "LFP (Lithium Iron Phosphate)"
  claimedRange: string;          // e.g. "489 km (MIDC)"
  motorPower: string;            // e.g. "106 kW"
  topSpeed: string;              // e.g. "150 km/h"
  chargingTime: string;          // e.g. "56 mins (10–80% DC)"
  fastCharging: string;          // e.g. "Yes · 50 kW CCS2"
  ipRating: string;              // e.g. "IP67 Battery & Motor"
  payloadOrSeating: string;      // e.g. "5 Seats" or "1,000 kg Payload"
  modelYear: string;             // e.g. "2026"
  color: string;
  // Optional compatibility metadata for compact cards/tables
  wheelSize?: string;
  frameSize?: string;
  gearType?: string;
  frameMaterial?: string;
  weight?: string;
  brakes?: string;
  ageGroup?: string;
}

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  title: string;
  brand: string;
  group: ProductGroup;
  category: CycleCategory;
  subcategory: string;
  condition: ProductCondition;
  usedGrade?: UsedGrade;
  purchaseYear?: string;
  knownDefects?: string;
  frameSerial?: string;          // VIN / Chassis / Battery Serial Number
  costPrice: number;
  price: number;
  discountPercent: number;
  stock: number;
  branchStock: Record<string, number>;
  lowStockThreshold: number;
  branchId: string;
  branchName: string;
  images: string[];
  description: string;
  warrantyMonths: number;        // Primary vehicle/product warranty in months
  warranty: WarrantyDetails;     // Full EV warranty breakdown (Vehicle/Battery/Motor/Charger)
  returnDays: number;
  emiAvailable: boolean;
  tradeInEligible: boolean;
  storePickup: boolean;
  rating: number;
  reviewCount: number;
  verificationStatus: VerificationStatus;
  specs: ProductSpecs;
  featured?: boolean;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  gstNumber: string;
  category: string;
  totalPurchased: number;
}

export interface PurchaseRecord {
  id: string;
  invoiceNumber: string;
  supplierId: string;
  supplierName: string;
  branchId: string;
  branchName: string;
  productId: string;
  productTitle: string;
  sku: string;
  qty: number;
  unitCost: number;
  taxAmount: number;
  totalCost: number;
  paymentStatus: 'Paid' | 'Credit Pending' | 'Partial';
  receivedDate: string;
  notes?: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productTitle: string;
  branchId: string;
  branchName: string;
  type: 'Purchase In' | 'Online Sale' | 'POS Sale' | 'Transfer Out' | 'Transfer In' | 'Manual Adjust';
  qtyChange: number;
  reference: string;
  actor: string;
  timestamp: string;
}

export type OrderStatus =
  | 'Order Created'
  | 'Accepted'
  | 'Packed'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled'
  | 'Return Requested';

export interface OrderItem {
  productId: string;
  title: string;
  brand: string;
  sku: string;
  image: string;
  qty: number;
  price: number;
  costPrice: number;
  serialNumber?: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  address: string;
  branchId: string;
  branchName: string;
  channel: 'Website' | 'Mobile App' | 'POS';
  fulfillment: 'Home Delivery' | 'Store Pickup';
  paymentMethod: 'UPI' | 'Online Card' | 'Cash on Delivery' | 'EMI' | 'Cash' | 'Split Tender';
  paymentStatus: 'Paid' | 'Pending COD' | 'Refunded';
  cashierName?: string;
  cashAmount?: number;
  couponCode?: string;
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  items: OrderItem[];
  orderRating?: number;
  orderFeedback?: string;
  ratedAt?: string;
  createdAt: string;
}

export type ServiceMode = 'Shop Visit' | 'Home Service' | 'Pickup & Drop';
export type ServiceStatus =
  | 'Requested'
  | 'Confirmed'
  | 'Mechanic Assigned'
  | 'Inspection'
  | 'Estimate Awaiting Approval'
  | 'Repair in Progress'
  | 'Ready for Delivery'
  | 'Completed';

export interface ServiceBooking {
  id: string;
  customerName: string;
  customerPhone: string;
  bicycleName: string; // Vehicle model name
  frameSerial?: string; // VIN / Battery serial
  serviceType: string;
  mode: ServiceMode;
  address: string;
  preferredSlot: string;
  branchId: string;
  branchName: string;
  mechanicId?: string;
  mechanicName?: string;
  estimateAmount: number;
  status: ServiceStatus;
  notes?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  orderId?: string;
  productId?: string;
  productTitle: string;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  type: 'Product' | 'Service' | 'Shop';
  verifiedPurchase: boolean;
  status: 'Published' | 'Pending' | 'Hidden';
  adminReply?: string;
  createdAt: string;
}

export interface Coupon {
  code: string;
  title: string;
  discountType: 'percent' | 'fixed';
  value: number;
  minSpend: number;
  maxDiscount: number;
  active: boolean;
  usedCount: number;
}

export interface Complaint {
  id: string;
  subject: string;
  customerName: string;
  orderId?: string;
  branchName: string;
  category: 'Delivery' | 'Quality' | 'Service' | 'Refund' | 'Warranty';
  severity: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Review' | 'Resolved';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export type StaffRole = 'Branch Manager' | 'Cashier' | 'Sales Executive' | 'Mechanic' | 'Inventory Staff' | 'Delivery Staff';

export interface StaffMember {
  id: string;
  staffCode: string;
  name: string;
  photoUrl?: string;
  role: StaffRole;
  branchId: string;
  branchName: string;
  phone: string;
  email: string;
  username: string;
  pin: string;
  posAccess: boolean;
  active: boolean;
  assignedJobs: number;
  createdAt: string;
}

export interface CustomerProfile {
  signedIn: boolean;
  name: string;
  email: string;
  phone: string;
  address: string;
  preferredBranchId: string;
  photoUrl?: string;
  notifyOrders: boolean;
  notifyOffers: boolean;
  password: string;
}

export interface AdminProfile {
  signedIn: boolean;
  name: string;
  email: string;
  phone: string;
  designation: string;
  companyName: string;
  photoUrl?: string;
  notifyLowStock: boolean;
  notifyReviews: boolean;
  password: string;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface HeldPosBill {
  id: string;
  customerName: string;
  customerPhone: string;
  items: { productId: string; qty: number }[];
  heldAt: string;
}

export interface PosShift {
  id: string;
  staffId: string;
  staffName: string;
  staffRole: string;
  branchId: string;
  branchName: string;
  openedAt: string;
  closedAt?: string;
  previousDrawerAmount: number;
  openingAmount: number;
  cashSales: number;
  nonCashSales: number;
  totalBills: number;
  expectedAmount: number;
  closingCountedAmount?: number;
  variance?: number;
  varianceStatus?: 'Exact' | 'Over' | 'Short';
  handoverToNext?: number;
  handoverNotes?: string;
  status: 'Open' | 'Closed';
}
