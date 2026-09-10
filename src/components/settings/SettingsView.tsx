import React, { useState } from 'react';
import {
  Settings,
  Store,
  Volume2,
  VolumeX,
  Save,
  CheckCircle2,
  ShieldCheck,
  LogOut,
  User,
  Mail,
  Phone,
  Building2,
  Info,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { Shop } from '@/types';

interface SettingsViewProps {
  shop: Shop;
  onUpdateShop: (updates: Partial<Shop>) => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  shop,
  onUpdateShop,
  voiceEnabled,
  onToggleVoice,
}) => {
  const { userProfile, logout } = useAuth();
  const [name, setName] = useState(shop.name);
  const [ownerName, setOwnerName] = useState(shop.ownerName);
  const [phone, setPhone] = useState(shop.phone);
  const [address, setAddress] = useState(shop.address || '');
  const [memoNotes, setMemoNotes] = useState(shop.memoNotes || '');
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateShop({
      name: name.trim(),
      ownerName: ownerName.trim(),
      phone: phone.trim(),
      address: address.trim() || undefined,
      memoNotes: memoNotes.trim() || undefined,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="space-y-4 animate-fade-in pb-24 md:pb-6">
      <div className="pb-1 border-b border-white/[0.08]">
        <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <Settings className="w-5 h-5 text-zinc-300" />
          <span>Shop Settings</span>
        </h2>
        <p className="text-xs text-zinc-400">Store profile, cash memo footer, and preferences</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Shop Profile Card */}
        <div className="glass-card p-5 rounded-2xl space-y-3 text-xs">
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            <Store className="w-4 h-4 text-zinc-400" />
            <span>Store Information</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-zinc-400 block mb-1">Dukaan / Shop Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full glass-input rounded-xl px-3 py-2 text-white"
              />
            </div>

            <div>
              <label className="text-zinc-400 block mb-1">Shopkeeper / Owner Name *</label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full glass-input rounded-xl px-3 py-2 text-white"
              />
            </div>

            <div>
              <label className="text-zinc-400 block mb-1">Primary Mobile Number *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full glass-input rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>

            <div>
              <label className="text-zinc-400 block mb-1">Currency</label>
              <input
                type="text"
                disabled
                value="INR (₹ Indian Rupee)"
                className="w-full glass-input rounded-xl px-3 py-2 text-zinc-400 opacity-75 cursor-not-allowed"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-zinc-400 block mb-1">Shop Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Market address shown on bills"
                className="w-full glass-input rounded-xl px-3 py-2 text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-zinc-400 block mb-1">Cash Memo Footer Note</label>
              <textarea
                rows={2}
                value={memoNotes}
                onChange={(e) => setMemoNotes(e.target.value)}
                placeholder="e.g. Goods once sold can be returned within 7 days."
                className="w-full glass-input rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-end pt-2">
            <button
              type="submit"
              className="glass-button-primary px-5 py-2.5 rounded-xl flex items-center gap-1.5 font-bold shadow-md"
            >
              {isSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Saved Successfully!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Voice & Assistant Settings */}
        <div className="glass-card p-5 rounded-2xl space-y-3 text-xs">
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-zinc-400" />
            <span>Voice & Assistant Settings</span>
          </h3>

          <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04] border border-white/10">
            <div>
              <p className="font-semibold text-white">Hindi Voice Feedback (hi-IN)</p>
              <p className="text-zinc-400 text-[11px] mt-0.5">
                Speaks Hindi spoken confirmation after payments, credit bills, and sales queries.
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleVoice}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                voiceEnabled ? 'bg-white' : 'bg-white/10'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-black transition-transform ${
                  voiceEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Account & Session Actions */}
        <div className="glass-card p-5 rounded-2xl space-y-3 text-xs">
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-zinc-400" />
            <span>Account & Verification</span>
          </h3>

          <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="font-semibold text-white flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Verified Shop Owner Account
              </p>
              <p className="text-zinc-400 text-[11px] font-mono">
                {userProfile?.email || 'Authenticated'} • ID: {shop.id}
              </p>
            </div>

            <button
              type="button"
              onClick={() => logout()}
              className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 font-semibold border border-red-500/20 flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
        {/* About App & Company */}
        <div className="glass-card p-5 rounded-2xl space-y-4 text-xs border border-white/10">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-zinc-300" />
              <span>About DukaanKhata</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[11px] text-zinc-300 font-medium">
              v2.4.0 SaaS
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-white">
                <Store className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-white text-sm">DukaanKhata</p>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
                    Production
                  </span>
                </div>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Next-generation cloud billing, digital khata, ledger integrity, and AI counter assistant tailored for modern Indian retail merchants.
                </p>
              </div>
            </div>

            {/* Company Info Box */}
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-white/[0.05] to-white/[0.01] border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 text-[11px]">Parent Company</span>
                <span className="font-bold text-white text-xs tracking-wider">RAIZIAN</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 text-[11px]">Engineering & Architecture</span>
                <span className="text-zinc-300 font-medium text-[11px]">RAIZIAN Cloud Systems</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 text-[11px]">Tenancy Security</span>
                <span className="text-zinc-300 font-mono text-[11px]">Subcollection Isolation (Zero-Trust)</span>
              </div>
            </div>

            <p className="text-center text-[10px] text-zinc-500 pt-1">
              © {new Date().getFullYear()} <strong className="text-zinc-400 font-semibold">RAIZIAN</strong>. All rights reserved. Made with excellence.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};
