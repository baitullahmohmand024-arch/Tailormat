import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BrandLogo } from '../components/welcome/BrandLogo';
import { BrandWordmark } from '../components/BrandWordmark';
import { FeatureHighlightPanel } from '../components/welcome/FeatureHighlightPanel';
import { LanguageSelector } from '../components/welcome/LanguageSelector';
import { TailoringBackground } from '../components/welcome/TailoringBackground';
import { WelcomeActions } from '../components/welcome/WelcomeActions';
import { isRtl, t } from '../i18n/translations';
import { Language } from '../types/models';

interface WelcomeScreenProps {
  language: Language;
  googleLoading?: boolean;
  googleError?: string | null;
  onChangeLanguage: (lang: Language) => void;
  onContinue: () => void;
  onContinueWithGoogle: () => void;
  onSignIn: () => void;
  onOpenAboutDeveloper: () => void;
  onOpenHowToUse: () => void;
  onOpenAboutTailorMate: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  language,
  googleLoading = false,
  googleError = null,
  onChangeLanguage,
  onContinue,
  onContinueWithGoogle,
  onSignIn,
  onOpenAboutDeveloper,
  onOpenHowToUse,
  onOpenAboutTailorMate,
}) => {
  const rtl = isRtl(language);
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="relative min-h-screen w-full bg-[#061329] text-[#F8F7F3] flex flex-col justify-between overflow-x-hidden pt-safe pb-safe"
    >
      {/* 1. Luxury Tailoring Studio Background & 3. Left-side Mannequin */}
      <TailoringBackground />

      {/* Main Foreground Container */}
      <div className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col justify-between">
        {/* 2. Top-Right Working Language Selector */}
        <header className="w-full flex items-center justify-end">
          <LanguageSelector language={language} onChangeLanguage={onChangeLanguage} />
        </header>

        {/* Center Brand Identity + Feature Panel + Actions */}
        <main className="my-auto py-3 sm:py-5 flex flex-col items-center text-center">
          {/* 4. Golden Sewing-Machine Logo */}
          <BrandLogo className="mb-0.5" />

          {/* Subtle Golden Tailored Yoke Arch Above TailorMate */}
          <svg
            viewBox="0 0 240 20"
            className="w-48 sm:w-56 h-3.5 -mb-0.5 opacity-85"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M14 17 C62 12, 92 2, 128 3 C164 4, 198 11, 226 16"
              stroke="#F4C65E"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </svg>

          {/* 5. TailorMate Brand Name (Tailor white + Mate gold) & 6. Tagline */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1>
              <BrandWordmark language={language} size="xl" showTagline />
            </h1>
          </motion.div>

          {/* Subtle Golden Diamond-Center Divider */}
          <div className="my-2.5 flex items-center justify-center w-48 sm:w-56" aria-hidden="true">
            <span className="flex-1 h-px bg-gradient-to-r from-transparent to-[#D6A64B]/85" />
            <span className="mx-2 h-2 w-2 rotate-45 bg-[#F4C65E] shadow-[0_0_8px_rgba(244,198,94,0.7)]" />
            <span className="flex-1 h-px bg-gradient-to-l from-transparent to-[#D6A64B]/85" />
          </div>

          {/* 7. Your Complete Tailoring Business Assistant */}
          <p className="font-display italic text-lg sm:text-xl text-[#F8F7F3] leading-snug max-w-xs sm:max-w-sm drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
            {t(language, 'welcomeBrandDescLine1')}
            <br />
            {t(language, 'welcomeBrandDescLine2')}
          </p>

          {/* Subtle Golden Arc Underline */}
          <svg
            viewBox="0 0 220 18"
            className="w-40 sm:w-48 h-4 mt-1 mb-4 opacity-90"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M10 14 C72 2, 148 2, 210 12 C152 6, 76 7, 10 14 Z"
              fill="#F4C65E"
            />
          </svg>

          {/* 8. Four-Feature Glass Highlight Panel */}
          <div className="w-full mb-4">
            <FeatureHighlightPanel language={language} />
          </div>

          {/* 9. SMARTER TOOLS. BETTER BUSINESS. */}
          <div className="w-full flex items-center justify-center gap-2.5 sm:gap-3 px-2">
            <span className="flex-1 max-w-[36px] sm:max-w-[56px] h-px bg-gradient-to-r from-transparent to-[#F4C65E]/85" />
            <p className="text-[10.5px] sm:text-xs font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#F8F7F3] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
              {t(language, 'welcomeStatement')}
            </p>
            <span className="flex-1 max-w-[36px] sm:max-w-[56px] h-px bg-gradient-to-l from-transparent to-[#F4C65E]/85" />
          </div>

          {/* 10. Golden Scissors Decoration */}
          <div className="my-2.5 flex items-center justify-center gap-3 w-full max-w-xs" aria-hidden="true">
            <svg viewBox="0 0 90 12" className="w-20 h-3 opacity-85" fill="none">
              <path d="M2 8 C26 11, 52 2, 88 7" stroke="#D6A64B" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            <svg
              viewBox="0 0 48 30"
              className="w-9 h-6 shrink-0 drop-shadow-[0_0_8px_rgba(244,198,94,0.4)]"
              fill="none"
            >
              <defs>
                <linearGradient id="scissorsGold" x1="4" y1="4" x2="44" y2="26" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFF0B8" />
                  <stop offset="50%" stopColor="#F4C65E" />
                  <stop offset="100%" stopColor="#B6822A" />
                </linearGradient>
              </defs>
              <circle cx="11" cy="8.5" r="4.8" stroke="url(#scissorsGold)" strokeWidth="2.1" />
              <circle cx="11" cy="21.5" r="4.8" stroke="url(#scissorsGold)" strokeWidth="2.1" />
              <path d="M15.5 10.2 L42 21.5 M15.5 19.8 L42 8.5" stroke="url(#scissorsGold)" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="25.5" cy="15" r="1.4" fill="#061329" stroke="#F4C65E" strokeWidth="0.9" />
            </svg>
            <svg viewBox="0 0 90 12" className="w-20 h-3 opacity-85" fill="none">
              <path d="M2 7 C38 2, 64 11, 88 8" stroke="#D6A64B" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </div>

          {/* 11. Primary Get Started, Continue with Google, Sign In & Secondary Options */}
          <div className="w-full mt-1.5">
            <WelcomeActions
              language={language}
              googleLoading={googleLoading}
              googleError={googleError}
              onGetStarted={onContinue}
              onContinueWithGoogle={onContinueWithGoogle}
              onSignIn={onSignIn}
              onOpenAboutDeveloper={onOpenAboutDeveloper}
              onOpenHowToUse={onOpenHowToUse}
              onOpenAboutTailorMate={onOpenAboutTailorMate}
            />
          </div>
        </main>

        {/* 15. Small Developer Attribution Footer */}
        <footer className="pt-2.5 pb-1 text-center space-y-0.5">
          <p className="font-display italic text-[11px] sm:text-xs text-[#F8F7F3]/85">
            {t(language, 'welcomeFooterPrefix')}
          </p>
          <div className="flex items-center justify-center gap-2.5 max-w-xs mx-auto">
            <span className="flex-1 h-px bg-gradient-to-r from-transparent to-[#D6A64B]/75" />
            <button
              type="button"
              onClick={onOpenAboutDeveloper}
              className="text-xs sm:text-[13px] font-bold tracking-wide text-[#F4C65E] hover:text-[#FFF0B8] transition-colors whitespace-nowrap"
            >
              {t(language, 'developerFullName')}
            </button>
            <span className="flex-1 h-px bg-gradient-to-l from-transparent to-[#D6A64B]/75" />
          </div>
        </footer>
      </div>
    </div>
  );
};
