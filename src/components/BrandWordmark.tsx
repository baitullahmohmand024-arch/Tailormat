import React from 'react';
import { t } from '../i18n/translations';
import { Language } from '../types/models';

interface BrandWordmarkProps {
  language?: Language;
  showTagline?: boolean;
  showScissors?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  language = 'en',
  showTagline = false,
  showScissors = false,
  size = 'md',
  className = '',
}) => {
  const titleSizeClass =
    size === 'xl'
      ? 'text-[40px] sm:text-5xl md:text-[56px]'
      : size === 'lg'
        ? 'text-4xl sm:text-5xl'
        : size === 'sm'
          ? 'text-lg'
          : 'text-3xl sm:text-4xl';

  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <div
        className={`font-display ${titleSizeClass} font-bold tracking-tight leading-none drop-shadow-[0_4px_14px_rgba(0,0,0,0.65)]`}
      >
        <span className="text-[#F8F7F3]">Tailor</span>
        <span className="bg-gradient-to-b from-[#FFF0B8] via-[#F4C65E] to-[#B6822A] bg-clip-text text-transparent">
          Mate
        </span>
      </div>

      {showTagline && (
        <p className="mt-2 text-xs sm:text-sm md:text-base font-medium tracking-[0.08em] text-[#F4C65E] drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
          {t(language, 'tagline')}
        </p>
      )}

      {showScissors && (
        <div className="mt-2.5 flex items-center justify-center gap-3 w-full max-w-[240px]" aria-hidden="true">
          <svg viewBox="0 0 90 12" className="w-16 h-2.5 opacity-85" fill="none">
            <path d="M2 8 C26 11, 52 2, 88 7" stroke="#D6A64B" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <svg viewBox="0 0 48 30" className="w-8 h-5 shrink-0" fill="none">
            <defs>
              <linearGradient id="wordmarkScissorsGold" x1="4" y1="4" x2="44" y2="26" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFF0B8" />
                <stop offset="50%" stopColor="#F4C65E" />
                <stop offset="100%" stopColor="#B6822A" />
              </linearGradient>
            </defs>
            <circle cx="11" cy="8.5" r="4.6" stroke="url(#wordmarkScissorsGold)" strokeWidth="2.1" />
            <circle cx="11" cy="21.5" r="4.6" stroke="url(#wordmarkScissorsGold)" strokeWidth="2.1" />
            <path d="M15.5 10.2 L42 21.5 M15.5 19.8 L42 8.5" stroke="url(#wordmarkScissorsGold)" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="25.5" cy="15" r="1.4" fill="#061329" stroke="#F4C65E" strokeWidth="0.9" />
          </svg>
          <svg viewBox="0 0 90 12" className="w-16 h-2.5 opacity-85" fill="none">
            <path d="M2 7 C38 2, 64 11, 88 8" stroke="#D6A64B" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </div>
      )}
    </div>
  );
};
