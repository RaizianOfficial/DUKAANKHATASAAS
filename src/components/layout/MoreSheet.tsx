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
      <div className="w-full max-w-md bg-bg-surface border border-border-subtle rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl animate-slide-up space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-500">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-primary">{shop.name}</h3>
              <p className="text-[11px] text-text-secondary">All Modules & Tools</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="w-8 h-8 rounded-full bg-bg-elevated hover:bg-border-subtle flex items-center justify-center text-text-muted hover:text-text-primary transition-all"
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
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-bg-elevated/40 hover:bg-bg-elevated border border-border-subtle text-left transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-500 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-primary">Customers Directory</p>
                <p className="text-xs text-text-secondary">View profiles, contacts & history</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-text-primary transition-all" />
          </button>

          <button
            onClick={() => {
              onSelectTab('products');
              onClose();
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-bg-elevated/40 hover:bg-bg-elevated border border-border-subtle text-left transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-500 flex items-center justify-center">
                <Package className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-primary">Products Catalog</p>
                <p className="text-xs text-text-secondary">Manage item prices & quick billing items</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-text-primary transition-all" />
          </button>

          <button
            onClick={() => {
              onSelectTab('reports');
              onClose();
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-bg-elevated/40 hover:bg-bg-elevated border border-border-subtle text-left transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-primary">Daily & Sales Reports</p>
                <p className="text-xs text-text-secondary">Sales volume, collections & udhaar metrics</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-text-primary transition-all" />
          </button>

          <button
            onClick={() => {
              onSelectTab('settings');
              onClose();
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-bg-elevated/40 hover:bg-bg-elevated border border-border-subtle text-left transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
                <Settings className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-primary">Shop Settings & Theme</p>
                <p className="text-xs text-text-secondary">Light/Dark mode, store info & PWA install</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-text-primary transition-all" />
          </button>
        </div>

        {/* Session Logout Action */}
        <div className="pt-2 border-t border-border-subtle space-y-2.5">
          <button
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-xs text-rose-500 flex items-center justify-center gap-2 border border-rose-500/20 transition-all font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out from Shop</span>
          </button>

          <p className="text-center text-[10px] text-text-muted tracking-wide font-medium">
            DukaanKhata • Engineered by <strong className="text-text-secondary font-semibold">RAIZIAN</strong>
          </p>
        </div>
      </div>
    </div>
  );
};
