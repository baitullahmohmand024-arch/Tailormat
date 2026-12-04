import React from 'react';
import { BrandMark } from '../components/BrandMark';
import { BrandWordmark } from '../components/BrandWordmark';
import { FeatureHighlightPanel } from '../components/welcome/FeatureHighlightPanel';
import { LanguageSelector } from '../components/welcome/LanguageSelector';
import { TailoringBackground } from '../components/welcome/TailoringBackground';
import { WelcomeActions } from '../components/welcome/WelcomeActions';
import { BUNDLED_IMAGES } from '../constants/assets';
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
      <TailoringBackground />

      <div className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-4 sm:py-6 flex flex-col justify-between gap-6">
        {/* Top Bar: Quiet Brand Lockup + Language Switcher */}
        <header className="w-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BrandMark size={34} />
            <span className="font-display text-base font-bold tracking-tight text-[#F8F7F3]">
              Tailor<span className="text-[#D6A64B]">Mate</span>
            </span>
          </div>
          <LanguageSelector language={language} onChangeLanguage={onChangeLanguage} />
        </header>

        {/* Editorial 2-Column Composition on Desktop / Balanced Single Column on Mobile */}
        <main className="my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Desktop Editorial Tailoring Photography Column */}
          <div className="hidden lg:block lg:col-span-6">
            <div className="relative aspect-[4/5] max-h-[600px] w-full rounded-2xl overflow-hidden border border-white/10 bg-[#101C30]">
              <img
                src={BUNDLED_IMAGES.heroSuit}
                alt={language === 'ur' ? 'ٹیلر میٹ اسٹوڈیو' : 'Bespoke tailoring atelier'}
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B1424] via-[#0B1424]/30 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-7 space-y-2">
                <div className="h-px w-10 bg-[#D6A64B]" aria-hidden="true" />
                <p className="font-display text-2xl font-semibold text-[#F8F7F3] leading-snug">
                  {t(language, 'welcomeBrandDescLine1')} {t(language, 'welcomeBrandDescLine2')}
                </p>
                <p className="text-xs text-[#9BA8BA] leading-relaxed max-w-md">
                  {t(language, 'welcomeDesc')}
                </p>
              </div>
            </div>
          </div>

          {/* Focused Entry Column */}
          <div className="tm-screen-enter lg:col-span-6 w-full max-w-md mx-auto lg:mx-0 lg:max-w-lg space-y-5">
            {/* Compact Bespoke Visual Strip for Mobile */}
            <div className="lg:hidden relative h-32 sm:h-40 w-full rounded-2xl overflow-hidden border border-white/10 bg-[#101C30]">
              <img
                src={BUNDLED_IMAGES.heroSuit}
                alt=""
                aria-hidden="true"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B1424] via-[#0B1424]/45 to-[#0B1424]/15"
              />
              <div className="absolute inset-x-0 bottom-0 p-3.5 flex items-end justify-between">
                <div>
                  <div className="text-[11px] font-medium text-[#D6A64B]">
                    {t(language, 'tagline')}
                  </div>
                  <div className="text-xs text-[#F8F7F3]/90">
                    {t(language, 'offlineBadge')}
                  </div>
                </div>
              </div>
            </div>

            {/* Headline & Description */}
            <div className="text-center lg:text-start space-y-2.5">
              <div className="hidden lg:inline-block">
                <BrandWordmark language={language} size="md" showTagline />
              </div>

              <h1 className="font-display text-[28px] sm:text-4xl lg:text-[40px] font-semibold tracking-tight text-[#F8F7F3] leading-[1.15]">
                {t(language, 'welcomeBrandDescLine1')}{' '}
                <span className="text-[#D6A64B]">{t(language, 'welcomeBrandDescLine2')}</span>
              </h1>

              <p className="text-sm text-[#9BA8BA] leading-relaxed max-w-md mx-auto lg:mx-0">
                {t(language, 'welcomeDesc')}
              </p>
            </div>

            {/* Minimal Capability Strip */}
            <FeatureHighlightPanel language={language} />

            {/* Three Differentiated Entry Actions */}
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

        {/* Quiet Attribution Footer */}
        <footer className="pt-2 border-t border-white/8 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9BA8BA]">
          <span>{t(language, 'offlineBadge')}</span>
          <div>
            <span>{t(language, 'welcomeFooterPrefix')} </span>
            <button
              type="button"
              onClick={onOpenAboutDeveloper}
              className="font-medium text-[#F8F7F3] hover:text-[#D6A64B] transition-colors"
            >
              {t(language, 'developerFullName')}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
