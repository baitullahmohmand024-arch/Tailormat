import React from 'react';
import welcomeMannequinImg from '../assets/images/welcome_mannequin_studio_1796377515296.jpg';
import { BrandLogo } from '../components/welcome/BrandLogo';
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
  onOpenEmailLogin: () => void;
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
  onOpenEmailLogin,
  onOpenAboutDeveloper,
  onOpenHowToUse,
  onOpenAboutTailorMate,
}) => {
  const rtl = isRtl(language);

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="relative min-h-screen w-full bg-[#0B1424] text-[#F8F7F3] flex flex-col overflow-x-hidden pt-safe pb-safe"
    >
      {/* 1. Deep Luxury Navy Background + Delicate Flowing Gold Line Artwork */}
      <TailoringBackground />

      {/* 2. Right-Side Studio Mannequin Photograph (Blended Seamlessly into #0B1424) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 end-0 w-[64%] sm:w-[60%] lg:w-[54%] h-[420px] sm:h-[520px] lg:h-[600px] overflow-hidden"
      >
        <img
          src={welcomeMannequinImg}
          alt=""
          decoding="async"
          className={`w-full h-full object-cover object-top scale-[1.03] ${
            rtl ? '-scale-x-100' : ''
          }`}
        />
        {/* Smooth horizontal edge fade into deep navy so typography stays 100% crisp */}
        <div
          className="absolute inset-0"
          style={{
            background: rtl
              ? 'linear-gradient(to left, #0B1424 0%, rgba(11,20,36,0.92) 22%, rgba(11,20,36,0.48) 46%, rgba(11,20,36,0.08) 76%, rgba(11,20,36,0.35) 100%)'
              : 'linear-gradient(to right, #0B1424 0%, rgba(11,20,36,0.92) 22%, rgba(11,20,36,0.48) 46%, rgba(11,20,36,0.08) 76%, rgba(11,20,36,0.35) 100%)',
          }}
        />
        {/* Top subtle edge blend for language selector readability */}
        <div
          className="absolute inset-x-0 top-0 h-28"
          style={{
            background:
              'linear-gradient(to bottom, rgba(11,20,36,0.72) 0%, rgba(11,20,36,0) 100%)',
          }}
        />
        {/* Bottom smooth dissolve directly behind the 4-feature panel */}
        <div
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background:
              'linear-gradient(to top, #0B1424 0%, rgba(11,20,36,0.88) 38%, rgba(11,20,36,0) 100%)',
          }}
        />
      </div>

      {/* 3. Foreground Content Container */}
      <div className="relative z-10 flex-1 w-full max-w-[780px] lg:max-w-[920px] mx-auto px-4 sm:px-8 pt-4 sm:pt-7 pb-5 sm:pb-7 flex flex-col justify-between">
        {/* Top Right Language Selector */}
        <header className="w-full flex items-center justify-end">
          <LanguageSelector language={language} onChangeLanguage={onChangeLanguage} />
        </header>

        {/* Main Composed Vertical Flow Matching Reference Image */}
        <main className="tm-screen-enter flex-1 flex flex-col justify-center py-2 sm:py-4">
          {/* Upper Editorial Hero Section (Left column over clean navy, Mannequin open on right) */}
          <section className="w-full max-w-[66%] sm:max-w-[58%] lg:max-w-[54%] pt-1 pb-6 sm:pt-2 sm:pb-10">
            {/* Sewing Machine Symbol + TailorMate Wordmark + PLAN • MEASURE • MANAGE */}
            <div className="inline-flex flex-col items-center text-center mb-5 sm:mb-8">
              <div className="w-[104px] sm:w-[138px] lg:w-[152px] mb-1">
                <BrandLogo size={152} />
              </div>

              <div className="font-display text-[32px] sm:text-[44px] lg:text-[48px] font-semibold tracking-tight leading-none">
                <span className="text-[#F8F7F3]">Tailor</span>
                <span className="text-[#E0B55E]">Mate</span>
              </div>

              <p className="mt-2 text-[9px] sm:text-[11px] font-medium uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#F8F7F3]/90 whitespace-nowrap">
                {t(language, 'welcomeTaglinePlan')}
              </p>
            </div>

            {/* Large Editorial Serif Headline */}
            <h1 className="font-display text-[26px] sm:text-[40px] lg:text-[46px] font-semibold leading-[1.12] tracking-[-0.01em] text-start drop-shadow-[0_2px_12px_rgba(7,14,26,0.75)]">
              <span className="block text-[#F8F7F3]">{t(language, 'welcomeHeadlineLine1')}</span>
              <span className="block text-[#F8F7F3]">{t(language, 'welcomeHeadlineLine2')}</span>
              <span className="block text-[#E0B55E]">{t(language, 'welcomeHeadlineLine3')}</span>
            </h1>

            {/* Thin Horizontal Gold Divider */}
            <div
              aria-hidden="true"
              className={`mt-3.5 mb-3 h-px w-48 sm:w-64 ${
                rtl
                  ? 'bg-gradient-to-l from-[#D6A64B]/80 via-[#D6A64B]/35 to-transparent'
                  : 'bg-gradient-to-r from-[#D6A64B]/80 via-[#D6A64B]/35 to-transparent'
              }`}
            />

            {/* Supporting Editorial Description */}
            <p className="text-[13px] sm:text-[17px] text-[#F8F7F3]/88 leading-[1.48] max-w-[290px] sm:max-w-[360px] text-start">
              {t(language, 'welcomeSupportLine1')}
              <br />
              {t(language, 'welcomeSupportLine2')}
            </p>

            {/* Small Delicate Gold Accent Bar */}
            <div
              aria-hidden="true"
              className="mt-3 sm:mt-4 h-[1.5px] w-11 sm:w-14 bg-[#D6A64B]/80"
            />
          </section>

          {/* Four-Feature Information Panel */}
          <div className="w-full mb-5 sm:mb-7">
            <FeatureHighlightPanel language={language} />
          </div>

          {/* Three Main Pill-Shaped Entry Buttons */}
          <div className="w-full">
            <WelcomeActions
              language={language}
              googleLoading={googleLoading}
              googleError={googleError}
              onStart={onContinue}
              onLoginWithGoogle={onContinueWithGoogle}
              onEmailLogin={onOpenEmailLogin}
              onOpenAboutDeveloper={onOpenAboutDeveloper}
              onOpenHowToUse={onOpenHowToUse}
              onOpenAboutTailorMate={onOpenAboutTailorMate}
            />
          </div>
        </main>

        {/* Bottom Brand Tagline with Flanking Thin Gold Lines */}
        <footer className="pt-4 sm:pt-6 pb-1 flex items-center justify-center gap-3 sm:gap-5">
          <span
            aria-hidden="true"
            className="flex-1 max-w-[110px] sm:max-w-[160px] h-px bg-[#D6A64B]/55"
          />
          <p className="text-[11.5px] sm:text-[13.5px] font-medium tracking-wide text-[#D6A64B] text-center whitespace-nowrap">
            {t(language, 'welcomeBottomTagline')}
          </p>
          <span
            aria-hidden="true"
            className="flex-1 max-w-[110px] sm:max-w-[160px] h-px bg-[#D6A64B]/55"
          />
        </footer>
      </div>
    </div>
  );
};
