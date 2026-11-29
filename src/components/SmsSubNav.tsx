import React from 'react';
import { CalendarClock, History, Send } from 'lucide-react';
import { t } from '../i18n/translations';
import { Language, ScreenName } from '../types/models';

interface SmsSubNavProps {
  language: Language;
  activeScreen: 'sms_center' | 'sms_schedule' | 'sms_history';
  onNavigate: (screen: ScreenName) => void;
  historyCount?: number;
}

export const SmsSubNav: React.FC<SmsSubNavProps> = ({
  language,
  activeScreen,
  onNavigate,
  historyCount,
}) => {
  const tabs: Array<{
    id: 'sms_center' | 'sms_schedule' | 'sms_history';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'sms_center', label: t(language, 'sendSms'), icon: Send },
    { id: 'sms_schedule', label: t(language, 'scheduleSms'), icon: CalendarClock },
    {
      id: 'sms_history',
      label:
        typeof historyCount === 'number' && historyCount > 0
          ? `${t(language, 'smsHistory')} (${historyCount})`
          : t(language, 'smsHistory'),
      icon: History,
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#0B1424] p-1.5 border border-white/10 shadow-sm">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeScreen === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate(tab.id)}
            className={`min-h-[44px] px-2.5 py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              active
                ? 'bg-[#D6A64B] text-[#0B1424] shadow-sm'
                : 'text-[#CBD2DC] hover:bg-white/10 hover:text-white'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate tabular-nums">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};
