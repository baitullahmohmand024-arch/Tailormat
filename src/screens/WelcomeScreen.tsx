import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Globe } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { BUNDLED_IMAGES } from '../constants/assets';
import { isRtl, t } from '../i18n/translations';
import { Language } from '../types/models';

interface WelcomeScreenProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onContinue: () => void;
  onLoadSampleShop: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  language,
  onChangeLanguage,
  onContinue,
  onLoadSampleShop,
}) => {
  const rtl = isRtl(language);
  const ForwardIcon = rtl ? ArrowLeft : ArrowRight;

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#0B1424] text-[#F8F7F3] flex flex-col lg:flex-row"
    >
      {/* Hero Visual Panel */}
      <div className="relative lg:w-1/2 min-h-[280px] lg:min-h-screen flex flex-col justify-between p-6 sm:p-10 overflow-hidden">
        <img
          src={BUNDLED_IMAGES.setupFabric}
          alt="Luxury tailoring fabric and measuring tape"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1424] via-[#0B1424]/65 to-[#0B1424]/50" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandMark size={44} />
            <div>
              <div className="font-display text-xl font-bold text-[#D6A64B]">TailorMate</div>
              <div className="text-xs text-[#CBD2DC]">{t(language, 'tagline')}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChangeLanguage(language === 'en' ? 'ur' : 'en')}
            className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-[#F8F7F3] transition-colors"
          >
            <Globe className="h-4 w-4 text-[#D6A64B]" />
            <span>{language === 'en' ? 'اردو' : 'English'}</span>
          </button>
        </div>

        <div className="relative z-10 mt-10 lg:mt-0">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-white max-w-lg [text-wrap:balance]">
            {t(language, 'welcomeTitle')}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#CBD2DC] max-w-md leading-relaxed">
            {t(language, 'welcomeDesc')}
          </p>
        </div>
      </div>

      {/* Onboarding Features + CTA Card */}
      <div className="flex-1 bg-[#F8F7F3] dark:bg-[#101C30] text-[#0B1424] dark:text-[#F8F7F3] rounded-t-3xl lg:rounded-none p-6 sm:p-10 flex flex-col justify-center">
        <div className="max-w-md mx-auto w-full space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0B1424] dark:text-[#F8F7F3]">
              {t(language, 'welcomeSubtitle')}
            </h2>
            <p className="mt-1.5 text-sm text-[#4B5565] dark:text-[#CBD2DC]">
              {t(language, 'offlineBadge')}
            </p>
          </div>

          <ul className="space-y-3.5 text-sm">
            {[
              language === 'ur'
                ? 'مکمل آف لائن SQLite ڈیٹا بیس — انٹرنیٹ کے بغیر کام کرے'
                : '100% offline SQLite storage — works reliably without internet',
              language === 'ur'
                ? 'مردانہ اور زنانہ ملبوسات کے لیے علیحدہ پیمائش ٹیمپلیٹس'
                : 'Dedicated templates for Shalwar Kameez, Shirt, Trousers & Waistcoat',
              language === 'ur'
                ? 'محفوظ پیمائش کی تاریخ — پرانا ریکارڈ کبھی ضائع نہ ہو'
                : 'Safe versioned measurement history & instant customer search',
              language === 'ur'
                ? 'پیشہ ورانہ PDF رپورٹ بنائیں، محفوظ کریں اور شیئر کریں'
                : 'Print-ready Navy & Gold PDF reports saved in local PDF Gallery',
            ].map((feature, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-[#D6A64B] shrink-0 mt-0.5" />
                <span className="text-[#1F2937] dark:text-[#E5E7EB] leading-snug">{feature}</span>
              </li>
            ))}
          </ul>

          <div className="pt-2 space-y-3">
            <button
              type="button"
              onClick={onContinue}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] font-bold text-base shadow-md transition-colors"
            >
              <span>{t(language, 'getStarted')}</span>
              <ForwardIcon className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={onLoadSampleShop}
              className="w-full min-h-[44px] flex items-center justify-center rounded-2xl border border-[#0B1424]/15 dark:border-white/15 text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              {language === 'ur'
                ? 'نمونہ دکان (SK Tailors) کے ساتھ آزمائیں'
                : 'Explore with Sample Shop (SK Tailors)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
