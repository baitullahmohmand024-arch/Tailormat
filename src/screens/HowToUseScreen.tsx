import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  DatabaseBackup,
  FileText,
  History,
  MessageSquare,
  Ruler,
  Store,
  UserPlus,
} from 'lucide-react';
import { LanguageSelector } from '../components/welcome/LanguageSelector';
import { isRtl, t } from '../i18n/translations';
import { Language } from '../types/models';

interface HowToUseScreenProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onBack: () => void;
  showGetStarted?: boolean;
  onGetStarted?: () => void;
}

interface GuideStep {
  number: number;
  titleEn: string;
  titleUr: string;
  summaryEn: string;
  summaryUr: string;
  bulletsEn: string[];
  bulletsUr: string[];
  icon: React.ComponentType<{ className?: string }>;
}

const STEPS: GuideStep[] = [
  {
    number: 1,
    titleEn: 'Set Up Your Shop',
    titleUr: 'اپنی دکان کا سیٹ اپ کریں',
    summaryEn:
      'Enter your tailoring shop name, owner name, phone number, and shop address on the setup screen. Choose your preferred language (English or اردو) and measurement unit (Inches or Centimeters).',
    summaryUr:
      'سیٹ اپ اسکرین پر اپنی دکان کا نام، مالک کا نام، فون نمبر اور پتہ درج کریں۔ اپنی پسندیدہ زبان (انگریزی یا اردو) اور پیمائش کی اکائی (انچ یا سینٹی میٹر) منتخب کریں۔',
    bulletsEn: [
      'You can also upload an optional shop logo and custom PDF footer note.',
      'All shop details can be updated anytime from Settings → Shop Information.',
    ],
    bulletsUr: [
      'آپ دکان کا لوگو اور پی ڈی ایف کے لیے خصوصی نوٹ بھی شامل کر سکتے ہیں۔',
      'تمام تفصیلات بعد میں ترتیبات → دکان کی معلومات سے تبدیل کی جا سکتی ہیں۔',
    ],
    icon: Store,
  },
  {
    number: 2,
    titleEn: 'Add Customers',
    titleUr: 'گاہک شامل کریں',
    summaryEn:
      'Tap Add Customer from the dashboard to store each customer’s full name, mobile phone number, gender, optional notes, and profile photo offline.',
    summaryUr:
      'ڈیش بورڈ سے نیا گاہک دبائیں اور ہر گاہک کا پورا نام، موبائل فون نمبر، جنس، نوٹ اور تصویر فون میں محفوظ کریں۔',
    bulletsEn: [
      'Search customers instantly by name or phone number from Customer List.',
      'TailorMate warns you automatically if a duplicate name or phone number already exists.',
    ],
    bulletsUr: [
      'گاہکوں کی فہرست میں نام یا فون نمبر لکھ کر فوری تلاش کریں۔',
      'اگر ایک جیسا نام یا نمبر پہلے سے موجود ہو تو ایپ خود خبردار کرتی ہے۔',
    ],
    icon: UserPlus,
  },
  {
    number: 3,
    titleEn: 'Save Measurements',
    titleUr: 'پیمائش محفوظ کریں',
    summaryEn:
      'Open a customer profile or tap Measurements, choose Men’s or Women’s garment templates (such as Shalwar Kameez, Shirt, Trousers, or Waistcoat), enter measurements, and save.',
    summaryUr:
      'گاہک کی پروفائل کھولیں یا پیمائش دبائیں، مردانہ یا زنانہ لباس (شلوار قمیض، شرٹ، ٹراؤزر، واسکٹ وغیرہ) منتخب کریں، پیمائش درج کریں اور محفوظ کریں۔',
    bulletsEn: [
      'Add custom measurement fields or toggle Inches / Centimeters anytime.',
      'Visual garment guides help verify chest, waist, shoulder, sleeve, and shalwar dimensions.',
    ],
    bulletsUr: [
      'ضرورت کے مطابق نئے خانے شامل کریں یا انچ/سینٹی میٹر تبدیل کریں۔',
      'لباس کا خاکہ سینہ، کمر، تیرا، بازو اور شلوار کی پیمائش چیک کرنے میں مدد دیتا ہے۔',
    ],
    icon: Ruler,
  },
  {
    number: 4,
    titleEn: 'View Customer History',
    titleUr: 'گاہک کی تاریخ دیکھیں',
    summaryEn:
      'Find any previous measurement inside a customer’s profile. When you edit an existing measurement, TailorMate saves a new version so earlier records stay safely preserved.',
    summaryUr:
      'کسی بھی گاہک کی پروفائل میں جا کر اس کی پرانی پیمائشیں دیکھیں۔ پرانی پیمائش میں تبدیلی کرنے پر نیا ورژن محفوظ ہوتا ہے تاکہ پچھلا ریکارڈ محفوظ رہے۔',
    bulletsEn: [
      'Tap the History button on any measurement card to compare versions side by side.',
      'Every record keeps clear creation dates and revision numbers.',
    ],
    bulletsUr: [
      'کسی بھی پیمائش کارڈ پر سابقہ ریکارڈ دبا کر پرانے ورژن دیکھیں۔',
      'ہر ریکارڈ کے ساتھ تاریخ اور ورژن نمبر محفوظ رہتا ہے۔',
    ],
    icon: History,
  },
  {
    number: 5,
    titleEn: 'Generate PDF',
    titleUr: 'پیشہ ورانہ PDF بنائیں',
    summaryEn:
      'Open any saved measurement preview and tap Save PDF to create a formatted shop report with your shop branding, customer details, and measurements.',
    summaryUr:
      'کسی بھی پیمائش کے پیش نظارہ سے پی ڈی ایف محفوظ کریں دبائیں تاکہ دکان کے نام اور تفصیلات کے ساتھ خوبصورت رپورٹ تیار ہو جائے۔',
    bulletsEn: [
      'All saved reports remain accessible offline inside the PDF Gallery.',
      'Export PDFs to Android storage or share them directly with customers.',
    ],
    bulletsUr: [
      'تمام محفوظ پی ڈی ایف آف لائن پی ڈی ایف گیلری میں موجود رہتے ہیں۔',
      'آپ پی ڈی ایف کو موبائل اسٹوریج میں ایکسپورٹ یا گاہک کو شیئر کر سکتے ہیں۔',
    ],
    icon: FileText,
  },
  {
    number: 6,
    titleEn: 'SMS Center',
    titleUr: 'SMS سینٹر',
    summaryEn:
      'Open SMS Center to write or choose a message template, select one or multiple customers from your database, choose your SIM card, confirm, and dispatch individual SMS directly.',
    summaryUr:
      'ایس ایم ایس سینٹر کھولیں، پیغام لکھیں یا ٹیمپلیٹ منتخب کریں، گاہک چنیں، اپنی سم منتخب کریں، تصدیق کریں اور ہر گاہک کو الگ الگ SMS بھیجیں۔',
    bulletsEn: [
      'Requires Android Send SMS and Phone State permissions plus an active SIM and mobile network.',
      'You can also schedule SMS for a future date and time, track status in SMS History, and retry failed sends.',
    ],
    bulletsUr: [
      'اس کے لیے اینڈرائیڈ میں SMS اور سم کی اجازت، فعال سم اور موبائل نیٹ ورک درکار ہوتا ہے۔',
      'آپ مستقبل کے وقت کے لیے SMS شیڈول کر سکتے ہیں اور ہسٹری میں ناکام پیغام دوبارہ بھیج سکتے ہیں۔',
    ],
    icon: MessageSquare,
  },
  {
    number: 7,
    titleEn: 'Backup and Restore',
    titleUr: 'بیک اپ اور بحالی',
    summaryEn:
      'Because TailorMate stores everything locally on your phone without cloud servers, export a full backup from Settings → Backup Data regularly so you never lose customer records.',
    summaryUr:
      'کیونکہ ٹیلر میٹ تمام ڈیٹا آپ کے اپنے موبائل میں محفوظ رکھتا ہے، اس لیے ترتیبات → بیک اپ بنائیں سے باقاعدہ بیک اپ فائل محفوظ کریں۔',
    bulletsEn: [
      'Export a complete .json backup or raw .sqlite database file to device storage.',
      'Use Restore Data anytime on the same or a new phone to load your saved shop records.',
    ],
    bulletsUr: [
      'مکمل .json بیک اپ یا .sqlite فائل اپنے موبائل میں محفوظ کریں۔',
      'نئے یا اسی فون پر ڈیٹا بحال کریں کے ذریعے تمام ریکارڈ واپس لایا جا سکتا ہے۔',
    ],
    icon: DatabaseBackup,
  },
];

export const HowToUseScreen: React.FC<HowToUseScreenProps> = ({
  language,
  onChangeLanguage,
  onBack,
  showGetStarted = false,
  onGetStarted,
}) => {
  const rtl = isRtl(language);
  const BackIcon = rtl ? ArrowRight : ArrowLeft;
  const PrevChevron = rtl ? ChevronRight : ChevronLeft;
  const NextChevron = rtl ? ChevronLeft : ChevronRight;

  const [stepIndex, setStepIndex] = useState(0);
  const current = STEPS[stepIndex];
  const StepIcon = current.icon;
  const progressPct = Math.round(((stepIndex + 1) / STEPS.length) * 100);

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
              {t(language, 'howToUse')}
            </h1>
          </div>
          <LanguageSelector language={language} onChangeLanguage={onChangeLanguage} compact />
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          {/* Progress Header */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#C7CBD4] tabular-nums">
              <span>{t(language, 'howToUseSubtitle')}</span>
              <span className="font-bold text-[#F4C65E]">
                {t(language, 'stepLabel')} {current.number} {t(language, 'ofLabel')} {STEPS.length}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#101C30] overflow-hidden border border-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D6A64B] to-[#F4C65E] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Interactive Numbered Step Selector */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {STEPS.map((step, idx) => {
              const active = idx === stepIndex;
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => setStepIndex(idx)}
                  aria-label={`${t(language, 'stepLabel')} ${step.number}`}
                  className={`min-h-[44px] rounded-xl font-mono text-xs sm:text-sm font-bold tabular-nums transition-all ${
                    active
                      ? 'bg-gradient-to-b from-[#F4C65E] to-[#D6A64B] text-[#061329] shadow-[0_0_16px_rgba(244,198,94,0.35)]'
                      : idx < stepIndex
                        ? 'bg-[#101C30] border border-[#D6A64B]/55 text-[#F4C65E]'
                        : 'bg-[#0B1424] border border-white/15 text-[#C7CBD4] hover:border-[#D6A64B]/45'
                  }`}
                >
                  {step.number}
                </button>
              );
            })}
          </div>

          {/* Active Step Card */}
          <section className="rounded-3xl bg-[#0B1424]/95 border border-[#D6A64B]/45 p-6 sm:p-8 shadow-[0_0_32px_rgba(214,166,75,0.12)] space-y-5">
            {/* Step Visual Emblem */}
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#F4C65E]/20 to-[#D6A64B]/5 border border-[#D6A64B]/60 flex items-center justify-center shrink-0">
                <StepIcon className="h-8 w-8 text-[#F4C65E]" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold uppercase tracking-wider text-[#D6A64B] tabular-nums">
                  {t(language, 'stepLabel')} {current.number}
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F8F7F3] leading-snug">
                  {language === 'ur' ? current.titleUr : current.titleEn}
                </h2>
              </div>
            </div>

            <p className="text-sm sm:text-base text-[#F8F7F3]/92 leading-relaxed">
              {language === 'ur' ? current.summaryUr : current.summaryEn}
            </p>

            <ul className="space-y-2.5 pt-2 border-t border-white/10 text-xs sm:text-sm text-[#C7CBD4]">
              {(language === 'ur' ? current.bulletsUr : current.bulletsEn).map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#F4C65E] shrink-0" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Previous / Next Navigation Controls */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="min-h-[48px] rounded-full border border-[#D6A64B]/60 bg-[#0B1424] text-[#F8F7F3] text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-35 hover:border-[#F4C65E] transition-colors"
            >
              <PrevChevron className="h-4 w-4 text-[#F4C65E]" />
              <span>{t(language, 'previousStep')}</span>
            </button>

            {stepIndex < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.min(STEPS.length - 1, i + 1))}
                className="min-h-[48px] rounded-full bg-gradient-to-r from-[#F4C65E] to-[#D6A64B] text-[#061329] text-sm font-bold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(244,198,94,0.28)] active:scale-[0.98] transition-all"
              >
                <span>{t(language, 'nextStep')}</span>
                <NextChevron className="h-4 w-4" />
              </button>
            ) : showGetStarted && onGetStarted ? (
              <button
                type="button"
                onClick={onGetStarted}
                className="min-h-[48px] rounded-full bg-gradient-to-r from-[#F4C65E] to-[#D6A64B] text-[#061329] text-sm font-bold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(244,198,94,0.28)] active:scale-[0.98] transition-all"
              >
                <span>{t(language, 'getStarted')}</span>
                <NextChevron className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="min-h-[48px] rounded-full bg-gradient-to-r from-[#F4C65E] to-[#D6A64B] text-[#061329] text-sm font-bold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(244,198,94,0.28)]"
              >
                <span>{t(language, 'back')}</span>
              </button>
            )}
          </div>

          {showGetStarted && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={onBack}
                className="min-h-[44px] px-6 rounded-full border border-[#D6A64B]/45 bg-[#0B1424]/75 hover:border-[#F4C65E] text-xs sm:text-sm font-semibold text-[#F8F7F3] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <BackIcon className="h-4 w-4 text-[#F4C65E]" />
                <span>{t(language, 'backToWelcome')}</span>
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
