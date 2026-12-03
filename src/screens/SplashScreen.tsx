import React, { useEffect } from 'react';
import { BrandMark } from '../components/BrandMark';
import { BrandWordmark } from '../components/BrandWordmark';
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
      className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-[#061329] via-[#0B1424] to-[#061329] text-[#F8F7F3] flex flex-col items-center justify-between px-6 py-12 cursor-pointer select-none pt-safe pb-safe"
    >
      {/* Subtle Studio Radial Lighting (pure radial gradient, no blur filter) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] rounded-full opacity-30"
        style={{
          background: 'radial-gradient(circle, rgba(244, 198, 94, 0.34) 0%, transparent 68%)',
        }}
      />

      <div className="h-8" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md">
        <div className="mb-3 drop-shadow-[0_12px_28px_rgba(244,198,94,0.3)]">
          <BrandMark size={136} />
        </div>

        <BrandWordmark language={language} size="lg" showTagline showScissors />

        <p className="mt-6 font-display italic text-base sm:text-lg text-[#F8F7F3]/90">
          {t(language, 'heroSlogan')}
        </p>
      </div>

      {/* Golden Spinner + Offline Badge */}
      <div className="relative z-10 flex flex-col items-center gap-3">
        <div
          className="h-8 w-8 rounded-full border-2 border-[#D6A64B]/25 border-t-[#F4C65E] animate-spin"
          aria-label="Loading TailorMate"
        />
        <span className="text-xs text-[#C7CBD4]">{t(language, 'offlineBadge')}</span>
      </div>

      {/* Decorative Golden Wave Arc at Bottom */}
      <svg
        viewBox="0 0 1440 240"
        className="pointer-events-none absolute bottom-0 left-0 w-full h-32 opacity-50"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,185 C340,105 720,220 1440,95"
          fill="none"
          stroke="#D6A64B"
          strokeWidth="3"
          strokeOpacity="0.5"
        />
        <path
          d="M0,210 C420,130 900,235 1440,135"
          fill="none"
          stroke="#F4C65E"
          strokeWidth="1.5"
          strokeOpacity="0.35"
        />
      </svg>
    </div>
  );
};
