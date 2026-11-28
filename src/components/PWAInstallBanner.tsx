import React, { useEffect, useState } from 'react';
import { Download, CheckCircle2 } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIosSheet, setShowIosSheet] = useState(false);

  if (isInstalled) {
    return (
      <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="h-4 w-4" />
        <span>Installed for Offline Use</span>
      </div>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#D6A64B] text-[#0B1424] font-semibold hover:bg-[#E7C170] transition-colors whitespace-nowrap ${
          compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm'
        }`}
      >
        <Download className="h-4 w-4" />
        <span>Install Offline App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIosSheet(true)}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#D6A64B]/50 px-3.5 py-2 text-xs font-semibold text-[#0B1424] dark:text-[#F8F7F3] hover:bg-[#D6A64B]/10 transition-colors"
        >
          <Download className="h-4 w-4 text-[#D6A64B]" />
          <span>Install on iOS</span>
        </button>
        {showIosSheet && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[#F8F7F3] dark:bg-[#101C30] p-6 shadow-xl">
              <h3 className="text-base font-bold text-[#0B1424] dark:text-white">Install TailorMate</h3>
              <p className="mt-2 text-sm text-[#4B5565] dark:text-[#CBD2DC]">
                Tap the Share button in Safari, then choose Add to Home Screen for full offline access.
              </p>
              <button
                type="button"
                onClick={() => setShowIosSheet(false)}
                className="mt-4 w-full min-h-[44px] rounded-xl bg-[#0B1424] text-white dark:bg-[#D6A64B] dark:text-[#0B1424] font-semibold text-sm"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
