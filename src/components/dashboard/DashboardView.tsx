import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Receipt,
  FileText,
  Users,
  Plus,
  IndianRupee,
  UserPlus,
  ArrowRight,
  Sun,
  ChevronRight,
  BarChart3,
  Clock,
  CheckCircle2,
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
  // Live Time & Date
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentDateTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const currentHour = currentDateTime.getHours();
  const greeting =
    currentHour < 12
      ? 'Good Morning'
      : currentHour < 17
      ? 'Good Afternoon'
      : 'Good Evening';

  const formattedDate = currentDateTime.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const formattedTime = currentDateTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const ownerFirstName = shop.ownerName?.split(' ')[0] || 'Shikha';

  return (
    <div className="space-y-4 sm:space-y-5 animate-fade-in pb-20 md:pb-6">
      {/* 1. Top Greeting & Live Weather/Time Widget */}
      <div className="flex items-start justify-between gap-3 pt-1">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
            {greeting},
          </h2>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-500 dark:text-emerald-400">
            {ownerFirstName} Ji
          </h1>
          <p className="text-xs text-text-secondary mt-1 font-medium">
            Sab kuch ek jagah, aur bhi aasaan.
          </p>
        </div>

        {/* Live Weather / Time Pill Squircle */}
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl glass-card border border-border-subtle shrink-0">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-500">
            <Sun className="w-5 h-5 animate-spin-slow" />
          </div>
          <div className="text-right">
            <p className="text-[11px] font-semibold text-text-primary tracking-tight">
              {formattedDate}
            </p>
            <p className="text-[10px] font-mono text-text-secondary">
              {formattedTime}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Vibrant Pastel Quick Action Cards Trio */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {/* Card 1: New Bill (Soft Mint Green) */}
        <button
          onClick={() => onNavigate('billing')}
          className="p-3 sm:p-4 rounded-2xl bg-[#A7F3D0] hover:bg-[#86EFAC] text-[#064E3B] shadow-lg shadow-emerald-500/10 flex flex-col justify-between text-left transition-all active:scale-[0.98] group relative overflow-hidden"
        >
          <div className="flex items-center justify-between w-full mb-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#064E3B] text-[#A7F3D0] flex items-center justify-center shadow group-hover:scale-105 transition-transform">
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </div>
            <ChevronRight className="w-4 h-4 text-[#064E3B]/70 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <div>
            <span className="text-xs sm:text-sm font-extrabold tracking-tight block">
              New Bill
            </span>
            <span className="text-[10px] text-[#064E3B]/80 font-medium">
              Create & Print
            </span>
          </div>
        </button>

        {/* Card 2: Jama (Payment) (Soft Sky Blue) */}
        <button
          onClick={onRecordPayment}
          className="p-3 sm:p-4 rounded-2xl bg-[#BAE6FD] hover:bg-[#93C5FD] text-[#0C4A6E] shadow-lg shadow-sky-500/10 flex flex-col justify-between text-left transition-all active:scale-[0.98] group relative overflow-hidden"
        >
          <div className="flex items-center justify-between w-full mb-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#0C4A6E] text-[#BAE6FD] flex items-center justify-center shadow group-hover:scale-105 transition-transform">
              <IndianRupee className="w-4 h-4 stroke-[2.5]" />
            </div>
            <ChevronRight className="w-4 h-4 text-[#0C4A6E]/70 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <div>
            <span className="text-xs sm:text-sm font-extrabold tracking-tight block truncate">
              Jama (Payment)
            </span>
            <span className="text-[10px] text-[#0C4A6E]/80 font-medium">
              Receive Payment
            </span>
          </div>
        </button>

        {/* Card 3: Add Customer (Soft Lavender) */}
        <button
          onClick={onAddCustomer}
          className="p-3 sm:p-4 rounded-2xl bg-[#DDD6FE] hover:bg-[#C4B5FD] text-[#4C1D95] shadow-lg shadow-purple-500/10 flex flex-col justify-between text-left transition-all active:scale-[0.98] group relative overflow-hidden"
        >
          <div className="flex items-center justify-between w-full mb-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#4C1D95] text-[#DDD6FE] flex items-center justify-center shadow group-hover:scale-105 transition-transform">
              <UserPlus className="w-4 h-4 stroke-[2.5]" />
            </div>
            <ChevronRight className="w-4 h-4 text-[#4C1D95]/70 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <div>
            <span className="text-xs sm:text-sm font-extrabold tracking-tight block truncate">
              Add Customer
            </span>
            <span className="text-[10px] text-[#4C1D95]/80 font-medium">
              Save New Customer
            </span>
          </div>
        </button>
      </div>

      {/* 3. Primary Metric Cards Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* Today's Sales */}
        <div className="glass-card p-4 sm:p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-text-secondary">
              Today's Sales
            </span>
            <div className="w-7 h-7 rounded-full bg-emerald-500/15 flex items-center justify-center text-emerald-500">
              <TrendingUp className="w-4 h-4 stroke-[2]" />
            </div>
          </div>

          <div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-text-primary tracking-tight">
              {formatCurrency(todaySales)}
            </div>
            <p className="text-[11px] text-text-secondary mt-1">
              {todayBillsCount} bills generated
            </p>
          </div>

          <div className="mt-3 pt-2 border-t border-border-subtle flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-emerald-500 flex items-center gap-0.5">
              <span>↑ +12%</span>
            </span>
            <span className="text-[10px] text-text-muted">vs. yesterday</span>
          </div>
        </div>

        {/* Total Baaki (Udhaar) */}
        <div className="glass-card p-4 sm:p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-text-secondary">
              Total Baaki
            </span>
            <div className="w-7 h-7 rounded-lg bg-rose-500/15 flex items-center justify-center text-rose-500">
              <Receipt className="w-4 h-4 stroke-[2]" />
            </div>
          </div>

          <div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-text-primary tracking-tight">
              {formatCurrency(totalOutstanding)}
            </div>
            <p className="text-[11px] text-text-secondary mt-1">
              {totalCustomers > 0 ? `${Math.min(totalCustomers, 1)} customer pending` : 'All clear'}
            </p>
          </div>

          <div className="mt-3">
            <button
              onClick={() => onNavigate('khata')}
              className="w-full py-1.5 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 dark:text-rose-300 font-semibold text-xs border border-rose-500/20 flex items-center justify-center gap-1 transition-all"
            >
              <span>View Khata</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Secondary Operational Mini-Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* Bills Today */}
        <div className="glass-card p-4 rounded-2xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 stroke-[2]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-text-secondary font-medium">Bills Today</p>
            <p className="text-xl font-bold font-mono text-text-primary leading-tight">
              {todayBillsCount}
            </p>
            <p className="text-[10px] text-text-muted truncate">Active counter billing</p>
          </div>
        </div>

        {/* Customers */}
        <div className="glass-card p-4 rounded-2xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-500 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 stroke-[2]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-text-secondary font-medium">Customers</p>
            <p className="text-xl font-bold font-mono text-text-primary leading-tight">
              {totalCustomers}
            </p>
            <p className="text-[10px] text-text-muted truncate">Registered khatas</p>
          </div>
        </div>
      </div>

      {/* 5. Business Growth Banner */}
      <button
        onClick={() => onNavigate('customers')}
        className="w-full p-4 rounded-2xl bg-emerald-950/40 dark:bg-emerald-950/30 border border-emerald-500/30 hover:border-emerald-500/50 flex items-center justify-between gap-3 text-left transition-all group shadow-sm"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5 stroke-[2]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-emerald-400">
              Keep your business growing!
            </p>
            <p className="text-[11px] text-text-secondary truncate mt-0.5">
              Add more customers and track your sales easily.
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-emerald-400 group-hover:translate-x-1 transition-transform shrink-0" />
      </button>

      {/* 6. Recent Activity Stream */}
      <div className="glass-card p-4 sm:p-5 rounded-2xl space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-500" />
            <h3 className="font-bold text-sm text-text-primary">Recent Activity</h3>
          </div>
          <button
            onClick={() => onNavigate('reports')}
            className="text-xs text-text-secondary hover:text-text-primary flex items-center gap-1 font-medium transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentActivity.length === 0 ? (
          <div className="text-center py-6 text-text-muted text-xs space-y-1">
            <p>No recent activity yet.</p>
            <p className="text-[11px]">Create a new bill or record a payment to get started.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentActivity.map((item) => {
              const isPayment = item.type === 'PAYMENT';
              const isCredit = item.type === 'CREDIT';
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-bg-elevated/40 border border-border-subtle hover:border-border-strong transition-all gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isPayment
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : isCredit
                          ? 'bg-rose-500/15 text-rose-500'
                          : 'bg-blue-500/15 text-blue-500'
                      }`}
                    >
                      {isPayment ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <FileText className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-text-primary truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-text-secondary truncate">
                        {item.subtitle} • {formatDate(item.timestamp)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`text-xs font-bold font-mono ${
                        isPayment ? 'text-emerald-500' : 'text-text-primary'
                      }`}
                    >
                      {isPayment ? '+' : ''}
                      {formatCurrency(item.amount)}
                    </p>
                    {item.statusBadge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                          item.statusBadge === 'PAID' || item.statusBadge === 'PAYMENT'
                            ? 'bg-emerald-500/15 text-emerald-500'
                            : item.statusBadge === 'PARTIAL'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-rose-500/15 text-rose-500'
                        }`}
                      >
                        {item.statusBadge}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
