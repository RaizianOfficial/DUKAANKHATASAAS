import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { LoginView } from '@/components/auth/LoginView';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { ShopSuspendedView } from '@/components/auth/ShopSuspendedView';

import { Header } from '@/components/layout/Header';
import { BottomNav, type TabType } from '@/components/layout/BottomNav';
import { DesktopSidebar } from '@/components/layout/DesktopSidebar';
import { MoreSheet } from '@/components/layout/MoreSheet';
import { DashboardView } from '@/components/dashboard/DashboardView';
import { BillingView } from '@/components/billing/BillingView';
import { KhataView } from '@/components/khata/KhataView';
import { CustomersView } from '@/components/customers/CustomersView';
import { ProductsView } from '@/components/products/ProductsView';
import { ReportsView } from '@/components/reports/ReportsView';
import { AssistantView } from '@/components/assistant/AssistantView';
import { SettingsView } from '@/components/settings/SettingsView';
import { CashMemoModal } from '@/components/billing/CashMemoModal';
import { BillScannerModal } from '@/components/scanner/BillScannerModal';
import { PwaInstallPrompt } from '@/components/pwa/PwaInstallPrompt';

import { CustomerService } from '@/services/firebase/customer.service';
import { ProductService } from '@/services/firebase/product.service';
import { BillingService } from '@/services/firebase/billing.service';
import { LedgerService } from '@/services/firebase/ledger.service';
import { ShopService } from '@/services/firebase/shop.service';
import { VoiceService } from '@/lib/voice';
import confetti from 'canvas-confetti';
import type { Customer, Product, Bill, Shop, LedgerTransaction } from '@/types';

export const App: React.FC = () => {
  const {
    currentUser,
    userProfile,
    shop: authShop,
    isAdmin,
    isShopOwner,
    isShopActive,
    loading,
    logout,
  } = useAuth();

  // Active verified shop state (synchronized in real-time)
  const [liveShop, setLiveShop] = useState<Shop | null>(authShop);

  // Tenant Collections (Zero Dummy Data - Starts Clean)
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [transactions, setTransactions] = useState<LedgerTransaction[]>([]);

  // Navigation state
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);

  // Cross-view selection
  const [selectedCustomerIdForKhata, setSelectedCustomerIdForKhata] = useState<string | undefined>();
  const [preselectedCustForBilling, setPreselectedCustForBilling] = useState<string | undefined>();

  // Active Cash Memo Modal
  const [activeMemoBill, setActiveMemoBill] = useState<Bill | null>(null);

  // Active Bill QR Scanner Modal
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  // Voice feedback
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);

  // Sync authShop into liveShop
  useEffect(() => {
    if (authShop) {
      setLiveShop(authShop);
    }
  }, [authShop]);

  // Set up real-time Firestore listeners for the authenticated shop
  useEffect(() => {
    if (!liveShop?.id || !isShopActive) {
      setCustomers([]);
      setProducts([]);
      setBills([]);
      setTransactions([]);
      return;
    }

    const shopId = liveShop.id;

    // 1. Subscribe to customers
    const unsubCustomers = CustomerService.subscribeCustomers(shopId, setCustomers);

    // 2. Subscribe to products
    const unsubProducts = ProductService.subscribeProducts(shopId, setProducts);

    // 3. Subscribe to bills
    const unsubBills = BillingService.subscribeBills(shopId, setBills);

    // 4. Subscribe to ledger transactions
    const unsubLedger = LedgerService.subscribeTransactions(shopId, setTransactions);

    // 5. Watch shop profile changes
    const unsubShop = ShopService.subscribeShop(shopId, (updated) => {
      if (updated) setLiveShop(updated);
    });

    return () => {
      unsubCustomers();
      unsubProducts();
      unsubBills();
      unsubLedger();
      unsubShop();
    };
  }, [liveShop?.id, isShopActive]);

  // 1. Loading Splash Screen
  if (loading) {
    return (
      <div className="min-h-screen bg-bg-base text-text-primary flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center space-y-4 animate-fade-in">
          <img
            src="/icons/icon-192.png"
            alt="LEKHA"
            className="w-14 h-14 rounded-2xl shadow-lg border border-border-subtle"
          />
          <div className="w-7 h-7 border-2 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-xs font-mono text-text-secondary">Loading LEKHA...</p>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated Screen
  if (!currentUser) {
    return (
      <LoginView
        onLoginSuccess={(role) => {
          if (role === 'admin') {
            window.history.pushState({}, '', '/admin');
          } else {
            window.history.pushState({}, '', '/dashboard');
          }
        }}
      />
    );
  }

  // 3. Admin Platform Dashboard
  if (isAdmin) {
    return <AdminDashboard />;
  }

  // 4. Shop Suspended / Deactivated Screen
  if (!isShopActive) {
    return <ShopSuspendedView />;
  }

  // 5. Shop Owner Workspace (Active Verified Shop)
  const currentShop: Shop = liveShop || {
    id: userProfile?.shopId || 'shop_unknown',
    name: 'Verified Shop',
    ownerName: 'Shopkeeper',
    phone: '',
    ownerEmail: currentUser.email || '',
    ownerUid: currentUser.uid,
    currency: 'INR',
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Math Helpers (Derived strictly from transactions)
  const getCustomerOutstanding = (customerId: string) => {
    return LedgerService.calculateCustomerOutstanding(transactions, customerId);
  };

  const getCustomerTransactions = (customerId: string) => {
    return transactions
      .filter((t) => t.customerId === customerId)
      .sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime());
  };

  const totalOutstanding = LedgerService.calculateTotalOutstanding(customers, transactions);

  // Today metrics
  const todayBills = bills.filter(
    (b) => new Date(b.billDate).toDateString() === new Date().toDateString()
  );
  const todaySales = todayBills.reduce((sum, b) => sum + b.grandTotal, 0);

  // Recent activity stream
  const recentActivity = [
    ...bills.map((b) => ({
      id: b.id,
      type: 'BILL' as const,
      title: `${b.billNumber} • ${b.customerName}`,
      subtitle: `${b.items.length} items (${b.paymentMode})`,
      amount: b.grandTotal,
      timestamp: b.billDate,
      statusBadge: b.paymentStatus,
    })),
    ...transactions
      .filter((t) => !t.billId)
      .map((t) => {
        const cust = customers.find((c) => c.id === t.customerId);
        return {
          id: t.id,
          type: t.transactionType,
          title: t.transactionType === 'PAYMENT' ? 'Payment (Jama)' : 'Udhaar Entry',
          subtitle: cust ? cust.name : 'Customer',
          amount: t.amount,
          timestamp: t.transactionDate,
          statusBadge: t.transactionType === 'PAYMENT' ? 'PAYMENT' : 'CREDIT',
        };
      }),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 10);

  // Handlers calling live Firestore subcollection services
  const handleGenerateBill = async (
    billData: Omit<Bill, 'id' | 'billNumber' | 'createdAt' | 'shopId'>
  ): Promise<Bill> => {
    const created = await BillingService.createBillWithLedger(
      currentShop.id,
      billData,
      bills.length
    );

    // Subtle celebration
    try {
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 } });
    } catch {}

    // Hindi Voice Feedback
    if (voiceEnabled) {
      VoiceService.speak(
        `${created.customerName} ka ${Math.round(created.grandTotal)} rupaye ka bill generate ho gaya hai.`,
        true
      );
    }

    return created;
  };

  const handleRecordPayment = async (
    customerId: string,
    amount: number,
    method: any = 'CASH',
    notes?: string
  ) => {
    const cust = customers.find((c) => c.id === customerId);
    await LedgerService.recordPayment(currentShop.id, customerId, amount, method, notes);

    if (voiceEnabled && cust) {
      const newDue = Math.max(0, getCustomerOutstanding(customerId) - amount);
      VoiceService.speak(
        `${cust.name} ka ${amount} rupaye payment record kar diya gaya hai. Ab bacha hua balance ${newDue} rupaye hai.`,
        true
      );
    }
  };

  const handleAddCredit = async (customerId: string, amount: number, notes?: string) => {
    await LedgerService.addCredit(currentShop.id, customerId, amount, notes);
  };

  const handleAddCustomer = async (
    customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'shopId'>
  ): Promise<Customer> => {
    return await CustomerService.addCustomer(currentShop.id, customer);
  };

  const handleUpdateCustomer = async (id: string, updates: Partial<Customer>) => {
    await CustomerService.updateCustomer(currentShop.id, id, updates);
  };

  const handleAddProduct = async (
    product: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'shopId'>
  ) => {
    await ProductService.addProduct(currentShop.id, product);
  };

  const handleUpdateShop = async (updates: Partial<Shop>) => {
    await ShopService.updateShopProfile(currentShop.id, updates);
  };

  return (
    <div className="min-h-screen bg-bg-base text-text-primary flex flex-col selection:bg-emerald-500/20">
      {/* PWA Install Notification */}
      <PwaInstallPrompt />

      {/* Top Header */}
      <Header
        shop={currentShop}
        voiceEnabled={voiceEnabled}
        onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
        onOpenAssistant={() => setActiveTab('assistant')}
        onOpenSettings={() => setActiveTab('settings')}
        onLogout={() => logout()}
      />

      {/* Main Body Grid */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Desktop Left Sidebar */}
        <DesktopSidebar activeTab={activeTab} onChangeTab={setActiveTab} />

        {/* Main Content Area */}
        <main className="flex-1 p-3 sm:p-6 lg:p-8 min-w-0">
          {activeTab === 'dashboard' && (
            <DashboardView
              shop={currentShop}
              todaySales={todaySales}
              todayBillsCount={todayBills.length}
              totalOutstanding={totalOutstanding}
              totalCustomers={customers.length}
              recentActivity={recentActivity}
              onNavigate={setActiveTab}
              onRecordPayment={() => {
                if (customers.length > 0) {
                  setSelectedCustomerIdForKhata(customers[0].id);
                }
                setActiveTab('khata');
              }}
              onAddCustomer={() => setActiveTab('customers')}
            />
          )}

          {activeTab === 'billing' && (
            <BillingView
              customers={customers}
              products={products}
              bills={bills}
              onGenerateBill={handleGenerateBill}
              onOpenBillDetails={(bill) => setActiveMemoBill(bill)}
              onQuickAddCustomer={(name, phone) => handleAddCustomer({ name, phone })}
              preselectedCustomerId={preselectedCustForBilling}
            />
          )}

          {activeTab === 'khata' && (
            <KhataView
              customers={customers}
              shop={currentShop}
              getCustomerOutstanding={getCustomerOutstanding}
              getCustomerTransactions={getCustomerTransactions}
              onRecordPayment={handleRecordPayment}
              onNavigateToBill={(customerId) => {
                setPreselectedCustForBilling(customerId);
                setActiveTab('billing');
              }}
              selectedCustomerId={selectedCustomerIdForKhata}
              onSelectCustomer={setSelectedCustomerIdForKhata}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersView
              customers={customers}
              getCustomerOutstanding={getCustomerOutstanding}
              onAddCustomer={handleAddCustomer}
              onUpdateCustomer={handleUpdateCustomer}
              onOpenCustomerKhata={(customerId) => {
                setSelectedCustomerIdForKhata(customerId);
                setActiveTab('khata');
              }}
              onOpenCustomerBilling={(customerId) => {
                setPreselectedCustForBilling(customerId);
                setActiveTab('billing');
              }}
            />
          )}

          {activeTab === 'products' && (
            <ProductsView products={products} onAddProduct={handleAddProduct} />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              bills={bills}
              transactions={transactions}
              totalOutstanding={totalOutstanding}
              shop={currentShop}
            />
          )}

          {activeTab === 'assistant' && (
            <AssistantView
              shop={currentShop}
              customers={customers}
              transactions={transactions}
              bills={bills}
              onRecordPayment={handleRecordPayment}
              onAddCredit={handleAddCredit}
              voiceEnabled={voiceEnabled}
              onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
              onNavigate={setActiveTab}
              onOpenCustomerKhata={(customerId) => {
                setSelectedCustomerIdForKhata(customerId);
                setActiveTab('khata');
              }}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              shop={currentShop}
              onUpdateShop={handleUpdateShop}
              voiceEnabled={voiceEnabled}
              onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onOpenMore={() => setIsMoreSheetOpen(true)}
        onQuickScan={() => setIsScannerOpen(true)}
      />

      {/* Mobile "More" Drawer */}
      <MoreSheet
        isOpen={isMoreSheetOpen}
        onClose={() => setIsMoreSheetOpen(false)}
        shop={currentShop}
        onSelectTab={setActiveTab}
        onLogout={() => logout()}
      />

      {/* Cash Memo Receipt Modal */}
      <CashMemoModal
        bill={activeMemoBill}
        shop={currentShop}
        onClose={() => setActiveMemoBill(null)}
      />

      {/* Bill QR Scanner Modal */}
      <BillScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        bills={bills}
        onSelectBill={(scannedBill) => {
          setIsScannerOpen(false);
          setActiveMemoBill(scannedBill);
          if (voiceEnabled) {
            VoiceService.speak(
              `Bill number ${scannedBill.billNumber} mil gaya hai. Total amount ${Math.round(scannedBill.grandTotal)} rupaye hai.`,
              true
            );
          }
        }}
      />
    </div>
  );
};
