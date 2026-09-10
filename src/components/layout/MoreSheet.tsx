import React from 'react';
import {
  X,
  Users,
  Package,
  BarChart3,
  Settings,
  ChevronRight,
  Store,
  LogOut,
} from 'lucide-react';
import type { TabType } from './BottomNav';
import type { Shop } from '@/types';

interface MoreSheetProps {
  isOpen: boolean;
  onClose: () => void;
  shop: Shop;
  onSelectTab: (tab: TabType) => void;
  onLogout: () => void;
}

export const MoreSheet: React.FC<MoreSheetProps> = ({
  isOpen,
  onClose,
  shop,
  onSelectTab,
  onLogout,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in p-0 sm:p-4">
      <div className="w-full max-w-md bg-[#121215] border border-white/[0.12] rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl animate-slide-up space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{shop.name}</h3>
              <p className="text-[11px] text-zinc-400">All Modules & Tools</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action List */}
        <div className="space-y-2">
          <button
            onClick={() => {
              onSelectTab('customers');
              onClose();
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-left transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Customers Directory</p>
                <p className="text-xs text-zinc-400">View profiles, contacts & history</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition-all" />
          </button>

          <button
            onClick={() => {
              onSelectTab('products');
              onClose();
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-left transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white">
                <Package className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Products Catalog</p>
                <p className="text-xs text-zinc-400">Manage item prices & quick billing items</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition-all" />
          </button>

          <button
            onClick={() => {
              onSelectTab('reports');
              onClose();
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-left transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Daily & Sales Reports</p>
                <p className="text-xs text-zinc-400">Sales volume, collections & udhaar metrics</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition-all" />
          </button>

          <button
            onClick={() => {
              onSelectTab('settings');
              onClose();
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-left transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white">
                <Settings className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Shop Settings</p>
                <p className="text-xs text-zinc-400">Store info, voice preferences & memo footer</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition-all" />
          </button>
        </div>

        {/* Session Logout Action */}
        <div className="pt-2 border-t border-white/[0.08] space-y-2.5">
          <button
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-xs text-red-300 flex items-center justify-center gap-2 border border-red-500/20 transition-all font-medium"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out from Shop</span>
          </button>

          <p className="text-center text-[10px] text-zinc-500 tracking-wide font-medium">
            DukaanKhata • Engineered by <strong className="text-zinc-400 font-semibold">RAIZIAN</strong>
          </p>
        </div>
      </div>
    </div>
  );
};
