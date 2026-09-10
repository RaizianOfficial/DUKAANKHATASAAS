import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Share2,
  Receipt,
  User,
  Phone,
  Calendar,
  X,
  CheckCircle2,
  CreditCard,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Customer, LedgerTransaction, Shop } from '@/types';

interface KhataViewProps {
  customers: Customer[];
  shop: Shop;
  getCustomerOutstanding: (customerId: string) => number;
  getCustomerTransactions: (customerId: string) => LedgerTransaction[];
  onRecordPayment: (customerId: string, amount: number, method?: any, notes?: string) => void;
  onNavigateToBill: (customerId: string) => void;
  onOpenBillDetailsById?: (billId: string) => void;
  selectedCustomerId?: string;
  onSelectCustomer?: (id: string | undefined) => void;
}

export const KhataView: React.FC<KhataViewProps> = ({
  customers,
  shop,
  getCustomerOutstanding,
  getCustomerTransactions,
  onRecordPayment,
  onNavigateToBill,
  selectedCustomerId,
  onSelectCustomer,
}) => {
  const [search, setSearch] = useState('');
  const [activeCustomerId, setActiveCustomerId] = useState<string | undefined>(
    selectedCustomerId
  );

  // Record Payment Dialog
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'UPI'>('CASH');
  const [paymentNotes, setPaymentNotes] = useState('');

  // Active customer
  const activeCustomer = customers.find((c) => c.id === activeCustomerId);
  const activeDue = activeCustomer ? getCustomerOutstanding(activeCustomer.id) : 0;
  const activeTransactions = activeCustomer ? getCustomerTransactions(activeCustomer.id) : [];

  // Filtered Customer Directory
  const filteredCustomers = customers
    .map((c) => ({
      ...c,
      outstanding: getCustomerOutstanding(c.id),
    }))
    .filter(
      (c) =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search)
    )
    .sort((a, b) => b.outstanding - a.outstanding); // Ranked by highest due

  const handleOpenCustomerLedger = (id: string) => {
    setActiveCustomerId(id);
    if (onSelectCustomer) onSelectCustomer(id);
  };

  const handleBackToList = () => {
    setActiveCustomerId(undefined);
    if (onSelectCustomer) onSelectCustomer(undefined);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(paymentAmount);
    if (!activeCustomer || isNaN(amt) || amt <= 0) {
      alert('Please enter a valid positive payment amount.');
      return;
    }

    onRecordPayment(activeCustomer.id, amt, paymentMethod, paymentNotes);
    setShowPaymentModal(false);
    setPaymentAmount('');
    setPaymentNotes('');
  };

  const handleShareStatement = () => {
    if (!activeCustomer) return;
    let msg = `*KHATA STATEMENT - ${shop.name}*\n`;
    msg += `Customer: ${activeCustomer.name}\n`;
    msg += `Total Due Balance: ₹${activeDue}\n`;
    msg += `-----------------------------\n`;
    msg += `Recent Transactions:\n`;
    activeTransactions.slice(0, 5).forEach((tx) => {
      const sign = tx.transactionType === 'CREDIT' ? '+ (Udhaar)' : '- (Payment)';
      msg += `• ${formatDate(tx.transactionDate)}: ${sign} ₹${tx.amount}\n`;
    });
    msg += `-----------------------------\n`;
    msg += `Please clear outstanding balance at your earliest convenience. Thank you!`;

    const encoded = encodeURIComponent(msg);
    const url = `https://wa.me/91${activeCustomer.phone.replace(/\D/g, '')}?text=${encoded}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-4 animate-fade-in pb-28 md:pb-6">
      {!activeCustomer ? (
        /* CUSTOMER KHATA DIRECTORY VIEW */
        <div className="space-y-3">
          {/* Header & Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-white/[0.08]">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-zinc-300" />
                <span>Customer Khata (Bahi-Khata)</span>
              </h2>
              <p className="text-xs text-zinc-400">
                Sorted by highest outstanding credit balance
              </p>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by customer name or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full glass-input rounded-xl pl-9 pr-4 py-2.5 text-xs text-white"
            />
          </div>

          {/* Customer Cards List */}
          <div className="space-y-2">
            {filteredCustomers.length === 0 ? (
              <div className="glass-card p-8 rounded-2xl text-center text-zinc-400 text-xs">
                No customers matching "{search}".
              </div>
            ) : (
              filteredCustomers.map((cust) => (
                <div
                  key={cust.id}
                  onClick={() => handleOpenCustomerLedger(cust.id)}
                  className="glass-card glass-card-hover p-4 rounded-2xl flex items-center justify-between cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white shrink-0 group-hover:bg-white/10 transition-colors">
                      <User className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">
                        {cust.name}
                      </p>
                      <p className="text-xs text-zinc-400 font-mono flex items-center gap-1.5 mt-0.5">
                        <Phone className="w-3 h-3 text-zinc-500" />
                        <span>{cust.phone}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex items-center gap-3">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-zinc-400 block">
                        {cust.outstanding > 0 ? 'Due Balance' : 'All Clear'}
                      </span>
                      <span
                        className={`text-sm sm:text-base font-bold font-mono ${
                          cust.outstanding > 0 ? 'text-amber-300' : 'text-zinc-400'
                        }`}
                      >
                        {formatCurrency(cust.outstanding)}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition-all" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        /* DETAILED CUSTOMER LEDGER VIEW */
        <div className="space-y-4 animate-slide-up">
          {/* Back Button */}
          <button
            onClick={handleBackToList}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>← Back to Khata Directory</span>
          </button>

          {/* Customer Outstanding Header Card */}
          <div className="glass-card p-5 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">{activeCustomer.name}</h3>
                <p className="text-xs text-zinc-400 font-mono">{activeCustomer.phone}</p>
                {activeCustomer.address && (
                  <p className="text-[11px] text-zinc-500 mt-0.5">{activeCustomer.address}</p>
                )}
              </div>
              <div className="text-right">
                <span className="text-xs text-zinc-400 block font-medium">
                  Current Due (Baaki)
                </span>
                <span
                  className={`text-2xl sm:text-3xl font-black font-mono tracking-tight ${
                    activeDue > 0 ? 'text-amber-300' : 'text-zinc-300'
                  }`}
                >
                  {formatCurrency(activeDue)}
                </span>
              </div>
            </div>

            {/* Quick Actions Bar */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.08]">
              <button
                onClick={() => setShowPaymentModal(true)}
                className="glass-button-primary p-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold"
              >
                <ArrowDownLeft className="w-4 h-4 stroke-[2.5]" />
                <span>Jama (Payment)</span>
              </button>

              <button
                onClick={() => onNavigateToBill(activeCustomer.id)}
                className="glass-button-secondary p-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold"
              >
                <Receipt className="w-4 h-4" />
                <span>+ New Bill</span>
              </button>

              <button
                onClick={handleShareStatement}
                className="glass-button-secondary p-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
              >
                <Share2 className="w-4 h-4" />
                <span>Statement</span>
              </button>
            </div>
          </div>

          {/* Chronological Ledger Transactions Timeline */}
          <div className="glass-card p-4 rounded-2xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Transaction History ({activeTransactions.length})
              </h4>
              <span className="text-[11px] text-zinc-400">Auditable Ledger Entries</span>
            </div>

            {activeTransactions.length === 0 ? (
              <div className="py-8 text-center text-zinc-500 text-xs">
                No ledger transactions found for {activeCustomer.name}.
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {activeTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          tx.transactionType === 'PAYMENT'
                            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/10 border border-amber-500/20 text-amber-300'
                        }`}
                      >
                        {tx.transactionType === 'PAYMENT' ? (
                          <ArrowDownLeft className="w-4 h-4 stroke-[2]" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4 stroke-[2]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-white">
                          {tx.transactionType === 'PAYMENT' ? 'Payment Received (Jama)' : 'Credit Given (Udhaar)'}
                        </p>
                        <p className="text-[11px] text-zinc-400 truncate">
                          {tx.notes || tx.paymentMethod} • {formatDate(tx.transactionDate)}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`font-mono text-sm font-bold ${
                          tx.transactionType === 'PAYMENT'
                            ? 'text-emerald-400'
                            : 'text-amber-300'
                        }`}
                      >
                        {tx.transactionType === 'PAYMENT' ? '-' : '+'}
                        {formatCurrency(tx.amount)}
                      </span>
                      <span className="block text-[10px] text-zinc-500 mt-0.5">
                        via {tx.paymentMethod || 'CASH'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {showPaymentModal && activeCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <form
            onSubmit={handlePaymentSubmit}
            className="w-full max-w-sm glass-card p-5 rounded-3xl space-y-4 animate-slide-up"
          >
            <div className="flex justify-between items-center pb-2 border-b border-white/10">
              <div>
                <h3 className="text-sm font-bold text-white">Record Payment (Jama)</h3>
                <p className="text-xs text-zinc-400">{activeCustomer.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Current Due Reminder */}
            <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 flex justify-between items-center text-xs">
              <span className="text-zinc-400">Current Outstanding:</span>
              <span className="font-mono font-bold text-amber-300 text-sm">
                {formatCurrency(activeDue)}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-400 block mb-1">Payment Amount (₹) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.5"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full glass-input rounded-xl px-3 py-2.5 text-base text-white font-mono font-bold"
                  autoFocus
                />
              </div>

              {/* Quick Amount Pills */}
              {activeDue > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto text-[11px]">
                  <span className="text-zinc-500 shrink-0">Quick:</span>
                  <button
                    type="button"
                    onClick={() => setPaymentAmount(String(activeDue))}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-white font-medium shrink-0"
                  >
                    Full Due ({formatCurrency(activeDue)})
                  </button>
                  {[100, 200, 500, 1000]
                    .filter((a) => a < activeDue)
                    .map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setPaymentAmount(String(a))}
                        className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 shrink-0"
                      >
                        ₹{a}
                      </button>
                    ))}
                </div>
              )}

              {/* Payment Method */}
              <div>
                <label className="text-zinc-400 block mb-1">Payment Method</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('CASH')}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                      paymentMethod === 'CASH'
                        ? 'bg-white text-black border-white'
                        : 'bg-white/5 text-zinc-400 border-white/10 hover:text-white'
                    }`}
                  >
                    Cash
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('UPI')}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                      paymentMethod === 'UPI'
                        ? 'bg-white text-black border-white'
                        : 'bg-white/5 text-zinc-400 border-white/10 hover:text-white'
                    }`}
                  >
                    UPI / GPay / PhonePe
                  </button>
                </div>
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Optional Note</label>
                <input
                  type="text"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="e.g. Paid via GPay"
                  className="w-full glass-input rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full glass-button-primary py-3 rounded-xl text-xs font-bold shadow-lg"
            >
              ✓ Confirm Payment ({formatCurrency(parseFloat(paymentAmount) || 0)})
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
