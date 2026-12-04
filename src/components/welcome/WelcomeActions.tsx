import React from 'react';
import { AlertCircle, Loader2, Mail } from 'lucide-react';
import { t } from '../../i18n/translations';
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

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'h-6 w-6' }) => (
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

const PlayTriangleIcon: React.FC<{ className?: string }> = ({ className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M6.5 4.8 C6.5 3.6 7.8 2.9 8.8 3.5 L19.6 10.7 C20.5 11.3 20.5 12.7 19.6 13.3 L8.8 20.5 C7.8 21.1 6.5 20.4 6.5 19.2 V4.8 Z" />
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
  return (
    <div className="w-full max-w-[490px] mx-auto space-y-3">
      {googleError && (
        <div
          role="alert"
          className="rounded-2xl bg-red-950/85 border border-red-400/40 px-4 py-3 flex items-start gap-2.5 text-xs text-red-100 text-start"
        >
          <AlertCircle className="h-4 w-4 text-red-300 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{googleError}</span>
        </div>
      )}

      {/* 1. START WITHOUT ACCOUNT — Gold Pill CTA */}
      <button
        type="button"
        onClick={onStart}
        disabled={googleLoading}
        className="w-full min-h-[60px] sm:min-h-[64px] px-6 py-2.5 rounded-full bg-gradient-to-b from-[#F4D68C] via-[#DFB054] to-[#C28D30] hover:from-[#F8E0A2] hover:via-[#E5BA64] hover:to-[#CC9839] border border-[#FDECC0]/70 text-[#0B1424] shadow-[0_10px_28px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,250,232,0.65)] active:scale-[0.985] transition flex items-center justify-center disabled:opacity-60"
      >
        <div className="w-full max-w-[270px] flex items-center gap-4 text-start">
          <span className="w-7 flex items-center justify-center shrink-0 text-[#0B1424]">
            <PlayTriangleIcon className="h-5 w-5 sm:h-6 sm:w-6 rtl:rotate-180" />
          </span>
          <div className="min-w-0">
            <div className="font-bold text-[15.5px] sm:text-[17px] leading-tight tracking-tight text-[#0B1424]">
              {t(language, 'startApp')}
            </div>
            <div className="text-[12px] sm:text-[12.5px] font-medium leading-tight mt-0.5 text-[#0B1424]/80 truncate">
              {t(language, 'welcomeStartSub')}
            </div>
          </div>
        </div>
      </button>

      {/* 2. CONTINUE WITH GOOGLE — Clean White Pill CTA */}
      <button
        type="button"
        onClick={onLoginWithGoogle}
        disabled={googleLoading}
        className="w-full min-h-[58px] sm:min-h-[62px] px-6 py-2.5 rounded-full bg-gradient-to-b from-[#FFFFFF] to-[#EBEEF2] hover:from-[#FFFFFF] hover:to-[#F6F7F9] border border-white/85 text-[#0B1424] shadow-[0_8px_24px_rgba(0,0,0,0.38)] active:scale-[0.985] transition flex items-center justify-center disabled:opacity-70"
      >
        <div className="w-full max-w-[270px] flex items-center gap-4 text-start">
          <span className="w-7 flex items-center justify-center shrink-0">
            {googleLoading ? (
              <Loader2 className="h-5 w-5 text-[#0B1424] animate-spin" />
            ) : (
              <GoogleMark className="h-6 w-6" />
            )}
          </span>
          <div className="min-w-0">
            <div className="font-bold text-[15.5px] sm:text-[17px] leading-tight tracking-tight text-[#0B1424]">
              {googleLoading ? t(language, 'signingInWithGoogle') : t(language, 'loginWithGoogle')}
            </div>
            <div className="text-[12px] sm:text-[12.5px] font-medium leading-tight mt-0.5 text-[#3B4657] truncate">
              {t(language, 'welcomeGoogleSub')}
            </div>
          </div>
        </div>
      </button>

      {/* 3. SIGN IN WITH EMAIL — Dark Navy Gold-Outlined Pill CTA */}
      <button
        type="button"
        onClick={onEmailLogin}
        disabled={googleLoading}
        className="w-full min-h-[58px] sm:min-h-[62px] px-6 py-2.5 rounded-full bg-[#091323]/92 hover:bg-[#101C30] border-[1.5px] border-[#D6A64B] hover:border-[#E0B55E] text-[#F8F7F3] shadow-[0_8px_22px_rgba(0,0,0,0.36)] active:scale-[0.985] transition flex items-center justify-center disabled:opacity-60"
      >
        <div className="w-full max-w-[270px] flex items-center gap-4 text-start">
          <span className="w-7 flex items-center justify-center shrink-0">
            <Mail className="h-5.5 w-5.5 text-[#E0B55E] stroke-[1.9]" />
          </span>
          <div className="min-w-0">
            <div className="font-semibold text-[15.5px] sm:text-[17px] leading-tight tracking-tight text-[#F8F7F3]">
              {t(language, 'emailLogin')}
            </div>
            <div className="text-[12px] sm:text-[12.5px] leading-tight mt-0.5 text-[#9BA8BA] truncate">
              {t(language, 'welcomeEmailLoginSub')}
            </div>
          </div>
        </div>
      </button>

      {/* Subtle Secondary Navigation Links preserving existing info screens */}
      <div className="pt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11px] text-[#9BA8BA]/85">
        <button
          type="button"
          onClick={onOpenAboutTailorMate}
          className="min-h-[30px] px-1.5 hover:text-[#E0B55E] transition-colors whitespace-nowrap"
        >
          {t(language, 'aboutTailorMate')}
        </button>
        <span aria-hidden="true" className="text-white/25">
          ·
        </span>
        <button
          type="button"
          onClick={onOpenHowToUse}
          className="min-h-[30px] px-1.5 hover:text-[#E0B55E] transition-colors whitespace-nowrap"
        >
          {t(language, 'howToUse')}
        </button>
        <span aria-hidden="true" className="text-white/25">
          ·
        </span>
        <button
          type="button"
          onClick={onOpenAboutDeveloper}
          className="min-h-[30px] px-1.5 hover:text-[#E0B55E] transition-colors whitespace-nowrap"
        >
          {t(language, 'aboutDeveloper')}
        </button>
      </div>
    </div>
  );
};
