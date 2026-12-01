import React from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Info,
  Loader2,
  LogIn,
  UserRound,
} from 'lucide-react';
import { isRtl, t } from '../../i18n/translations';
import { Language } from '../../types/models';

interface WelcomeActionsProps {
  language: Language;
  googleLoading?: boolean;
  googleError?: string | null;
  onGetStarted: () => void;
  onContinueWithGoogle: () => void;
  onSignIn: () => void;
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
  onGetStarted,
  onContinueWithGoogle,
  onSignIn,
  onOpenAboutDeveloper,
  onOpenHowToUse,
  onOpenAboutTailorMate,
}) => {
  const rtl = isRtl(language);
  const ForwardChevron = rtl ? ChevronLeft : ChevronRight;

  return (
    <div className="w-full max-w-md mx-auto space-y-2.5">
      {googleError && (
        <div className="rounded-2xl bg-red-500/15 border border-red-400/40 px-3.5 py-2.5 text-xs text-red-200 text-start">
          {googleError}
        </div>
      )}

      {/* 1. Primary Golden Pill CTA — GET STARTED */}
      <button
        type="button"
        onClick={onGetStarted}
        disabled={googleLoading}
        className="w-full min-h-[54px] px-4 py-2 rounded-2xl bg-gradient-to-b from-[#FFE699] via-[#F4C65E] to-[#C8932E] hover:from-[#FFF0B8] hover:to-[#D6A64B] text-[#061329] flex items-center justify-between gap-3 shadow-[0_0_26px_rgba(244,198,94,0.38),0_10px_22px_rgba(0,0,0,0.45)] border border-[#FFF0B8]/70 active:scale-[0.985] transition-all text-start disabled:opacity-60"
      >
        <div className="min-w-0">
          <div className="font-bold text-sm sm:text-base uppercase tracking-wide leading-tight">
            {t(language, 'getStarted')}
          </div>
          <div className="text-[11px] font-medium text-[#061329]/80 leading-tight mt-0.5">
            {t(language, 'welcomeGetStartedSub')}
          </div>
        </div>
        <ForwardChevron className="h-5 w-5 stroke-[2.6] shrink-0" />
      </button>

      {/* 2. CONTINUE WITH GOOGLE */}
      <button
        type="button"
        onClick={onContinueWithGoogle}
        disabled={googleLoading}
        className="w-full min-h-[54px] px-4 py-2 rounded-2xl bg-[#0B1424]/92 hover:bg-[#101C30] backdrop-blur-md border border-[#F4C65E]/75 hover:border-[#FFE699] text-[#F8F7F3] flex items-center justify-between gap-3 shadow-[0_0_18px_rgba(214,166,75,0.2)] active:scale-[0.985] transition-all text-start disabled:opacity-70"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="h-8 w-8 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm">
            {googleLoading ? (
              <Loader2 className="h-4 w-4 text-[#061329] animate-spin" />
            ) : (
              <GoogleMark className="h-4.5 w-4.5" />
            )}
          </span>
          <div className="min-w-0">
            <div className="font-bold text-sm sm:text-[15px] uppercase tracking-wide text-[#F4C65E] leading-tight">
              {googleLoading ? t(language, 'signingInWithGoogle') : t(language, 'continueWithGoogle')}
            </div>
            <div className="text-[11px] text-[#C7CBD4] leading-tight mt-0.5">
              {t(language, 'welcomeGoogleSub')}
            </div>
          </div>
        </div>
        <ForwardChevron className="h-4 w-4 text-[#F4C65E] shrink-0" />
      </button>

      {/* 3. SIGN IN */}
      <button
        type="button"
        onClick={onSignIn}
        disabled={googleLoading}
        className="w-full min-h-[52px] px-4 py-2 rounded-2xl bg-[#061329]/85 hover:bg-[#101C30] backdrop-blur-md border border-[#D6A64B]/45 hover:border-[#F4C65E] text-[#F8F7F3] flex items-center justify-between gap-3 active:scale-[0.985] transition-all text-start disabled:opacity-60"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="h-8 w-8 rounded-xl bg-[#D6A64B]/15 border border-[#D6A64B]/45 flex items-center justify-center shrink-0">
            <LogIn className="h-4 w-4 text-[#F4C65E]" />
          </span>
          <div className="min-w-0">
            <div className="font-bold text-sm uppercase tracking-wide text-[#F8F7F3] leading-tight">
              {t(language, 'signIn')}
            </div>
            <div className="text-[11px] text-[#C7CBD4] leading-tight mt-0.5">
              {t(language, 'welcomeSignInSub')}
            </div>
          </div>
        </div>
        <ForwardChevron className="h-4 w-4 text-[#C7CBD4] shrink-0" />
      </button>

      {/* Three Secondary Navigation Cards Horizontally Below */}
      <div className="grid grid-cols-3 gap-2 sm:gap-2.5 pt-1">
        <button
          type="button"
          onClick={onOpenAboutDeveloper}
          className="min-h-[46px] px-2 py-1.5 rounded-2xl bg-[#061329]/82 hover:bg-[#101C30]/92 backdrop-blur-md border border-[#D6A64B]/65 hover:border-[#F4C65E] text-[#F8F7F3] flex items-center justify-center gap-1.5 shadow-[0_0_14px_rgba(214,166,75,0.14)] active:scale-[0.98] transition-all"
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
          className="min-h-[46px] px-2 py-1.5 rounded-2xl bg-[#061329]/82 hover:bg-[#101C30]/92 backdrop-blur-md border border-[#D6A64B]/65 hover:border-[#F4C65E] text-[#F8F7F3] flex items-center justify-center gap-1.5 shadow-[0_0_14px_rgba(214,166,75,0.14)] active:scale-[0.98] transition-all"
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
          className="min-h-[46px] px-2 py-1.5 rounded-2xl bg-[#061329]/82 hover:bg-[#101C30]/92 backdrop-blur-md border border-[#D6A64B]/65 hover:border-[#F4C65E] text-[#F8F7F3] flex items-center justify-center gap-1.5 shadow-[0_0_14px_rgba(214,166,75,0.14)] active:scale-[0.98] transition-all"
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
