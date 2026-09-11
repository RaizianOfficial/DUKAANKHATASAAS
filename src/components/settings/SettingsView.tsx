import React, { useState, useEffect } from 'react';
import {
  Settings,
  Store,
  Volume2,
  Save,
  CheckCircle2,
  ShieldCheck,
  LogOut,
  Building2,
  Moon,
  Sun,
  Laptop,
  Download,
  Smartphone,
  Share2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme, type Theme } from '@/context/ThemeContext';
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
  const { theme, setTheme, resolvedTheme } = useTheme();

  const [name, setName] = useState(shop.name);
  const [ownerName, setOwnerName] = useState(shop.ownerName);
  const [phone, setPhone] = useState(shop.phone);
  const [address, setAddress] = useState(shop.address || '');
  const [memoNotes, setMemoNotes] = useState(shop.memoNotes || '');
  const [isSaved, setIsSaved] = useState(false);

  // PWA install state
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    setIsInstalled(isStandalone);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      alert(
        'Agar aap mobile ya Chrome me hain, toh browser menu (⋮) kholkar "Add to Home Screen" ya "Install App" par tap karein.'
      );
    }
  };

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

  const themes: Array<{ key: Theme; label: string; icon: React.ElementType; desc: string }> = [
    { key: 'dark', label: 'Dark Mode', icon: Moon, desc: 'Sleek obsidian glass with high contrast' },
    { key: 'light', label: 'Light Mode', icon: Sun, desc: 'Clean daylight layout for bright counters' },
    { key: 'system', label: 'System', icon: Laptop, desc: 'Sync automatically with device theme' },
  ];

  return (
    <div className="space-y-4 animate-fade-in pb-24 md:pb-6">
      {/* Header */}
      <div className="pb-1 border-b border-border-subtle flex items-center justify-between">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-text-primary tracking-tight flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-500" />
            <span>Settings & Preferences</span>
          </h2>
          <p className="text-xs text-text-secondary">
            Store profile, theme appearance, cash memo, and PWA setup
          </p>
        </div>
      </div>

      {/* 1. Theme & Appearance (Light / Dark Switcher) */}
      <div className="glass-card p-5 rounded-2xl space-y-3.5 text-xs">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-text-primary text-sm flex items-center gap-2">
            {resolvedTheme === 'dark' ? (
              <Moon className="w-4 h-4 text-emerald-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
            <span>Theme & Display Look</span>
          </h3>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-semibold border border-emerald-500/20">
            Active: {resolvedTheme === 'dark' ? 'Dark' : 'Light'}
          </span>
        </div>

        <p className="text-text-secondary text-[11px]">
          Choose the theme that best fits your retail environment. Switch between high-contrast dark glass and crisp daylight mode.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          {themes.map((t) => {
            const Icon = t.icon;
            const isSelected = theme === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTheme(t.key)}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-emerald-500/10 border-emerald-500 text-text-primary shadow-sm ring-1 ring-emerald-500/30'
                    : 'bg-bg-elevated/40 border-border-subtle hover:border-border-strong text-text-secondary'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-2">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      isSelected
                        ? 'bg-emerald-500 text-white'
                        : 'bg-bg-elevated text-text-secondary'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  {isSelected && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  )}
                </div>
                <div>
                  <p className="font-bold text-xs text-text-primary">{t.label}</p>
                  <p className="text-[10px] text-text-muted mt-0.5 leading-snug">{t.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. PWA Web App Installation */}
      <div className="glass-card p-5 rounded-2xl space-y-3 text-xs border border-emerald-500/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/icons/icon-192.png"
              alt="DukaanKhata"
              className="w-11 h-11 rounded-xl shadow-md border border-border-subtle object-cover"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-text-primary text-sm">
                  DukaanKhata Web App (PWA)
                </h3>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                    isInstalled
                      ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                      : 'bg-blue-500/15 text-blue-500 border-blue-500/30'
                  }`}
                >
                  {isInstalled ? 'Installed App' : 'Installable PWA'}
                </span>
              </div>
              <p className="text-text-secondary text-[11px] mt-0.5">
                Install as a standalone native-like app on Mobile, Tablet, or PC
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleInstallClick}
            className="hidden xs:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-md shadow-emerald-500/20 active:scale-95 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isInstalled ? 'Re-install / Launch' : 'Install to Device'}</span>
          </button>
        </div>

        <div className="p-3 rounded-xl bg-bg-elevated/60 border border-border-subtle text-[11px] text-text-secondary flex items-start gap-2.5">
          <Smartphone className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-text-primary">Instant Offline Shell & Faster Billing: </span>
            App install karne ke baad home screen se bina browser frame ke 1-tap me open hoga aur internet slow hone par bhi counter smoothly chalega.
          </div>
        </div>

        <div className="xs:hidden pt-1">
          <button
            type="button"
            onClick={handleInstallClick}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-500/20"
          >
            <Download className="w-4 h-4" />
            <span>{isInstalled ? 'App Installed' : 'Install App to Home Screen'}</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 3. Shop Profile Card */}
        <div className="glass-card p-5 rounded-2xl space-y-3 text-xs">
          <h3 className="font-bold text-text-primary text-sm flex items-center gap-2">
            <Store className="w-4 h-4 text-emerald-500" />
            <span>Store Information</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-text-secondary block mb-1">Dukaan / Shop Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full glass-input rounded-xl px-3 py-2 text-text-primary"
              />
            </div>

            <div>
              <label className="text-text-secondary block mb-1">Shopkeeper / Owner Name *</label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full glass-input rounded-xl px-3 py-2 text-text-primary"
              />
            </div>

            <div>
              <label className="text-text-secondary block mb-1">Primary Mobile Number *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full glass-input rounded-xl px-3 py-2 text-text-primary font-mono"
              />
            </div>

            <div>
              <label className="text-text-secondary block mb-1">Currency</label>
              <input
                type="text"
                disabled
                value="INR (₹ Indian Rupee)"
                className="w-full glass-input rounded-xl px-3 py-2 text-text-muted opacity-75 cursor-not-allowed"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-text-secondary block mb-1">Shop Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Market address shown on bills"
                className="w-full glass-input rounded-xl px-3 py-2 text-text-primary"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-text-secondary block mb-1">Cash Memo Footer Note</label>
              <textarea
                rows={2}
                value={memoNotes}
                onChange={(e) => setMemoNotes(e.target.value)}
                placeholder="e.g. Goods once sold can be returned within 7 days."
                className="w-full glass-input rounded-xl px-3 py-2 text-text-primary"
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
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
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

        {/* 4. Voice & Assistant Settings */}
        <div className="glass-card p-5 rounded-2xl space-y-3 text-xs">
          <h3 className="font-bold text-text-primary text-sm flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-emerald-500" />
            <span>Voice & Assistant Settings</span>
          </h3>

          <div className="flex items-center justify-between p-3 rounded-xl bg-bg-elevated/40 border border-border-subtle">
            <div>
              <p className="font-semibold text-text-primary">Hindi Voice Feedback (hi-IN)</p>
              <p className="text-text-secondary text-[11px] mt-0.5">
                Speaks Hindi spoken confirmation after payments, credit bills, and sales queries.
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleVoice}
              aria-label="Toggle Hindi Voice Feedback"
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                voiceEnabled ? 'bg-emerald-500' : 'bg-zinc-400/30'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  voiceEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 5. Account & Session Actions */}
        <div className="glass-card p-5 rounded-2xl space-y-3 text-xs">
          <h3 className="font-bold text-text-primary text-sm flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Account & Verification</span>
          </h3>

          <div className="p-3.5 rounded-xl bg-bg-elevated/40 border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="font-semibold text-text-primary flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Verified Shop Owner Account
              </p>
              <p className="text-text-secondary text-[11px] font-mono">
                {userProfile?.email || 'Authenticated'} • ID: {shop.id}
              </p>
            </div>

            <button
              type="button"
              onClick={() => logout()}
              className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 font-semibold border border-rose-500/20 flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* 6. About App & Company */}
        <div className="glass-card p-5 rounded-2xl space-y-4 text-xs border border-border-subtle">
          <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
            <h3 className="font-bold text-text-primary text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-500" />
              <span>About DukaanKhata</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-bg-elevated border border-border-subtle text-[11px] text-text-secondary font-medium">
              v2.5.0 PWA Web App
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-bg-elevated/40 border border-border-subtle">
              <img
                src="/icons/icon-96.png"
                alt="DukaanKhata Icon"
                className="w-10 h-10 rounded-xl shadow border border-border-subtle shrink-0"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-text-primary text-sm">DukaanKhata</p>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 font-semibold">
                    Production PWA
                  </span>
                </div>
                <p className="text-text-secondary text-[11px] leading-relaxed">
                  Next-generation cloud billing, digital khata, ledger integrity, and AI counter assistant tailored for modern Indian retail merchants.
                </p>
              </div>
            </div>

            {/* Company Info Box */}
            <div className="p-3.5 rounded-xl bg-bg-elevated/50 border border-border-subtle space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary text-[11px]">Parent Company</span>
                <span className="font-bold text-text-primary text-xs tracking-wider">RAIZIAN</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary text-[11px]">Engineering & Architecture</span>
                <span className="text-text-primary font-medium text-[11px]">RAIZIAN Cloud Systems</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary text-[11px]">PWA Architecture</span>
                <span className="text-emerald-500 font-mono text-[11px]">Installable Web App (VitePWA)</span>
              </div>
            </div>

            <p className="text-center text-[10px] text-text-muted pt-1">
              © {new Date().getFullYear()} <strong className="text-text-secondary font-semibold">RAIZIAN</strong>. All rights reserved. Made with excellence.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};
