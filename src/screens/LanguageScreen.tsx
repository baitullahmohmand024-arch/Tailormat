import React from 'react';
import { CheckCircle2, Globe } from 'lucide-react';
import { t } from '../i18n/translations';
import { Language } from '../types/models';

interface LanguageScreenProps {
  language: Language;
  onSelectLanguage: (lang: Language) => Promise<void>;
}

export const LanguageScreen: React.FC<LanguageScreenProps> = ({
  language,
  onSelectLanguage,
}) => {
  const options: Array<{ code: Language; title: string; subtitle: string; directionLabel: string }> = [
    {
      code: 'en',
      title: 'English',
      subtitle: 'Left-to-Right (LTR) interface & English garment labels',
      directionLabel: 'LTR',
    },
    {
      code: 'ur',
      title: 'اردو (Urdu)',
      subtitle: 'دائیں سے بائیں (RTL) لے آؤٹ اور اردو پیمائش کے نام',
      directionLabel: 'RTL',
    },
  ];

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-5 space-y-3 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0B1424] dark:text-white mb-2">
          <Globe className="h-5 w-5 text-[#D6A64B]" />
          <span>{t(language, 'language')}</span>
        </div>

        {options.map((opt) => {
          const active = language === opt.code;
          return (
            <button
              key={opt.code}
              type="button"
              onClick={() => void onSelectLanguage(opt.code)}
              className={`w-full min-h-[72px] rounded-2xl border p-4 flex items-center justify-between gap-3 text-start transition-colors ${
                active
                  ? 'bg-[#0B1424] text-white border-[#D6A64B]'
                  : 'bg-[#F8F7F3] dark:bg-[#0B1424] text-[#0B1424] dark:text-[#F8F7F3] border-[#0B1424]/10 dark:border-white/10 hover:border-[#D6A64B]'
              }`}
            >
              <div>
                <div className="text-base font-bold">{opt.title}</div>
                <div className={`text-xs mt-0.5 ${active ? 'text-[#CBD2DC]' : 'text-[#8C96A5]'}`}>
                  {opt.subtitle} · {opt.directionLabel}
                </div>
              </div>
              {active && <CheckCircle2 className="h-5 w-5 text-[#D6A64B] shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};
