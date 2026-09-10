import React from 'react';
import { ShieldAlert, LogOut, Phone, Store } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export const ShopSuspendedView: React.FC = () => {
  const { shop, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#09090B] text-white flex flex-col items-center justify-center p-4 selection:bg-white/20">
      <div className="w-full max-w-md glass-card p-6 sm:p-8 rounded-3xl border border-red-500/20 shadow-2xl backdrop-blur-xl bg-zinc-950/80 text-center space-y-5 animate-fade-in">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/25 flex items-center justify-center text-red-400 mx-auto shadow-lg shadow-red-500/5">
          <ShieldAlert className="w-7 h-7 stroke-[1.75]" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-white tracking-tight">Shop Access Suspended</h2>
          <p className="text-xs text-zinc-400">
            {shop?.name || 'Your shop account'} has been deactivated by the platform administrator.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-xs text-left space-y-2 text-zinc-300">
          <div className="flex items-center gap-2 font-medium text-white">
            <Store className="w-4 h-4 text-zinc-400" />
            <span>{shop?.name || 'Verified Shop'}</span>
          </div>
          <p className="text-zinc-400 text-[11px] leading-relaxed">
            Data mutations, billing, khata access, and customer ledgers are currently locked to protect business integrity. Please contact support to reactivate your verified store account.
          </p>
        </div>

        <button
          onClick={() => logout()}
          className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 border border-white/10"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};
