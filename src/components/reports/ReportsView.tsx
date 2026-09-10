import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  AlertCircle,
  Printer,
  Calendar,
  Receipt,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Bill, LedgerTransaction, Shop } from '@/types';

interface ReportsViewProps {
  bills: Bill[];
  transactions: LedgerTransaction[];
  totalOutstanding: number;
  shop: Shop;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  bills,
  transactions,
  totalOutstanding,
  shop,
}) => {
  const [filterPeriod, setFilterPeriod] = useState<'today' | 'yesterday' | 'week' | 'month' | 'all'>('today');

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = todayStart - 86400000;
  const weekStart = todayStart - 7 * 86400000;
  const monthStart = todayStart - 30 * 86400000;

  // Filter bills & transactions based on period
  const filteredBills = bills.filter((b) => {
    const t = new Date(b.billDate).getTime();
    if (filterPeriod === 'today') return t >= todayStart;
    if (filterPeriod === 'yesterday') return t >= yesterdayStart && t < todayStart;
    if (filterPeriod === 'week') return t >= weekStart;
    if (filterPeriod === 'month') return t >= monthStart;
    return true;
  });

  const filteredTransactions = transactions.filter((tx) => {
    const t = new Date(tx.transactionDate).getTime();
    if (filterPeriod === 'today') return t >= todayStart;
    if (filterPeriod === 'yesterday') return t >= yesterdayStart && t < todayStart;
    if (filterPeriod === 'week') return t >= weekStart;
    if (filterPeriod === 'month') return t >= monthStart;
    return true;
  });

  const totalSales = filteredBills.reduce((sum, b) => sum + b.grandTotal, 0);
  const totalPaymentsReceived = filteredTransactions
    .filter((tx) => tx.transactionType === 'PAYMENT')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalCreditDisbursed = filteredTransactions
    .filter((tx) => tx.transactionType === 'CREDIT')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-4 animate-fade-in pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-1 border-b border-white/[0.08]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-zinc-300" />
            <span>Operational Reports</span>
          </h2>
          <p className="text-xs text-zinc-400">Sales, collections, and credit summaries</p>
        </div>
        <button
          onClick={handlePrintReport}
          className="glass-button-secondary px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Summary</span>
        </button>
      </div>

      {/* Date Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {(['today', 'yesterday', 'week', 'month', 'all'] as const).map((period) => (
          <button
            key={period}
            onClick={() => setFilterPeriod(period)}
            className={`px-3 py-1.5 rounded-xl font-semibold capitalize transition-all shrink-0 ${
              filterPeriod === period
                ? 'bg-white text-black shadow-md'
                : 'bg-white/[0.04] text-zinc-400 hover:text-white border border-white/[0.06]'
            }`}
          >
            {period === 'all' ? 'All Time' : period === 'week' ? 'Past 7 Days' : period === 'month' ? 'Past 30 Days' : period}
          </button>
        ))}
      </div>

      {/* 4 Core Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-card p-4 rounded-2xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Total Sales Volume
            </span>
            <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-white">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-white">
            {formatCurrency(totalSales)}
          </div>
          <p className="text-[10px] text-zinc-400 mt-1">
            {filteredBills.length} bills generated
          </p>
        </div>

        <div className="glass-card p-4 rounded-2xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Payments Received
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-emerald-400">
            {formatCurrency(totalPaymentsReceived)}
          </div>
          <p className="text-[10px] text-zinc-400 mt-1">
            Khata cash & UPI collections
          </p>
        </div>

        <div className="glass-card p-4 rounded-2xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Credit Given (Udhaar)
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-300 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-amber-300">
            {formatCurrency(totalCreditDisbursed)}
          </div>
          <p className="text-[10px] text-zinc-400 mt-1">
            New customer credit entries
          </p>
        </div>

        <div className="glass-card p-4 rounded-2xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Total Outstanding
            </span>
            <div className="w-7 h-7 rounded-lg bg-white/10 text-white flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-white">
            {formatCurrency(totalOutstanding)}
          </div>
          <p className="text-[10px] text-zinc-400 mt-1">
            Across all active customer khatas
          </p>
        </div>
      </div>

      {/* Breakdown List */}
      <div className="glass-card p-4 rounded-2xl space-y-3">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider pb-2 border-b border-white/[0.08]">
          Bills in Selected Period ({filteredBills.length})
        </h3>
        {filteredBills.length === 0 ? (
          <div className="py-6 text-center text-xs text-zinc-500">
            No bills generated in this time period.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {filteredBills.slice(0, 8).map((b) => (
              <div key={b.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-white font-mono">{b.billNumber} • {b.customerName}</p>
                  <p className="text-[10px] text-zinc-400">{formatDate(b.billDate)}</p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-white block">
                    {formatCurrency(b.grandTotal)}
                  </span>
                  <span className="text-[10px] text-zinc-400 font-medium">
                    {b.paymentStatus} ({b.paymentMode})
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
