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
      className={`inline-flex items-center rounded-full bg-[#061329]/80 backdrop-blur-md border border-[#D6A64B]/80 shadow-[0_0_16px_rgba(214,166,75,0.22)] ${
        compact ? 'px-2.5 py-1' : 'px-3 py-1'
      }`}
    >
      <Globe className="h-4 w-4 text-[#F4C65E] shrink-0 me-1.5" />
      <button
        type="button"
        onClick={() => onChangeLanguage('en')}
        aria-pressed={language === 'en'}
        className={`min-h-[34px] px-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
          language === 'en'
            ? 'text-[#F8F7F3] underline decoration-[#F4C65E] decoration-2 underline-offset-4'
            : 'text-[#C7CBD4] hover:text-[#F8F7F3]'
        }`}
      >
        English
      </button>
      <span aria-hidden="true" className="mx-1 h-3.5 w-px bg-[#D6A64B]/50" />
      <button
        type="button"
        onClick={() => onChangeLanguage('ur')}
        aria-pressed={language === 'ur'}
        className={`min-h-[34px] px-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
          language === 'ur'
            ? 'text-[#F4C65E] underline decoration-[#F4C65E] decoration-2 underline-offset-4'
            : 'text-[#D6A64B]/85 hover:text-[#F4C65E]'
        }`}
      >
        اردو
      </button>
    </div>
  );
};
