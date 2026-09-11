import React, { useState, useEffect } from 'react';
import { Download, X, Share, PlusSquare } from 'lucide-react';

export const PwaInstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    // Check if already installed
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true;
    if (isStandalone) return;

    // Check if user previously dismissed prompt in this session
    const dismissedAt = localStorage.getItem('dk_pwa_dismissed');
    if (dismissedAt && Date.now() - parseInt(dismissedAt, 10) < 24 * 60 * 60 * 1000) {
      // Dismissed within 24h
      return;
    }

    // Check iOS Safari
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSSafari = /iphone|ipad|ipod/.test(userAgent) && !/crios|fxios|opios/.test(userAgent);

    if (isIOSSafari && !isStandalone) {
      setIsIOS(true);
      // Show gentle iOS install nudge after 3 seconds
      const timer = setTimeout(() => setIsVisible(true), 3000);
      return () => clearTimeout(timer);
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Delay prompt slightly so merchant isn't overwhelmed immediately upon loading
      setTimeout(() => setIsVisible(true), 2000);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstall = async () => {
    if (isIOS) {
      setShowIOSGuide(true);
      return;
    }

    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsVisible(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setShowIOSGuide(false);
    localStorage.setItem('dk_pwa_dismissed', Date.now().toString());
  };

  if (!isVisible) return null;

  return (
    <>
      <div className="fixed top-16 left-3 right-3 sm:left-auto sm:right-6 z-50 max-w-md mx-auto sm:w-96 animate-slide-up">
        <div className="glass-card p-3 rounded-2xl border border-emerald-500/30 shadow-2xl flex items-center justify-between gap-3 bg-bg-surface/95 backdrop-blur-xl">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/icons/icon-192.png"
              alt="DukaanKhata App"
              className="w-10 h-10 rounded-xl shadow-md border border-white/10 shrink-0 object-cover"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-bold text-text-primary truncate">
                  Install DukaanKhata
                </p>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-500 font-semibold">
                  Fast App
                </span>
              </div>
              <p className="text-[11px] text-text-secondary truncate">
                1-Tap counter billing & offline access
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleInstall}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-md shadow-emerald-500/20 active:scale-95 transition-all flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Install</span>
            </button>
            <button
              onClick={handleDismiss}
              aria-label="Dismiss prompt"
              className="p-1.5 text-text-muted hover:text-text-primary rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* iOS Safari Instructions Drawer / Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="glass-card p-5 rounded-3xl max-w-sm w-full space-y-4 bg-bg-surface border border-emerald-500/30 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
              <div className="flex items-center gap-2">
                <img src="/icons/icon-192.png" alt="App Icon" className="w-8 h-8 rounded-lg" />
                <h3 className="font-bold text-sm text-text-primary">Add to Home Screen</h3>
              </div>
              <button onClick={() => setShowIOSGuide(false)} className="text-text-muted hover:text-text-primary p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-text-secondary">
              <div className="flex items-start gap-3 p-2.5 rounded-xl bg-bg-elevated border border-border-subtle">
                <div className="w-7 h-7 rounded-lg bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
                  <Share className="w-4 h-4" />
                </div>
                <div>
                  <strong className="text-text-primary font-semibold">Step 1:</strong> Tap the{' '}
                  <span className="text-text-primary font-bold">Share</span> button at the bottom of Safari.
                </div>
              </div>

              <div className="flex items-start gap-3 p-2.5 rounded-xl bg-bg-elevated border border-border-subtle">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                  <PlusSquare className="w-4 h-4" />
                </div>
                <div>
                  <strong className="text-text-primary font-semibold">Step 2:</strong> Scroll down and select{' '}
                  <span className="text-text-primary font-bold">"Add to Home Screen"</span>.
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-500/20"
            >
              Got it!
            </button>
          </div>
        </div>
      )}
    </>
  );
};
