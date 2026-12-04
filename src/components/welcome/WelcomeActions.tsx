import React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Mail,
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

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'h-4.5 w-4.5' }) => (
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
    <div className="w-full space-y-2.5">
      {googleError && (
        <div
          role="alert"
          className="rounded-xl bg-red-950/80 border border-red-400/35 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-red-100 text-start"
        >
          <AlertCircle className="h-4 w-4 text-red-300 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{googleError}</span>
        </div>
      )}

      {/* A. Primary — Start Without Account (Offline Local Mode) */}
      <button
        type="button"
        onClick={onStart}
        disabled={googleLoading}
        className="w-full min-h-[58px] px-4 py-3 rounded-xl bg-[#D6A64B] hover:bg-[#E0B55E] text-[#0B1424] flex items-center justify-between gap-3 shadow-sm active:scale-[0.985] transition text-start disabled:opacity-60"
      >
        <div className="min-w-0">
          <div className="font-semibold text-[15px] tracking-tight leading-snug">
            {t(language, 'startApp')}
          </div>
          <div className="text-[11.5px] font-medium text-[#0B1424]/75 leading-snug mt-0.5 truncate">
            {t(language, 'welcomeStartSub')}
          </div>
        </div>
        <span className="h-8 w-8 rounded-lg bg-[#0B1424]/12 flex items-center justify-center shrink-0">
          <ForwardArrow className="h-4 w-4 stroke-[2.25]" />
        </span>
      </button>

      {/* B. Secondary — Continue with Google (Cloud Backup & Sync, Requires Internet) */}
      <button
        type="button"
        onClick={onLoginWithGoogle}
        disabled={googleLoading}
        className="w-full min-h-[56px] px-4 py-2.5 rounded-xl bg-[#F8F7F3] hover:bg-white text-[#0B1424] border border-white/20 flex items-center justify-between gap-3 active:scale-[0.985] transition text-start disabled:opacity-70"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="h-8 w-8 rounded-lg bg-white border border-[#0B1424]/10 flex items-center justify-center shrink-0">
            {googleLoading ? (
              <Loader2 className="h-4 w-4 text-[#0B1424] animate-spin" />
            ) : (
              <GoogleMark className="h-4.5 w-4.5" />
            )}
          </span>
          <div className="min-w-0">
            <div className="font-semibold text-[14.5px] text-[#0B1424] leading-snug">
              {googleLoading ? t(language, 'signingInWithGoogle') : t(language, 'loginWithGoogle')}
            </div>
            <div className="text-[11.5px] text-[#4B5565] leading-snug mt-0.5 truncate">
              {t(language, 'welcomeGoogleSub')}
            </div>
          </div>
        </div>
        <ForwardChevron className="h-4 w-4 text-[#0B1424]/55 shrink-0" />
      </button>

      {/* C. Tertiary — Sign in with Email (Existing Accounts with Linked App Password) */}
      <button
        type="button"
        onClick={onEmailLogin}
        disabled={googleLoading}
        className="w-full min-h-[56px] px-4 py-2.5 rounded-xl bg-[#17263B] hover:bg-[#1D2F49] border border-white/12 hover:border-[#D6A64B]/45 text-[#F8F7F3] flex items-center justify-between gap-3 active:scale-[0.985] transition text-start disabled:opacity-60"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="h-8 w-8 rounded-lg bg-[#0B1424]/55 border border-white/10 flex items-center justify-center shrink-0">
            <Mail className="h-4 w-4 text-[#D6A64B]" />
          </span>
          <div className="min-w-0">
            <div className="font-semibold text-[14.5px] text-[#F8F7F3] leading-snug">
              {t(language, 'emailLogin')}
            </div>
            <div className="text-[11.5px] text-[#9BA8BA] leading-snug mt-0.5 truncate">
              {t(language, 'welcomeEmailLoginSub')}
            </div>
          </div>
        </div>
        <ForwardChevron className="h-4 w-4 text-[#9BA8BA] shrink-0" />
      </button>

      {/* Quiet Secondary Links */}
      <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-x-2 gap-y-1 text-xs text-[#9BA8BA]">
        <button
          type="button"
          onClick={onOpenAboutTailorMate}
          className="min-h-[36px] px-1.5 hover:text-[#F8F7F3] transition-colors whitespace-nowrap"
        >
          {t(language, 'aboutTailorMate')}
        </button>
        <span aria-hidden="true" className="text-white/25">
          ·
        </span>
        <button
          type="button"
          onClick={onOpenHowToUse}
          className="min-h-[36px] px-1.5 hover:text-[#F8F7F3] transition-colors whitespace-nowrap"
        >
          {t(language, 'howToUse')}
        </button>
        <span aria-hidden="true" className="text-white/25">
          ·
        </span>
        <button
          type="button"
          onClick={onOpenAboutDeveloper}
          className="min-h-[36px] px-1.5 hover:text-[#F8F7F3] transition-colors whitespace-nowrap"
        >
          {t(language, 'aboutDeveloper')}
        </button>
      </div>
    </div>
  );
};
