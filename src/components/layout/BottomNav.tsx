import React from 'react';
import { Home, Receipt, BookOpen, ScanLine, LayoutGrid } from 'lucide-react';

export type TabType =
  | 'dashboard'
  | 'billing'
  | 'khata'
  | 'assistant'
  | 'customers'
  | 'products'
  | 'reports'
  | 'settings';

interface BottomNavProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
  onOpenMore: () => void;
  onQuickScan?: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  onOpenMore,
  onQuickScan,
}) => {
  const isMoreTabActive = ['customers', 'products', 'reports', 'settings'].includes(activeTab);

  const handleScanClick = () => {
    if (onQuickScan) {
      onQuickScan();
    } else {
      onChangeTab('billing');
    }
  };

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-nav border-t border-border-subtle px-2 py-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto relative">
        {/* 1. Home */}
        <button
          onClick={() => onChangeTab('dashboard')}
          className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all ${
            activeTab === 'dashboard'
              ? 'text-emerald-500 font-bold'
              : 'text-text-muted hover:text-text-secondary'
          }`}
        >
          <div
            className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all ${
              activeTab === 'dashboard'
                ? 'bg-emerald-500/15 text-emerald-500'
                : 'text-text-secondary'
            }`}
          >
            <Home className="w-5 h-5 stroke-[2]" />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight font-medium">Home</span>
          {activeTab === 'dashboard' && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-0.5" />
          )}
        </button>

        {/* 2. Bills */}
        <button
          onClick={() => onChangeTab('billing')}
          className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all ${
            activeTab === 'billing'
              ? 'text-emerald-500 font-bold'
              : 'text-text-muted hover:text-text-secondary'
          }`}
        >
          <div
            className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all ${
              activeTab === 'billing'
                ? 'bg-emerald-500/15 text-emerald-500'
                : 'text-text-secondary'
            }`}
          >
            <Receipt className="w-5 h-5 stroke-[2]" />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight font-medium">Bills</span>
          {activeTab === 'billing' && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-0.5" />
          )}
        </button>

        {/* 3. Scan (Elevated Prominent Center Emerald Circle) */}
        <div className="flex flex-col items-center justify-center -mt-5">
          <button
            onClick={handleScanClick}
            aria-label="Scan Barcode or QR"
            className="w-13 h-13 rounded-full bg-[#10B981] hover:bg-[#059669] text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 ring-4 ring-bg-base active:scale-95 transition-all p-3.5 group"
          >
            <ScanLine className="w-6 h-6 stroke-[2.2] group-hover:scale-110 transition-transform" />
          </button>
          <span className="text-[10px] mt-1 tracking-tight font-medium text-emerald-500 dark:text-emerald-400">
            Scan
          </span>
        </div>

        {/* 4. Khata */}
        <button
          onClick={() => onChangeTab('khata')}
          className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all ${
            activeTab === 'khata'
              ? 'text-emerald-500 font-bold'
              : 'text-text-muted hover:text-text-secondary'
          }`}
        >
          <div
            className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all ${
              activeTab === 'khata'
                ? 'bg-emerald-500/15 text-emerald-500'
                : 'text-text-secondary'
            }`}
          >
            <BookOpen className="w-5 h-5 stroke-[2]" />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight font-medium">Khata</span>
          {activeTab === 'khata' && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-0.5" />
          )}
        </button>

        {/* 5. More */}
        <button
          onClick={onOpenMore}
          className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all ${
            isMoreTabActive
              ? 'text-emerald-500 font-bold'
              : 'text-text-muted hover:text-text-secondary'
          }`}
        >
          <div
            className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all ${
              isMoreTabActive
                ? 'bg-emerald-500/15 text-emerald-500'
                : 'text-text-secondary'
            }`}
          >
            <LayoutGrid className="w-5 h-5 stroke-[2]" />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight font-medium">More</span>
          {isMoreTabActive && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-0.5" />
          )}
        </button>
      </div>
    </nav>
  );
};
