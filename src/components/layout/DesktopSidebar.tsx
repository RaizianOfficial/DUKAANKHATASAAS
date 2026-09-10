import React from 'react';
import {
  LayoutDashboard,
  Receipt,
  BookOpen,
  Users,
  Package,
  BarChart3,
  Sparkles,
  Settings,
} from 'lucide-react';
import type { TabType } from './BottomNav';

interface DesktopSidebarProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
}

const NAV_ITEMS: Array<{ tab: TabType; label: string; icon: React.ElementType }> = [
  { tab: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { tab: 'billing', label: 'Billing & Invoices', icon: Receipt },
  { tab: 'khata', label: 'Customer Khata', icon: BookOpen },
  { tab: 'customers', label: 'Customers', icon: Users },
  { tab: 'products', label: 'Products Catalog', icon: Package },
  { tab: 'reports', label: 'Reports & Summary', icon: BarChart3 },
  { tab: 'assistant', label: 'Shop Assistant', icon: Sparkles },
  { tab: 'settings', label: 'Settings', icon: Settings },
];

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  activeTab,
  onChangeTab,
}) => {
  return (
    <aside className="hidden md:flex flex-col w-64 shrink-0 glass-surface border-r border-white/[0.08] min-h-[calc(100vh-61px)] p-4">
      <div className="space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.tab;
          return (
            <button
              key={item.tab}
              onClick={() => onChangeTab(item.tab)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-white text-black font-semibold shadow-md shadow-white/5'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <Icon
                className={`w-4 h-4 stroke-[1.75] ${
                  isActive ? 'text-black' : 'text-zinc-400'
                }`}
              />
              <span>{item.label}</span>
              {item.tab === 'assistant' && (
                <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-zinc-300">
                  AI
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Counter Quick Tip Card */}
      <div className="mt-auto pt-4 border-t border-white/[0.08] space-y-3">
        <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-xs">
          <p className="font-semibold text-white mb-1 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            Counter Shortcut
          </p>
          <p className="text-zinc-400 leading-relaxed text-[11px]">
            Say or type <span className="text-zinc-200 font-mono">"Rahul ne 500 diye"</span> in the Assistant for instant payment entry.
          </p>
        </div>

        <div className="text-center">
          <p className="text-[10px] text-zinc-500 font-medium tracking-wide">
            DukaanKhata • by <span className="text-zinc-300 font-semibold tracking-wider">RAIZIAN</span>
          </p>
        </div>
      </div>
    </aside>
  );
};
