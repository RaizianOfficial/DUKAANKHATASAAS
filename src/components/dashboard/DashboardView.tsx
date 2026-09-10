import React from 'react';
import {
  TrendingUp,
  Receipt,
  AlertCircle,
  Users,
  Plus,
  ArrowDownLeft,
  UserPlus,
  ArrowUpRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Shop } from '@/types';
import type { TabType } from '../layout/BottomNav';

interface DashboardViewProps {
  shop: Shop;
  todaySales: number;
  todayBillsCount: number;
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
  onNavigate: (tab: TabType) => void;
  onRecordPayment: () => void;
  onAddCustomer: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  shop,
  todaySales,
  todayBillsCount,
  totalOutstanding,
  totalCustomers,
  recentActivity,
  onNavigate,
  onRecordPayment,
  onAddCustomer,
}) => {
  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? 'Good Morning'
      : currentHour < 17
      ? 'Good Afternoon'
      : 'Good Evening';

  return (
    <div className="space-y-5 animate-fade-in pb-20 md:pb-6">
      {/* Top Greeting & Operational Status */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            {greeting}, {shop.ownerName?.split(' ')[0] || 'Shopkeeper'} Ji
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            {shop.name || 'Verified Shop'} • Counter Operational
          </p>
        </div>
        <button
          onClick={() => onNavigate('assistant')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white transition-all shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5 text-zinc-200" />
          <span>Ask Assistant</span>
        </button>
      </div>

      {/* Primary Action Buttons (Mobile-first large touch targets) */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {/* + New Bill */}
        <button
          onClick={() => onNavigate('billing')}
          className="glass-button-primary p-3 sm:p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-lg group active:scale-[0.98]"
        >
          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-black text-white flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </div>
          <span className="text-xs sm:text-sm font-bold tracking-tight">
            + New Bill
          </span>
          <span className="text-[10px] text-zinc-600 hidden xs:inline">
            Fast Cash Memo
          </span>
        </button>

        {/* Record Payment */}
        <button
          onClick={onRecordPayment}
          className="glass-card glass-card-hover p-3 sm:p-4 rounded-2xl flex flex-col items-center justify-center text-center text-white active:scale-[0.98]"
        >
          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center mb-1.5 text-white">
            <ArrowDownLeft className="w-5 h-5 stroke-[2]" />
          </div>
          <span className="text-xs sm:text-sm font-bold tracking-tight">
            Jama (Payment)
          </span>
          <span className="text-[10px] text-zinc-400 hidden xs:inline">
            Collect Udhaar
          </span>
        </button>

        {/* Add Customer */}
        <button
          onClick={onAddCustomer}
          className="glass-card glass-card-hover p-3 sm:p-4 rounded-2xl flex flex-col items-center justify-center text-center text-white active:scale-[0.98]"
        >
          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center mb-1.5 text-white">
            <UserPlus className="w-5 h-5 stroke-[2]" />
          </div>
          <span className="text-xs sm:text-sm font-bold tracking-tight">
            + Customer
          </span>
          <span className="text-[10px] text-zinc-400 hidden xs:inline">
            Open Khata
          </span>
        </button>
      </div>

      {/* 4-Metric Grid (Strictly derived operational metrics) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Today's Sales */}
        <div className="glass-card p-4 rounded-2xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Today's Sales
            </span>
            <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-zinc-300">
              <TrendingUp className="w-4 h-4 stroke-[1.75]" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight">
            {formatCurrency(todaySales)}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1">
            <span>{todayBillsCount} bills generated</span>
          </p>
        </div>

        {/* Total Outstanding (Udhaar) */}
        <div
          onClick={() => onNavigate('khata')}
          className="glass-card glass-card-hover p-4 rounded-2xl cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Total Baaki
            </span>
            <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-white">
              <AlertCircle className="w-4 h-4 stroke-[1.75]" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight">
            {formatCurrency(totalOutstanding)}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1">
            <span>Tap to open Khata →</span>
          </p>
        </div>

        {/* Bills Generated */}
        <div
          onClick={() => onNavigate('billing')}
          className="glass-card glass-card-hover p-4 rounded-2xl cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Bills Today
            </span>
            <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-zinc-300">
              <Receipt className="w-4 h-4 stroke-[1.75]" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight">
            {todayBillsCount}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1">
            Active Counter Billing
          </p>
        </div>

        {/* Active Customers */}
        <div
          onClick={() => onNavigate('customers')}
          className="glass-card glass-card-hover p-4 rounded-2xl cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Customers
            </span>
            <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-zinc-300">
              <Users className="w-4 h-4 stroke-[1.75]" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight">
            {totalCustomers}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1">
            Registered Khatas
          </p>
        </div>
      </div>

      {/* Recent Counter Activity Feed */}
      <div className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-zinc-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Recent Activity
            </h3>
          </div>
          <button
            onClick={() => onNavigate('billing')}
            className="text-xs text-zinc-400 hover:text-white transition-colors"
          >
            View All Bills →
          </button>
        </div>

        {recentActivity.length === 0 ? (
          <div className="py-8 text-center text-zinc-500 text-xs">
            No activity recorded today yet.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {recentActivity.map((act) => (
              <div
                key={act.id}
                className="py-3 flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      act.type === 'PAYMENT'
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                        : act.type === 'CREDIT'
                        ? 'bg-amber-500/10 border border-amber-500/20 text-amber-300'
                        : 'bg-white/5 border border-white/10 text-white'
                    }`}
                  >
                    {act.type === 'PAYMENT' ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : act.type === 'CREDIT' ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : (
                      <Receipt className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-white truncate">
                      {act.title}
                    </p>
                    <p className="text-[11px] text-zinc-400 truncate">
                      {act.subtitle} • {formatDate(act.timestamp)}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs sm:text-sm font-bold font-mono text-white">
                    {formatCurrency(act.amount)}
                  </div>
                  {act.statusBadge && (
                    <span
                      className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-medium mt-0.5 ${
                        act.statusBadge === 'PAID'
                          ? 'bg-white/10 text-zinc-300'
                          : act.statusBadge === 'CREDIT'
                          ? 'bg-amber-400/10 text-amber-300 border border-amber-400/20'
                          : 'bg-emerald-400/10 text-emerald-300'
                      }`}
                    >
                      {act.statusBadge}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
