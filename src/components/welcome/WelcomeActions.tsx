import React from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Info, UserRound } from 'lucide-react';
import { isRtl, t } from '../../i18n/translations';
import { Language } from '../../types/models';

interface WelcomeActionsProps {
  language: Language;
  onGetStarted: () => void;
  onOpenAboutDeveloper: () => void;
  onOpenHowToUse: () => void;
  onOpenAboutTailorMate: () => void;
}

export const WelcomeActions: React.FC<WelcomeActionsProps> = ({
  language,
  onGetStarted,
  onOpenAboutDeveloper,
  onOpenHowToUse,
  onOpenAboutTailorMate,
}) => {
  const rtl = isRtl(language);
  const ForwardChevron = rtl ? ChevronLeft : ChevronRight;

  return (
    <div className="w-full max-w-md mx-auto space-y-3">
      {/* Primary Golden Pill CTA — Get Started */}
      <button
        type="button"
        onClick={onGetStarted}
        className="w-full min-h-[52px] sm:min-h-[54px] rounded-full bg-gradient-to-b from-[#FFE699] via-[#F4C65E] to-[#C8932E] hover:from-[#FFF0B8] hover:to-[#D6A64B] text-[#061329] font-bold text-base sm:text-lg flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(244,198,94,0.42),0_10px_24px_rgba(0,0,0,0.45)] border border-[#FFF0B8]/70 active:scale-[0.98] transition-all"
      >
        <span>{t(language, 'getStarted')}</span>
        <ForwardChevron className="h-5 w-5 stroke-[2.6]" />
      </button>

      {/* Three Secondary Navigation Cards Horizontally Below Get Started (NO Login Button) */}
      <div className="grid grid-cols-3 gap-2 sm:gap-2.5 pt-0.5">
        <button
          type="button"
          onClick={onOpenAboutDeveloper}
          className="min-h-[48px] px-2 py-2 rounded-2xl bg-[#061329]/82 hover:bg-[#101C30]/92 backdrop-blur-md border border-[#D6A64B]/75 hover:border-[#F4C65E] text-[#F8F7F3] flex items-center justify-center gap-1.5 shadow-[0_0_14px_rgba(214,166,75,0.16)] active:scale-[0.98] transition-all"
        >
          <span className="h-6 w-6 rounded-full bg-[#F4C65E]/15 border border-[#F4C65E]/40 flex items-center justify-center shrink-0">
            <UserRound className="h-3.5 w-3.5 text-[#F4C65E]" />
          </span>
          <span className="text-[10.5px] sm:text-xs font-semibold leading-tight text-center">
            {t(language, 'aboutDeveloper')}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenHowToUse}
          className="min-h-[48px] px-2 py-2 rounded-2xl bg-[#061329]/82 hover:bg-[#101C30]/92 backdrop-blur-md border border-[#D6A64B]/75 hover:border-[#F4C65E] text-[#F8F7F3] flex items-center justify-center gap-1.5 shadow-[0_0_14px_rgba(214,166,75,0.16)] active:scale-[0.98] transition-all"
        >
          <span className="h-6 w-6 rounded-full bg-[#F4C65E]/15 border border-[#F4C65E]/40 flex items-center justify-center shrink-0">
            <BookOpen className="h-3.5 w-3.5 text-[#F4C65E]" />
          </span>
          <span className="text-[10.5px] sm:text-xs font-semibold leading-tight text-center">
            {t(language, 'howToUse')}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenAboutTailorMate}
          className="min-h-[48px] px-2 py-2 rounded-2xl bg-[#061329]/82 hover:bg-[#101C30]/92 backdrop-blur-md border border-[#D6A64B]/75 hover:border-[#F4C65E] text-[#F8F7F3] flex items-center justify-center gap-1.5 shadow-[0_0_14px_rgba(214,166,75,0.16)] active:scale-[0.98] transition-all"
        >
          <span className="h-6 w-6 rounded-full bg-[#F4C65E]/15 border border-[#F4C65E]/40 flex items-center justify-center shrink-0">
            <Info className="h-3.5 w-3.5 text-[#F4C65E]" />
          </span>
          <span className="text-[10.5px] sm:text-xs font-semibold leading-tight text-center">
            {t(language, 'aboutTailorMate')}
          </span>
        </button>
      </div>
    </div>
  );
};
