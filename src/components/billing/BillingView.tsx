import React, { useState } from 'react';
import {
  Receipt,
  Plus,
  Trash2,
  Search,
  UserCheck,
  UserPlus,
  ArrowRight,
  History,
  CheckCircle2,
  CreditCard,
  Banknote,
  Split,
  Printer,
  ChevronDown,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Customer, Product, Bill, BillItem, PaymentMode } from '@/types';

interface BillingViewProps {
  customers: Customer[];
  products: Product[];
  bills: Bill[];
  onGenerateBill: (billData: Omit<Bill, 'id' | 'billNumber' | 'createdAt' | 'shopId'>) => Promise<Bill> | Bill;
  onOpenBillDetails: (bill: Bill) => void;
  onQuickAddCustomer: (name: string, phone: string) => Promise<Customer> | Customer;
  preselectedCustomerId?: string;
}

export const BillingView: React.FC<BillingViewProps> = ({
  customers,
  products,
  bills,
  onGenerateBill,
  onOpenBillDetails,
  onQuickAddCustomer,
  preselectedCustomerId,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'new' | 'history'>('new');

  // Billing State
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    preselectedCustomerId || ''
  );
  const [customerSearch, setCustomerSearch] = useState('');
  const [isCustomerDropdownOpen, setIsCustomerDropdownOpen] = useState(false);

  // Line items
  const [items, setItems] = useState<BillItem[]>([
    {
      id: 'item_1',
      itemName: '',
      quantity: 1,
      unitPrice: 0,
      discount: 0,
      totalPrice: 0,
    },
  ]);

  // Bill-level discount and payment mode
  const [billDiscount, setBillDiscount] = useState<number>(0);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('CASH');
  const [splitPaidAmount, setSplitPaidAmount] = useState<number>(0);

  // Quick Add Customer Dialog state
  const [showQuickAddCust, setShowQuickAddCust] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');

  // History Search
  const [historySearch, setHistorySearch] = useState('');

  // Selected customer record
  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

  // Filtered customer list for picker
  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.phone.includes(customerSearch)
  );

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const grandTotal = Math.max(0, subtotal - (billDiscount || 0));

  let paidAmount = 0;
  let creditAmount = 0;

  if (paymentMode === 'CASH' || paymentMode === 'UPI') {
    paidAmount = grandTotal;
    creditAmount = 0;
  } else if (paymentMode === 'CREDIT') {
    paidAmount = 0;
    creditAmount = grandTotal;
  } else if (paymentMode === 'SPLIT') {
    paidAmount = Math.min(grandTotal, Math.max(0, splitPaidAmount || 0));
    creditAmount = Math.max(0, grandTotal - paidAmount);
  }

  // Handle Item Row Changes
  const handleItemChange = (index: number, field: keyof BillItem, value: any) => {
    const updated = [...items];
    const current = { ...updated[index], [field]: value };

    // If item name changed, check if matching product in catalog
    if (field === 'itemName') {
      const match = products.find(
        (p) => p.name.toLowerCase() === String(value).toLowerCase()
      );
      if (match) {
        current.productId = match.id;
        current.unitPrice = match.price;
      }
    }

    // Recalculate item total
    const qty = Number(current.quantity) || 0;
    const price = Number(current.unitPrice) || 0;
    const disc = Number(current.discount) || 0;
    current.totalPrice = Math.max(0, qty * price - disc);

    updated[index] = current;
    setItems(updated);
  };

  const handleSelectProduct = (index: number, product: Product) => {
    const updated = [...items];
    const current = {
      ...updated[index],
      productId: product.id,
      itemName: product.name,
      unitPrice: product.price,
    };
    const qty = Number(current.quantity) || 1;
    current.quantity = qty;
    current.totalPrice = Math.max(0, qty * product.price - (current.discount || 0));
    updated[index] = current;
    setItems(updated);
  };

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: `item_${Date.now()}`,
        itemName: '',
        quantity: 1,
        unitPrice: 0,
        discount: 0,
        totalPrice: 0,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) {
      setItems([
        {
          id: `item_${Date.now()}`,
          itemName: '',
          quantity: 1,
          unitPrice: 0,
          discount: 0,
          totalPrice: 0,
        },
      ]);
      return;
    }
    setItems(items.filter((_, i) => i !== index));
  };

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) return;
    const created = await onQuickAddCustomer(newCustName.trim(), newCustPhone.trim() || '9999999999');
    setSelectedCustomerId(created.id);
    setNewCustName('');
    setNewCustPhone('');
    setShowQuickAddCust(false);
  };

  const handleSubmitBill = async () => {
    // Validate
    const validItems = items.filter((i) => i.itemName.trim().length > 0 && i.totalPrice > 0);
    if (validItems.length === 0) {
      alert('Please add at least one item with valid price.');
      return;
    }

    if (creditAmount > 0 && !selectedCustomerId) {
      alert('Please select or add a Customer for Credit (Udhaar) bills.');
      return;
    }

    const billResult = await onGenerateBill({
      customerId: selectedCustomerId || undefined,
      customerName: selectedCustomer ? selectedCustomer.name : 'Walk-in Cash Customer',
      customerPhone: selectedCustomer?.phone,
      subtotal,
      discount: billDiscount,
      grandTotal,
      paidAmount,
      creditAmount,
      paymentStatus: creditAmount === 0 ? 'PAID' : paidAmount === 0 ? 'CREDIT' : 'PARTIAL',
      paymentMode,
      items: validItems,
      billDate: new Date().toISOString(),
    });

    onOpenBillDetails(billResult);

    // Reset Form
    setItems([
      {
        id: `item_${Date.now()}`,
        itemName: '',
        quantity: 1,
        unitPrice: 0,
        discount: 0,
        totalPrice: 0,
      },
    ]);
    setBillDiscount(0);
    setPaymentMode('CASH');
    setSplitPaidAmount(0);
  };

  // Filtered Bill History
  const filteredBills = bills.filter(
    (b) =>
      b.billNumber.toLowerCase().includes(historySearch.toLowerCase()) ||
      b.customerName.toLowerCase().includes(historySearch.toLowerCase())
  );

  return (
    <div className="space-y-4 animate-fade-in pb-28 md:pb-6">
      {/* Sub Tab Switcher */}
      <div className="flex items-center justify-between pb-1 border-b border-white/[0.08]">
        <div className="flex items-center gap-2 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
          <button
            onClick={() => setActiveSubTab('new')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'new'
                ? 'bg-white text-black shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>+ New Bill</span>
          </button>
          <button
            onClick={() => setActiveSubTab('history')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'history'
                ? 'bg-white text-black shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Bill History ({bills.length})</span>
          </button>
        </div>
      </div>

      {activeSubTab === 'history' ? (
        /* BILL HISTORY VIEW */
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by bill # or customer name..."
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              className="w-full glass-input rounded-xl pl-9 pr-4 py-2.5 text-xs text-white"
            />
          </div>

          <div className="space-y-2">
            {filteredBills.length === 0 ? (
              <div className="glass-card p-8 rounded-2xl text-center text-zinc-400 text-xs">
                No bills found. Create your first bill!
              </div>
            ) : (
              filteredBills.map((bill) => (
                <div
                  key={bill.id}
                  onClick={() => onOpenBillDetails(bill)}
                  className="glass-card glass-card-hover p-4 rounded-2xl flex items-center justify-between cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white shrink-0">
                      <Receipt className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-white">
                          {bill.billNumber}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            bill.paymentStatus === 'PAID'
                              ? 'bg-white/10 text-zinc-300'
                              : 'bg-amber-400/10 text-amber-300 border border-amber-400/20'
                          }`}
                        >
                          {bill.paymentStatus}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 truncate mt-0.5">
                        {bill.customerName} • {formatDate(bill.billDate)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold font-mono text-white">
                      {formatCurrency(bill.grandTotal)}
                    </div>
                    <span className="text-[10px] text-zinc-500 group-hover:text-zinc-300 flex items-center justify-end gap-1 mt-0.5">
                      <Printer className="w-3 h-3" /> View Memo
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        /* NEW BILL FORM */
        <div className="space-y-4">
          {/* Step 1: Customer Selection */}
          <div className="glass-card p-4 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                1. Customer Details
              </span>
              <button
                onClick={() => setShowQuickAddCust(true)}
                className="text-xs text-white hover:underline flex items-center gap-1 font-medium"
              >
                <UserPlus className="w-3.5 h-3.5" /> + New Customer
              </button>
            </div>

            {selectedCustomer ? (
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04] border border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{selectedCustomer.name}</p>
                    <p className="text-xs text-zinc-400 font-mono">{selectedCustomer.phone}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCustomerId('')}
                  className="text-xs text-zinc-400 hover:text-white px-2 py-1 rounded bg-white/5"
                >
                  Change
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search existing customer (name or phone)..."
                    value={customerSearch}
                    onFocus={() => setIsCustomerDropdownOpen(true)}
                    onChange={(e) => {
                      setCustomerSearch(e.target.value);
                      setIsCustomerDropdownOpen(true);
                    }}
                    className="w-full glass-input rounded-xl pl-9 pr-4 py-2.5 text-xs text-white"
                  />
                </div>

                {isCustomerDropdownOpen && (
                  <div className="max-h-48 overflow-y-auto space-y-1 p-1 rounded-xl bg-[#18181B] border border-white/10 shadow-2xl">
                    <button
                      onClick={() => {
                        setSelectedCustomerId('');
                        setIsCustomerDropdownOpen(false);
                      }}
                      className="w-full text-left p-2.5 rounded-lg text-xs text-zinc-300 hover:bg-white/10 flex items-center justify-between"
                    >
                      <span>Walk-in / Cash Customer (No Khata)</span>
                      <span className="text-[10px] text-zinc-500">Quick Sale</span>
                    </button>
                    {filteredCustomers.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => {
                          setSelectedCustomerId(c.id);
                          setIsCustomerDropdownOpen(false);
                          setCustomerSearch('');
                        }}
                        className="w-full text-left p-2.5 rounded-lg text-xs hover:bg-white/10 flex items-center justify-between text-white"
                      >
                        <div>
                          <p className="font-semibold">{c.name}</p>
                          <p className="text-[10px] text-zinc-400 font-mono">{c.phone}</p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
                      </button>
                    ))}
                    {filteredCustomers.length === 0 && customerSearch.trim() && (
                      <button
                        onClick={() => {
                          setNewCustName(customerSearch);
                          setShowQuickAddCust(true);
                          setIsCustomerDropdownOpen(false);
                        }}
                        className="w-full p-2.5 text-center text-xs text-white font-medium hover:bg-white/10 rounded-lg"
                      >
                        + Add "{customerSearch}" as new customer
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Step 2: Line Items */}
          <div className="glass-card p-4 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                2. Items & Pricing
              </span>
              <button
                onClick={handleAddItem}
                className="text-xs text-white hover:underline flex items-center gap-1 font-medium"
              >
                <Plus className="w-3.5 h-3.5" /> Add Row
              </button>
            </div>

            {/* Item Rows (Mobile Cards / Desktop Grid) */}
            <div className="space-y-2.5">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.08] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-zinc-500">#{idx + 1}</span>
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="Item name (e.g. Dolo 650, ORS)"
                        value={item.itemName}
                        onChange={(e) => handleItemChange(idx, 'itemName', e.target.value)}
                        className="w-full glass-input rounded-lg px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                    <button
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1.5 text-zinc-500 hover:text-red-400 transition-colors"
                      title="Remove line item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Quantity, Unit Price, and Item Total */}
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">Qty</label>
                      <div className="flex items-center rounded-lg bg-white/5 border border-white/10 overflow-hidden">
                        <button
                          type="button"
                          onClick={() =>
                            handleItemChange(idx, 'quantity', Math.max(1, (item.quantity || 1) - 1))
                          }
                          className="px-2.5 py-1 text-zinc-300 hover:bg-white/10 font-bold"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            handleItemChange(idx, 'quantity', Math.max(1, parseInt(e.target.value) || 1))
                          }
                          className="w-full text-center bg-transparent text-white font-mono text-xs focus:outline-none py-1"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleItemChange(idx, 'quantity', (item.quantity || 1) + 1)
                          }
                          className="px-2.5 py-1 text-zinc-300 hover:bg-white/10 font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">Price (₹)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={item.unitPrice || ''}
                        onChange={(e) =>
                          handleItemChange(idx, 'unitPrice', parseFloat(e.target.value) || 0)
                        }
                        className="w-full glass-input rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">Total</label>
                      <div className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 font-mono text-xs font-bold text-white text-right">
                        {formatCurrency(item.totalPrice)}
                      </div>
                    </div>
                  </div>

                  {/* Catalog Quick Pick Chips */}
                  {idx === items.length - 1 && products.length > 0 && !item.itemName && (
                    <div className="pt-1 flex items-center gap-1.5 overflow-x-auto text-[10px]">
                      <span className="text-zinc-500 shrink-0">Suggestions:</span>
                      {products.slice(0, 4).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectProduct(idx, p)}
                          className="px-2 py-0.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 shrink-0"
                        >
                          {p.name} ({formatCurrency(p.price)})
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Step 3: Bill Calculations & Payment Method */}
          <div className="glass-card p-4 rounded-2xl space-y-4">
            <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
              3. Payment & Settlement
            </span>

            {/* Calculations Breakdown */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal ({items.length} items)</span>
                <span className="font-mono text-white">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-zinc-400">Bill Discount (₹)</span>
                <input
                  type="number"
                  min="0"
                  value={billDiscount || ''}
                  onChange={(e) => setBillDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                  placeholder="0"
                  className="w-28 glass-input rounded-lg px-2.5 py-1 text-right font-mono text-xs text-white"
                />
              </div>
              <div className="pt-2 border-t border-white/[0.08] flex justify-between items-baseline">
                <span className="text-sm font-bold text-white">Grand Total</span>
                <span className="text-2xl font-black font-mono text-white">
                  {formatCurrency(grandTotal)}
                </span>
              </div>
            </div>

            {/* Payment Method Selector (Segmented Tabs) */}
            <div className="space-y-2">
              <label className="text-[11px] text-zinc-400 font-medium block">
                Payment Mode
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMode('CASH')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-xs font-semibold transition-all ${
                    paymentMode === 'CASH'
                      ? 'bg-white text-black border-white shadow-md'
                      : 'bg-white/[0.04] text-zinc-400 border-white/10 hover:text-white'
                  }`}
                >
                  <Banknote className="w-4 h-4 mb-1" />
                  <span>Paid (Cash)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMode('CREDIT')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-xs font-semibold transition-all ${
                    paymentMode === 'CREDIT'
                      ? 'bg-amber-400 text-black border-amber-400 shadow-md font-bold'
                      : 'bg-white/[0.04] text-zinc-400 border-white/10 hover:text-white'
                  }`}
                >
                  <CreditCard className="w-4 h-4 mb-1" />
                  <span>Udhaar (Credit)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMode('SPLIT');
                    setSplitPaidAmount(Math.round(grandTotal / 2));
                  }}
                  className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-xs font-semibold transition-all ${
                    paymentMode === 'SPLIT'
                      ? 'bg-white text-black border-white shadow-md'
                      : 'bg-white/[0.04] text-zinc-400 border-white/10 hover:text-white'
                  }`}
                >
                  <Split className="w-4 h-4 mb-1" />
                  <span>Split Payment</span>
                </button>
              </div>

              {/* Split Payment Input */}
              {paymentMode === 'SPLIT' && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Paid upfront now:</span>
                    <input
                      type="number"
                      min="0"
                      max={grandTotal}
                      value={splitPaidAmount}
                      onChange={(e) => setSplitPaidAmount(parseFloat(e.target.value) || 0)}
                      className="w-28 glass-input rounded-lg px-2.5 py-1 text-right font-mono text-xs text-white"
                    />
                  </div>
                  <div className="flex justify-between text-zinc-300 font-medium">
                    <span>Balance added to Khata:</span>
                    <span className="font-mono text-amber-300">{formatCurrency(creditAmount)}</span>
                  </div>
                </div>
              )}

              {paymentMode === 'CREDIT' && (
                <p className="text-[11px] text-amber-300/90 flex items-center gap-1.5 mt-1">
                  <span>⚠️</span>
                  <span>
                    Entire {formatCurrency(grandTotal)} will be added as debit to customer's Khata.
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Sticky Mobile Bill Action Button */}
          <div className="pt-2">
            <button
              onClick={handleSubmitBill}
              className="w-full glass-button-primary py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold shadow-xl active:scale-[0.98]"
            >
              <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
              <span>Generate & Print Bill ({formatCurrency(grandTotal)})</span>
            </button>
          </div>
        </div>
      )}

      {/* Quick Add Customer Modal */}
      {showQuickAddCust && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <form
            onSubmit={handleQuickAdd}
            className="w-full max-w-sm glass-card p-5 rounded-3xl space-y-4 animate-slide-up"
          >
            <div className="flex justify-between items-center pb-2 border-b border-white/10">
              <h3 className="text-sm font-bold text-white">Quick Add Customer</h3>
              <button
                type="button"
                onClick={() => setShowQuickAddCust(false)}
                className="text-zinc-400 hover:text-white text-xs"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-400 block mb-1">Customer Full Name *</label>
                <input
                  type="text"
                  required
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  placeholder="e.g. Rahul Kumar"
                  className="w-full glass-input rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Mobile Number</label>
                <input
                  type="tel"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full glass-input rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full glass-button-primary py-2.5 rounded-xl text-xs font-bold"
            >
              Save Customer & Continue
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
