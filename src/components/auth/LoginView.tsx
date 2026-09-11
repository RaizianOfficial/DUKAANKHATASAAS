import React, { useState, useEffect } from 'react';
import { Store, ShieldCheck, Lock, Mail, ArrowRight, Sparkles, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface LoginViewProps {
  onLoginSuccess: (role: 'admin' | 'shop_owner') => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const { login, bootstrapAdmin, checkBootstrapStatus } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // First time SaaS Admin bootstrap state
  const [showBootstrap, setShowBootstrap] = useState(false);
  const [bootstrapNeeded, setBootstrapNeeded] = useState(false);

  useEffect(() => {
    checkBootstrapStatus()
      .then((needed) => {
        setBootstrapNeeded(needed);
        if (needed) setShowBootstrap(true);
      })
      .catch(() => {});
  }, [checkBootstrapStatus]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      if (showBootstrap) {
        if (!email.trim() || !password.trim()) {
          throw new Error('Please enter both email and password for Admin setup.');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters long.');
        }
        await bootstrapAdmin(email, password);
        onLoginSuccess('admin');
      } else {
        const result = await login(email, password);
        onLoginSuccess(result.role);
      }
    } catch (err: any) {
      console.error('[LoginView] Auth error:', err);
      let msg = err.message || 'Authentication failed. Please check credentials.';
      if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
        msg = 'Invalid email or password.';
      } else if (msg.includes('auth/user-not-found')) {
        msg = 'No user found with this email.';
      } else if (msg.includes('auth/too-many-requests')) {
        msg = 'Too many attempts. Please try again later.';
      }
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-base text-text-primary flex flex-col items-center justify-center p-4 selection:bg-emerald-500/20">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
        <div className="w-[500px] h-[500px] bg-emerald-500/[0.03] rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md space-y-6 relative z-10 animate-fade-in">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-bg-elevated border border-border-subtle text-[11px] font-medium text-text-secondary mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>A Product by <strong className="text-text-primary font-semibold tracking-wider">RAIZIAN</strong></span>
          </div>

          <div className="flex justify-center">
            <img
              src="/icons/icon-192.png"
              alt="DukaanKhata Icon"
              className="w-16 h-16 rounded-2xl shadow-xl border border-border-subtle mb-1 object-cover"
            />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary flex items-center justify-center gap-2">
            <span>DukaanKhata</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-medium">
              by RAIZIAN
            </span>
          </h1>
          <p className="text-xs text-text-secondary">
            {showBootstrap
              ? 'Platform Setup • Create the Main Administrator'
              : 'Sign in to access your verified shop or admin dashboard'}
          </p>
        </div>

        {/* Login Card */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/[0.12] shadow-2xl backdrop-blur-xl bg-zinc-950/70">
          <div className="mb-6 flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                {showBootstrap ? 'Initialize Platform Admin' : 'Secure Login'}
              </h2>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                {showBootstrap
                  ? 'First-time setup for the platform owner'
                  : 'Enter your verified account credentials'}
              </p>
            </div>
            {showBootstrap ? (
              <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 font-medium">
                <Sparkles className="w-3 h-3" /> Setup Mode
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-medium">
                <ShieldCheck className="w-3 h-3" /> Protected
              </span>
            )}
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-2.5 text-xs text-red-200">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300 block">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={showBootstrap ? 'admin@dukaankhata.com' : 'owner@yourshop.com'}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-zinc-600 text-xs focus:outline-none focus:border-white/30 focus:bg-white/[0.07] transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300 block">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-zinc-600 text-xs focus:outline-none focus:border-white/30 focus:bg-white/[0.07] transition-all font-mono"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-2.5 px-4 rounded-xl bg-white text-black hover:bg-zinc-200 font-semibold text-xs tracking-tight transition-all flex items-center justify-center gap-2 shadow-lg shadow-white/10 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Authenticating...</span>
              ) : showBootstrap ? (
                <>
                  <span>Create Admin Account</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Toggle Bootstrap Mode if needed */}
          <div className="mt-6 pt-4 border-t border-white/[0.08] text-center space-y-2">
            {bootstrapNeeded ? (
              <p className="text-[11px] text-zinc-400">
                No platform administrator detected.{' '}
                <button
                  type="button"
                  onClick={() => setShowBootstrap(!showBootstrap)}
                  className="text-white underline underline-offset-4 hover:text-zinc-300"
                >
                  {showBootstrap ? 'Return to regular sign in' : 'Setup first admin now'}
                </button>
              </p>
            ) : (
              <p className="text-[11px] text-zinc-500">
                Accounts are provisioned by the platform administrator. Self-registration is disabled.
              </p>
            )}
            <div className="pt-2 flex items-center justify-center gap-1.5 text-[10px] text-zinc-500">
              <span>ENGINEERED BY</span>
              <span className="font-bold tracking-wider text-zinc-300">RAIZIAN</span>
              <span>• SECURE CLOUD</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
