import React from 'react';
import { Store, Bell, Settings, Sun, Moon, Volume2, VolumeX, ShieldCheck } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import type { Shop } from '@/types';

interface HeaderProps {
  shop: Shop;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onOpenAssistant: () => void;
  onOpenSettings?: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  shop,
  voiceEnabled,
  onToggleVoice,
  onOpenAssistant,
  onOpenSettings,
  onLogout,
}) => {
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 w-full glass-nav border-b border-border-subtle px-4 py-2.5 sm:px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Shop Info with Emerald Squircle Icon */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-emerald-600/20">
            <Store className="w-5 h-5 stroke-[2]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold text-text-primary tracking-tight truncate">
                {shop.name || 'Sunny general store'}
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-semibold border border-emerald-500/20">
                <ShieldCheck className="w-3 h-3" /> Verified
              </span>
            </div>
            <p className="text-xs text-text-secondary truncate font-medium">
              {shop.ownerName || 'Shikha Kumari'} {shop.phone && `• ${shop.phone}`}
            </p>
          </div>
        </div>

        {/* Header Action Badges matching screenshot */}
        <div className="flex items-center gap-2">
          {/* Quick Theme Toggle (Light / Dark) */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle Light and Dark Mode"
            title={`Switch to ${resolvedTheme === 'dark' ? 'Light' : 'Dark'} mode`}
            className="w-9 h-9 rounded-2xl flex items-center justify-center border border-border-subtle glass-card-hover text-text-secondary hover:text-text-primary transition-all"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-emerald-600" />
            )}
          </button>

          {/* Voice Toggle */}
          <button
            onClick={onToggleVoice}
            aria-label={voiceEnabled ? 'Disable Hindi Voice Feedback' : 'Enable Hindi Voice Feedback'}
            title={voiceEnabled ? 'Voice feedback ON (Hindi)' : 'Voice feedback OFF'}
            className={`w-9 h-9 rounded-2xl flex items-center justify-center border transition-all ${
              voiceEnabled
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-500'
                : 'border-border-subtle text-text-muted hover:text-text-secondary'
            }`}
          >
            {voiceEnabled ? (
              <Volume2 className="w-4 h-4 stroke-[2]" />
            ) : (
              <VolumeX className="w-4 h-4 stroke-[2]" />
            )}
          </button>

          {/* Notification Bell (Visual squircle from design) */}
          <button
            onClick={onOpenAssistant}
            aria-label="Notifications"
            title="Notifications & Alerts"
            className="w-9 h-9 rounded-2xl flex items-center justify-center border border-border-subtle glass-card-hover text-text-secondary hover:text-text-primary transition-all relative"
          >
            <Bell className="w-4 h-4 stroke-[2]" />
            <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2 right-2 ring-2 ring-bg-surface" />
          </button>

          {/* Settings Squircle Button */}
          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              aria-label="Open Settings"
              title="Shop & App Settings"
              className="w-9 h-9 rounded-2xl flex items-center justify-center border border-border-subtle glass-card-hover text-text-secondary hover:text-text-primary transition-all"
            >
              <Settings className="w-4 h-4 stroke-[2]" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
