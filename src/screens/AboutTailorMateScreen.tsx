import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  DatabaseBackup,
  FileText,
  Globe,
  History,
  MessageSquare,
  Ruler,
  ShieldCheck,
  UserRound,
  Users,
} from 'lucide-react';
import { BrandWordmark } from '../components/BrandWordmark';
import { BrandLogo } from '../components/welcome/BrandLogo';
import { LanguageSelector } from '../components/welcome/LanguageSelector';
import { isRtl, t } from '../i18n/translations';
import { Language } from '../types/models';

interface AboutTailorMateScreenProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onBack: () => void;
  onOpenAboutDeveloper: () => void;
  fromWelcome?: boolean;
}

export const AboutTailorMateScreen: React.FC<AboutTailorMateScreenProps> = ({
  language,
  onChangeLanguage,
  onBack,
  onOpenAboutDeveloper,
  fromWelcome = false,
}) => {
  const rtl = isRtl(language);
  const BackIcon = rtl ? ArrowRight : ArrowLeft;

  const implementedFeatures = [
    { label: t(language, 'welcomeFeatureCustomers'), icon: Users },
    { label: t(language, 'welcomeFeatureMeasurements'), icon: Ruler },
    { label: t(language, 'aboutFeatureHistory'), icon: History },
    { label: t(language, 'welcomeFeaturePdf'), icon: FileText },
    { label: t(language, 'welcomeFeatureSms'), icon: MessageSquare },
    { label: t(language, 'aboutFeatureLang'), icon: Globe },
    { label: t(language, 'aboutFeatureBackup'), icon: DatabaseBackup },
  ];

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#061329] text-[#F8F7F3] flex flex-col pt-safe pb-safe"
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#061329]/90 backdrop-blur-md border-b border-[#D6A64B]/20">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] min-w-[44px] -ms-2 flex items-center justify-center rounded-xl text-[#F8F7F3] hover:bg-white/10 transition-colors"
              aria-label={t(language, 'back')}
            >
              <BackIcon className="h-5 w-5" />
            </button>
            <h1 className="font-display text-base sm:text-lg font-bold text-[#F4C65E] truncate">
              {t(language, 'aboutTailorMate')}
            </h1>
          </div>
          <LanguageSelector language={language} onChangeLanguage={onChangeLanguage} compact />
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-7 space-y-6">
        {/* Brand Identity Hero Card */}
        <section className="rounded-3xl bg-[#0B1424]/95 border border-[#D6A64B]/45 p-6 sm:p-8 text-center shadow-[0_0_32px_rgba(214,166,75,0.12)]">
          <BrandLogo className="mb-1" size={140} />
          <BrandWordmark language={language} size="md" showTagline showScissors />
          <p className="mt-3 text-xs text-[#C7CBD4] tabular-nums">
            {t(language, 'versionLabel')}: 1.0.0 · {t(language, 'offlineBadge')}
          </p>
        </section>

        {/* Description */}
        <section className="rounded-3xl bg-[#101C30]/75 border border-white/10 p-6 sm:p-7 space-y-4 text-sm sm:text-[15px] text-[#F8F7F3]/95 leading-relaxed">
          <p>{t(language, 'aboutAppDescription1')}</p>
          <p>{t(language, 'aboutAppDescription2')}</p>
          <p>{t(language, 'aboutAppDescription3')}</p>
        </section>

        {/* Implemented Capabilities */}
        <section className="rounded-3xl bg-[#0B1424]/90 border border-[#D6A64B]/35 p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[#F4C65E]">
            {t(language, 'aboutFeaturesHeading')}
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {implementedFeatures.map((feat) => {
              const Icon = feat.icon;
              return (
                <li
                  key={feat.label}
                  className="flex items-center gap-3 rounded-2xl bg-[#101C30]/70 border border-white/10 px-4 py-3"
                >
                  <Icon className="h-4 w-4 text-[#F4C65E] shrink-0" />
                  <span className="text-[#F8F7F3] font-medium">{feat.label}</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 ms-auto shrink-0" />
                </li>
              );
            })}
          </ul>
        </section>

        {/* Privacy & Offline Storage */}
        <section className="rounded-3xl bg-[#101C30]/75 border border-white/10 p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F4C65E]">
            <ShieldCheck className="h-5 w-5 shrink-0" />
            <h3>{t(language, 'aboutPrivacyHeading')}</h3>
          </div>
          <p className="text-xs sm:text-sm text-[#C7CBD4] leading-relaxed">
            {t(language, 'aboutPrivacyText')}
          </p>
        </section>

        {/* Developer Info & Copyright */}
        <section className="rounded-3xl bg-[#0B1424]/90 border border-[#D6A64B]/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-[#C7CBD4]">
              {t(language, 'welcomeFooterPrefix')}{' '}
              <span className="font-bold text-[#F4C65E]">{t(language, 'developerFullName')}</span>
            </div>
            <div className="text-xs text-[#C7CBD4]">{t(language, 'developerLocationValue')}</div>
            <div className="text-[11px] text-[#8C96A5] pt-1">{t(language, 'aboutCopyright')}</div>
          </div>

          <button
            type="button"
            onClick={onOpenAboutDeveloper}
            className="min-h-[44px] px-4 rounded-full bg-[#101C30] border border-[#D6A64B]/60 hover:border-[#F4C65E] text-xs font-semibold text-[#F8F7F3] inline-flex items-center justify-center gap-2 shrink-0 transition-colors"
          >
            <UserRound className="h-4 w-4 text-[#F4C65E]" />
            <span>{t(language, 'aboutDeveloper')}</span>
          </button>
        </section>

        {/* Bottom Back Navigation */}
        <div className="pt-1 pb-2 flex justify-center">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[48px] px-7 rounded-full bg-[#0B1424]/90 border border-[#D6A64B]/70 hover:border-[#F4C65E] text-sm font-semibold text-[#F8F7F3] inline-flex items-center justify-center gap-2 shadow-[0_0_18px_rgba(214,166,75,0.16)] active:scale-[0.98] transition-all"
          >
            <BackIcon className="h-4 w-4 text-[#F4C65E]" />
            <span>{fromWelcome ? t(language, 'backToWelcome') : t(language, 'back')}</span>
          </button>
        </div>
      </main>
    </div>
  );
};
