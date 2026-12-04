import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Info,
  Loader2,
  Mail,
  UserRound,
} from 'lucide-react';
import { isRtl, t } from '../../i18n/translations';
import { Language } from '../../types/models';

interface WelcomeActionsProps {
  language: Language;
  googleLoading?: boolean;
  googleError?: string | null;
  onStart: () => void;
  onLoginWithGoogle: () => void;
  onEmailLogin: () => void;
  onOpenAboutDeveloper: () => void;
  onOpenHowToUse: () => void;
  onOpenAboutTailorMate: () => void;
}

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 10.2v3.9h5.45c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.93-1.78 3.04-4.4 3.04-7.52 0-.72-.06-1.41-.19-2.06H12z"
    />
    <path
      fill="#34A853"
      d="M12 22c2.75 0 5.06-.91 6.75-2.47l-3.3-2.56c-.91.61-2.08.97-3.45.97-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64A9.99 9.99 0 0 0 12 22z"
    />
    <path
      fill="#FBBC05"
      d="M6.3 13.74A5.99 5.99 0 0 1 5.98 12c0-.6.11-1.19.32-1.74V7.62H2.89A9.99 9.99 0 0 0 2 12c0 1.61.39 3.14 1.08 4.38l3.22-2.64z"
    />
    <path
      fill="#4285F4"
      d="M12 6.06c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.05 3.01 14.75 2 12 2A9.99 9.99 0 0 0 2.89 7.62l3.41 2.64c.8-2.41 3.05-4.2 5.7-4.2z"
    />
  </svg>
);

export const WelcomeActions: React.FC<WelcomeActionsProps> = ({
  language,
  googleLoading = false,
  googleError = null,
  onStart,
  onLoginWithGoogle,
  onEmailLogin,
  onOpenAboutDeveloper,
  onOpenHowToUse,
  onOpenAboutTailorMate,
}) => {
  const rtl = isRtl(language);
  const ForwardChevron = rtl ? ChevronLeft : ChevronRight;
  const ForwardArrow = rtl ? ArrowLeft : ArrowRight;

  return (
    <div className="w-full max-w-md mx-auto space-y-3">
      {googleError && (
        <div className="rounded-2xl bg-red-950/90 border border-red-400/50 px-3.5 py-2.5 text-xs text-red-100 text-start">
          {googleError}
        </div>
      )}

      {/* 1. Primary Satin Gold CTA — START */}
      <button
        type="button"
        onClick={onStart}
        className="group w-full min-h-[56px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#FFE8A3] via-[#F4C65E] to-[#D49D35] hover:from-[#FFF1C2] hover:to-[#E2AE46] text-[#061329] flex items-center justify-between gap-3 shadow-[0_12px_28px_rgba(244,198,94,0.28),inset_0_1px_0_rgba(255,255,255,0.65)] border border-[#FFF4CC]/80 active:scale-[0.985] active:brightness-95 transition-transform duration-100 text-start"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="h-10 w-10 rounded-xl bg-[#061329] text-[#F4C65E] flex items-center justify-center shrink-0 shadow-sm">
            <ForwardArrow className="h-5 w-5 stroke-[2.5]" />
          </span>
          <div className="min-w-0">
            <div className="font-bold text-base tracking-wide leading-tight">
              {t(language, 'startApp')}
            </div>
            <div className="text-[11px] font-semibold text-[#061329]/75 leading-tight mt-0.5 truncate">
              {t(language, 'welcomeStartSub')}
            </div>
          </div>
        </div>
        <span className="h-8 w-8 rounded-full bg-[#061329]/12 flex items-center justify-center shrink-0">
          <ForwardChevron className="h-4.5 w-4.5 stroke-[2.6]" />
        </span>
      </button>

      {/* 2. LOGIN WITH GOOGLE — Crisp Tailored Ivory Card */}
      <button
        type="button"
        onClick={onLoginWithGoogle}
        disabled={googleLoading}
        className="w-full min-h-[54px] px-4 py-2 rounded-2xl bg-[#F8F7F3] hover:bg-white border border-[#F4C65E]/85 text-[#061329] flex items-center justify-between gap-3 shadow-[0_8px_22px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.9)] active:scale-[0.985] transition-transform duration-100 text-start disabled:opacity-75"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="h-9 w-9 rounded-xl bg-white border border-[#061329]/10 flex items-center justify-center shrink-0 shadow-sm">
            {googleLoading ? (
              <Loader2 className="h-4.5 w-4.5 text-[#061329] animate-spin" />
            ) : (
              <GoogleMark className="h-5 w-5" />
            )}
          </span>
          <div className="min-w-0">
            <div className="font-bold text-[14.5px] text-[#061329] leading-tight">
              {googleLoading ? t(language, 'signingInWithGoogle') : t(language, 'loginWithGoogle')}
            </div>
            <div className="text-[11px] font-medium text-[#4B5565] leading-tight mt-0.5 truncate">
              {t(language, 'welcomeGoogleSub')}
            </div>
          </div>
        </div>
        <ForwardChevron className="h-4.5 w-4.5 text-[#061329]/65 shrink-0" />
      </button>

      {/* 3. LOGIN WITH EMAIL — Midnight Royal Navy & Gold Card */}
      <button
        type="button"
        onClick={onEmailLogin}
        disabled={googleLoading}
        className="w-full min-h-[54px] px-4 py-2 rounded-2xl bg-gradient-to-r from-[#132444] to-[#0B172C] hover:from-[#182D54] hover:to-[#0F1F3B] border border-[#F4C65E]/70 hover:border-[#FFE8A3] text-[#F8F7F3] flex items-center justify-between gap-3 shadow-[0_8px_22px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(244,198,94,0.22)] active:scale-[0.985] transition-transform duration-100 text-start disabled:opacity-70"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="h-9 w-9 rounded-xl bg-[#F4C65E]/18 border border-[#F4C65E]/55 flex items-center justify-center shrink-0">
            <Mail className="h-4.5 w-4.5 text-[#F4C65E]" />
          </span>
          <div className="min-w-0">
            <div className="font-bold text-[14.5px] text-[#F4C65E] leading-tight">
              {t(language, 'emailLogin')}
            </div>
            <div className="text-[11px] text-[#C7CBD4] leading-tight mt-0.5 truncate">
              {t(language, 'welcomeEmailLoginSub')}
            </div>
          </div>
        </div>
        <ForwardChevron className="h-4.5 w-4.5 text-[#F4C65E] shrink-0" />
      </button>

      {/* Secondary Navigation Options */}
      <div className="grid grid-cols-3 gap-2 sm:gap-2.5 pt-1">
        <button
          type="button"
          onClick={onOpenAboutDeveloper}
          className="min-h-[46px] px-2 py-1.5 rounded-2xl bg-[#08152B] hover:bg-[#10203C] border border-[#D6A64B]/55 hover:border-[#F4C65E] text-[#F8F7F3] flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-transform duration-100"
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
          className="min-h-[46px] px-2 py-1.5 rounded-2xl bg-[#08152B] hover:bg-[#10203C] border border-[#D6A64B]/55 hover:border-[#F4C65E] text-[#F8F7F3] flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-transform duration-100"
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
          className="min-h-[46px] px-2 py-1.5 rounded-2xl bg-[#08152B] hover:bg-[#10203C] border border-[#D6A64B]/55 hover:border-[#F4C65E] text-[#F8F7F3] flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-transform duration-100"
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

