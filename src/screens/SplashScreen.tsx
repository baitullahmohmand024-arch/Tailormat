import React, { useEffect } from 'react';
import { BrandMark } from '../components/BrandMark';
import { t } from '../i18n/translations';
import { Language } from '../types/models';

interface SplashScreenProps {
  language: Language;
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ language, onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish();
    }, 1200);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div
      onClick={onFinish}
      className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-[#0B1424] via-[#101C30] to-[#0B1424] text-[#F8F7F3] flex flex-col items-center justify-between px-6 py-12 cursor-pointer select-none"
    >
      <div className="h-8" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md">
        <div className="mb-5 drop-shadow-[0_10px_28px_rgba(214,166,75,0.28)]">
          <BrandMark size={108} />
        </div>

        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
          <span className="text-[#D6A64B]">Tailor</span>
          <span className="text-[#F8F7F3]">Mate</span>
        </h1>

        <p className="mt-2.5 text-sm sm:text-base font-medium tracking-wider text-[#E7C170]">
          {t(language, 'tagline')}
        </p>

        <p className="mt-8 font-display italic text-lg text-[#F8F7F3]/90">
          {t(language, 'heroSlogan')}
        </p>
      </div>

      {/* Golden Sweeping Ribbon Accent + Spinner */}
      <div className="relative z-10 flex flex-col items-center gap-4">
        <div
          className="h-8 w-8 rounded-full border-2 border-[#D6A64B]/25 border-t-[#D6A64B] animate-spin"
          aria-label="Loading TailorMate"
        />
        <span className="text-xs text-[#8C96A5]">{t(language, 'offlineBadge')}</span>
      </div>

      {/* Decorative Golden Wave Arc at Bottom */}
      <svg
        viewBox="0 0 1440 240"
        className="pointer-events-none absolute bottom-0 left-0 w-full h-36 opacity-55"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,180 C320,80 680,220 1440,90 L1440,240 L0,240 Z"
          fill="none"
          stroke="#D6A64B"
          strokeWidth="4"
          strokeOpacity="0.45"
        />
        <path
          d="M0,210 C420,120 900,235 1440,135"
          fill="none"
          stroke="#E7C170"
          strokeWidth="2"
          strokeOpacity="0.35"
        />
      </svg>
    </div>
  );
};
