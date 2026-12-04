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
      className={`inline-flex items-center gap-0.5 rounded-lg bg-[#101C30] border border-white/12 ${
        compact ? 'p-0.5' : 'p-1'
      }`}
    >
      <Globe className="h-3.5 w-3.5 text-[#9BA8BA] shrink-0 mx-1.5" />
      <button
        type="button"
        onClick={() => onChangeLanguage('en')}
        aria-pressed={language === 'en'}
        className={`min-h-[30px] px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
          language === 'en'
            ? 'bg-[#17263B] text-[#F8F7F3] border border-[#D6A64B]/40'
            : 'text-[#9BA8BA] hover:text-[#F8F7F3] border border-transparent'
        }`}
      >
        English
      </button>
      <button
        type="button"
        onClick={() => onChangeLanguage('ur')}
        aria-pressed={language === 'ur'}
        className={`min-h-[30px] px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap font-urdu ${
          language === 'ur'
            ? 'bg-[#17263B] text-[#D6A64B] border border-[#D6A64B]/40'
            : 'text-[#9BA8BA] hover:text-[#F8F7F3] border border-transparent'
        }`}
      >
        اردو
      </button>
    </div>
  );
};
