// Domain Models for DukaanKhata

export type ShopStatus = 'ACTIVE' | 'DISABLED';
export type UserRole = 'admin' | 'shop_owner';

export type PaymentStatus = 'PAID' | 'CREDIT' | 'PARTIAL';
export type PaymentMode = 'CASH' | 'UPI' | 'CREDIT' | 'SPLIT';
export type TransactionType = 'CREDIT' | 'PAYMENT';

export interface Shop {
  id: string;
  name: string;
  ownerName: string;
  phone: string;
  ownerEmail: string;
  ownerUid: string;
  address?: string;
  memoNotes?: string;
  currency: string;
  status: ShopStatus;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string; // Matches Firebase Auth UID
  email: string;
  name?: string;
  bio?: string;
  phone?: string;
  role: UserRole;
  shopId?: string; // Present for shop_owner
  status: ShopStatus;
  createdAt: string;
}

export interface Customer {
  id: string;
  shopId: string;
  name: string;
  phone: string;
  address?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  shopId: string;
  name: string;
  price: number;
  unit: string; // "pcs", "strip", "box", "kg", "packet"
  sku?: string;
  purchasePrice?: number;
  createdAt: string;
  updatedAt: string;
}

export interface BillItem {
  id: string;
  productId?: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  totalPrice: number;
}

export interface Bill {
  id: string;
  shopId: string;
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  billNumber: string;
  subtotal: number;
  discount: number;
  grandTotal: number;
  paidAmount: number;
  creditAmount: number;
  paymentStatus: PaymentStatus;
  paymentMode: PaymentMode;
  items: BillItem[];
  billDate: string;
  createdAt: string;
}

export interface LedgerTransaction {
  id: string;
  shopId: string;
  customerId: string;
  billId?: string;
  transactionType: TransactionType; // CREDIT (Udhaar +) | PAYMENT (Jama -)
  amount: number;
  paymentMethod?: 'CASH' | 'UPI' | 'BILL_CREDIT' | 'BANK_TRANSFER';
  notes?: string;
  transactionDate: string;
  createdAt: string;
}

// Assistant Types
export type AssistantIntent =
  | 'CREATE_BILL'
  | 'RECORD_PAYMENT'
  | 'ADD_CREDIT'
  | 'GET_CUSTOMER'
  | 'GET_LEDGER'
  | 'UPDATE_CUSTOMER'
  | 'GET_TODAY_SALES'
  | 'SEND_STATEMENT'
  | 'UNKNOWN';

export interface AssistantAction {
  intent: AssistantIntent;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  amount?: number;
  paymentMethod?: 'CASH' | 'UPI';
  notes?: string;
  requiresConfirmation: boolean;
  confirmationMessage?: string;
}

export interface AssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  action?: AssistantAction;
  options?: Array<{
    label: string;
    actionKey?: string;
    payload?: any;
  }>;
  status?: 'pending' | 'confirmed' | 'cancelled' | 'executed';
}

export interface ReportSummary {
  todaySales: number;
  todayBillsCount: number;
  todayPaymentsReceived: number;
  todayCreditGiven: number;
  totalOutstanding: number;
  totalCustomers: number;
  recentActivity: Array<{
    id: string;
    type: 'BILL' | 'PAYMENT' | 'CREDIT';
    title: string;
    subtitle: string;
    amount: number;
    timestamp: string;
    statusBadge?: string;
  }>;
}
