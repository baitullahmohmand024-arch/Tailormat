import React from 'react';
import { CheckCircle2, Ruler } from 'lucide-react';
import { t } from '../i18n/translations';
import { Language, MeasurementUnit } from '../types/models';

interface UnitScreenProps {
  language: Language;
  unit: MeasurementUnit;
  onSelectUnit: (unit: MeasurementUnit) => Promise<void>;
}

export const UnitScreen: React.FC<UnitScreenProps> = ({
  language,
  unit,
  onSelectUnit,
}) => {
  const options: Array<{ code: MeasurementUnit; title: string; example: string }> = [
    {
      code: 'in',
      title: t(language, 'inches'),
      example: '42.0 in  (106.7 cm)',
    },
    {
      code: 'cm',
      title: t(language, 'centimeters'),
      example: '106.7 cm  (42.0 in)',
    },
  ];

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-5 space-y-3 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0B1424] dark:text-white mb-1">
          <Ruler className="h-5 w-5 text-[#D6A64B]" />
          <span>{t(language, 'units')}</span>
        </div>

        <p className="text-xs text-[#8C96A5] leading-relaxed pb-2">
          {language === 'ur'
            ? 'اکائی تبدیل کرنے سے پرانی پیمائش کی درستگی متاثر نہیں ہوتی۔ تمام پیمائشیں مکمل اعشاریہ کے ساتھ محفوظ رہتی ہیں۔'
            : 'Switching your default unit converts displayed values accurately (1 in = 2.54 cm) without ever rounding or losing precision in stored records.'}
        </p>

        {options.map((opt) => {
          const active = unit === opt.code;
          return (
            <button
              key={opt.code}
              type="button"
              onClick={() => void onSelectUnit(opt.code)}
              className={`w-full min-h-[72px] rounded-2xl border p-4 flex items-center justify-between gap-3 text-start transition-colors ${
                active
                  ? 'bg-[#0B1424] text-white border-[#D6A64B]'
                  : 'bg-[#F8F7F3] dark:bg-[#0B1424] text-[#0B1424] dark:text-[#F8F7F3] border-[#0B1424]/10 dark:border-white/10 hover:border-[#D6A64B]'
              }`}
            >
              <div>
                <div className="text-base font-bold">{opt.title}</div>
                <div className={`font-mono text-xs mt-0.5 tabular-nums ${active ? 'text-[#CBD2DC]' : 'text-[#8C96A5]'}`}>
                  {opt.example}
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
