import React from 'react';
import { LayoutDashboard, Receipt, BookOpen, Sparkles, MoreHorizontal } from 'lucide-react';

export type TabType = 'dashboard' | 'billing' | 'khata' | 'assistant' | 'customers' | 'products' | 'reports' | 'settings';

interface BottomNavProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
  onOpenMore: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  onOpenMore,
}) => {
  const isMoreTabActive = ['customers', 'products', 'reports', 'settings'].includes(activeTab);

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-nav border-t border-white/[0.08] px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto">
        {/* 1. Home / Dashboard */}
        <button
          onClick={() => onChangeTab('dashboard')}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all ${
            activeTab === 'dashboard'
              ? 'text-white font-semibold'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
              activeTab === 'dashboard' ? 'bg-white/10 text-white' : ''
            }`}
          >
            <LayoutDashboard className="w-5 h-5 stroke-[1.75]" />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">Home</span>
        </button>

        {/* 2. Billing */}
        <button
          onClick={() => onChangeTab('billing')}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all ${
            activeTab === 'billing'
              ? 'text-white font-semibold'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
              activeTab === 'billing' ? 'bg-white/10 text-white' : ''
            }`}
          >
            <Receipt className="w-5 h-5 stroke-[1.75]" />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">Bills</span>
        </button>

        {/* 3. Assistant (Prominent Center Button) */}
        <button
          onClick={() => onChangeTab('assistant')}
          className="flex flex-col items-center justify-center -mt-3.5 group"
        >
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-200 ${
              activeTab === 'assistant'
                ? 'bg-white text-black shadow-white/20 scale-105'
                : 'bg-[#1E1E24] border border-white/20 text-white hover:border-white/40 shadow-black/60'
            }`}
          >
            <Sparkles className="w-6 h-6 stroke-[1.75]" />
          </div>
          <span
            className={`text-[10px] mt-1 tracking-tight font-medium ${
              activeTab === 'assistant' ? 'text-white' : 'text-zinc-400'
            }`}
          >
            Assistant
          </span>
        </button>

        {/* 4. Khata / Ledger */}
        <button
          onClick={() => onChangeTab('khata')}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all ${
            activeTab === 'khata'
              ? 'text-white font-semibold'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
              activeTab === 'khata' ? 'bg-white/10 text-white' : ''
            }`}
          >
            <BookOpen className="w-5 h-5 stroke-[1.75]" />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">Khata</span>
        </button>

        {/* 5. More */}
        <button
          onClick={onOpenMore}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all ${
            isMoreTabActive
              ? 'text-white font-semibold'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
              isMoreTabActive ? 'bg-white/10 text-white' : ''
            }`}
          >
            <MoreHorizontal className="w-5 h-5 stroke-[1.75]" />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">More</span>
        </button>
      </div>
    </nav>
  );
};
