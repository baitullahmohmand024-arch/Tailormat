import React from 'react';
import { Globe } from 'lucide-react';
import { Language } from '../../types/models';

interface LanguageSelectorProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  compact?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  language,
  onChangeLanguage,
  compact = false,
}) => {
  return (
    <div
      dir="ltr"
      role="group"
      aria-label="Language selector"
      className={`inline-flex items-center rounded-full bg-[#0B1628]/90 border border-white/25 hover:border-[#D6A64B]/55 shadow-[0_6px_18px_rgba(0,0,0,0.4)] transition-colors ${
        compact ? 'px-2.5 py-0.5' : 'px-3 sm:px-3.5 py-1'
      }`}
    >
      <Globe className="h-4 w-4 text-[#E0B55E] shrink-0 me-1.5 stroke-[1.75]" />
      <button
        type="button"
        onClick={() => onChangeLanguage('en')}
        aria-pressed={language === 'en'}
        className={`min-h-[30px] px-1.5 text-xs sm:text-[13px] tracking-wide transition-colors whitespace-nowrap ${
          language === 'en'
            ? 'font-semibold text-[#F8F7F3]'
            : 'font-normal text-[#9BA8BA] hover:text-[#F8F7F3]'
        }`}
      >
        EN
      </button>
      <span aria-hidden="true" className="mx-1.5 h-3.5 w-px bg-white/30" />
      <button
        type="button"
        onClick={() => onChangeLanguage('ur')}
        aria-pressed={language === 'ur'}
        className={`min-h-[30px] px-1.5 text-xs sm:text-[13px] font-urdu transition-colors whitespace-nowrap ${
          language === 'ur'
            ? 'font-bold text-[#E0B55E]'
            : 'font-normal text-[#F8F7F3]/80 hover:text-[#E0B55E]'
        }`}
      >
        اردو
      </button>
    </div>
  );
};
