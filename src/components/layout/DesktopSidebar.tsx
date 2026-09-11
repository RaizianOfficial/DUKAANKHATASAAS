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
    <aside className="hidden md:flex flex-col w-64 shrink-0 glass-surface border-r border-border-subtle min-h-[calc(100vh-61px)] p-4">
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
                  ? 'bg-emerald-500 text-white font-bold shadow-md shadow-emerald-500/20'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-elevated/60'
              }`}
            >
              <Icon
                className={`w-4 h-4 stroke-[2] ${
                  isActive ? 'text-white' : 'text-text-secondary'
                }`}
              />
              <span>{item.label}</span>
              {item.tab === 'assistant' && (
                <span
                  className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full ${
                    isActive ? 'bg-white/20 text-white' : 'bg-emerald-500/10 text-emerald-500'
                  }`}
                >
                  AI
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Counter Quick Tip Card */}
      <div className="mt-auto pt-4 border-t border-border-subtle space-y-3">
        <div className="p-3.5 rounded-2xl bg-bg-elevated/50 border border-border-subtle text-xs">
          <p className="font-semibold text-text-primary mb-1 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Counter Voice Shortcut
          </p>
          <p className="text-text-secondary leading-relaxed text-[11px]">
            Say or type <span className="text-text-primary font-mono font-medium">"Rahul ne 500 diye"</span> in the Assistant for instant payment entry.
          </p>
        </div>

        <div className="text-center">
          <p className="text-[10px] text-text-muted font-medium tracking-wide">
            DukaanKhata • by <span className="text-text-secondary font-semibold tracking-wider">RAIZIAN</span>
          </p>
        </div>
      </div>
    </aside>
  );
};
