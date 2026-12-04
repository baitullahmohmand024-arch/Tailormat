import React from 'react';
import { FileText, MessageSquare, Ruler, Users } from 'lucide-react';
import { t } from '../../i18n/translations';
import { Language } from '../../types/models';

interface FeatureHighlightPanelProps {
  language: Language;
}

export const FeatureHighlightPanel: React.FC<FeatureHighlightPanelProps> = ({ language }) => {
  const items = [
    { key: 'customers', label: t(language, 'welcomeFeatureCustomers'), Icon: Users },
    { key: 'measurements', label: t(language, 'welcomeFeatureMeasurements'), Icon: Ruler },
    { key: 'sms', label: t(language, 'welcomeFeatureSms'), Icon: MessageSquare },
    { key: 'pdf', label: t(language, 'welcomeFeaturePdf'), Icon: FileText },
  ] as const;

  return (
    <section
      aria-label="TailorMate key capabilities"
      className="w-full rounded-xl bg-[#101C30] border border-white/10 overflow-hidden"
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-white/8 rtl:divide-x-reverse">
        {items.map(({ key, label, Icon }) => (
          <div
            key={key}
            className="px-3 py-3 flex sm:flex-col items-center sm:justify-center gap-2.5 sm:gap-1.5 text-start sm:text-center"
          >
            <Icon className="h-4 w-4 text-[#D6A64B] shrink-0 stroke-[1.75]" />
            <span className="text-[11.5px] font-medium text-[#F8F7F3]/90 leading-snug">
              {label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
