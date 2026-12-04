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
    }, 950);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div
      onClick={onFinish}
      className="relative min-h-screen w-full overflow-hidden bg-[#0B1424] text-[#F8F7F3] flex flex-col items-center justify-between px-6 py-12 cursor-pointer select-none pt-safe pb-safe"
    >
      <div className="h-6" />

      <div className="tm-screen-enter relative z-10 flex flex-col items-center text-center max-w-sm">
        <div className="mb-5">
          <BrandMark size={88} />
        </div>

        <BrandWordmark language={language} size="lg" showTagline />

        <div className="mt-5 h-px w-12 bg-[#D6A64B]/60" aria-hidden="true" />

        <p className="mt-4 text-sm text-[#9BA8BA] tracking-wide">
          {t(language, 'heroSlogan')}
        </p>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-3">
        <div
          className="h-6 w-6 rounded-full border-[1.5px] border-white/15 border-t-[#D6A64B] animate-spin"
          aria-label="Loading TailorMate"
        />
        <span className="text-[11px] font-medium text-[#9BA8BA]">
          {t(language, 'offlineBadge')}
        </span>
      </div>
    </div>
  );
};
