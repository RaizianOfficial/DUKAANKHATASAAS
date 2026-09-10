import React from 'react';
import { Store, Volume2, VolumeX, ShieldCheck, Sparkles, LogOut } from 'lucide-react';
import type { Shop } from '@/types';

interface HeaderProps {
  shop: Shop;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onOpenAssistant: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  shop,
  voiceEnabled,
  onToggleVoice,
  onOpenAssistant,
  onLogout,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full glass-nav border-b border-white/[0.08] px-4 py-3 sm:px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Shop Info */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-white shrink-0 shadow-inner">
            <Store className="w-5 h-5 stroke-[1.75]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
                {shop.name}
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400">
                <ShieldCheck className="w-3 h-3 text-emerald-400" /> Verified
              </span>
            </div>
            <p className="text-xs text-zinc-400 truncate">
              {shop.ownerName} • <span className="font-mono text-zinc-500">{shop.phone}</span>
            </p>
          </div>
        </div>

        {/* Header Action Badges */}
        <div className="flex items-center gap-2">
          {/* Quick Assistant Launcher */}
          <button
            onClick={onOpenAssistant}
            aria-label="Open Shop Assistant"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-medium transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-zinc-200 animate-pulse" />
            <span className="hidden xs:inline">Dukaan Assistant</span>
          </button>

          {/* Voice Toggle */}
          <button
            onClick={onToggleVoice}
            aria-label={voiceEnabled ? 'Disable Hindi Voice Feedback' : 'Enable Hindi Voice Feedback'}
            title={voiceEnabled ? 'Voice feedback ON (Hindi)' : 'Voice feedback OFF'}
            className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all ${
              voiceEnabled
                ? 'bg-white/10 border-white/20 text-white'
                : 'bg-white/[0.03] border-white/[0.06] text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {voiceEnabled ? (
              <Volume2 className="w-4 h-4 stroke-[1.75]" />
            ) : (
              <VolumeX className="w-4 h-4 stroke-[1.75]" />
            )}
          </button>

          {/* Logout Button */}
          {onLogout && (
            <button
              onClick={onLogout}
              aria-label="Sign Out"
              title="Sign Out from Shop"
              className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/10 bg-white/[0.03] hover:bg-red-500/10 hover:border-red-500/20 text-zinc-400 hover:text-red-300 transition-all"
            >
              <LogOut className="w-4 h-4 stroke-[1.75]" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
