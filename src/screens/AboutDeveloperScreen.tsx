import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  FolderKanban,
  MapPin,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
} from 'lucide-react';
import { LanguageSelector } from '../components/welcome/LanguageSelector';
import { isRtl, t } from '../i18n/translations';
import { Language } from '../types/models';

const DEV_PHOTO_STORAGE_KEY = 'tailormate_developer_photo_v1';

interface AboutDeveloperScreenProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onBack: () => void;
  fromWelcome?: boolean;
}

export const AboutDeveloperScreen: React.FC<AboutDeveloperScreenProps> = ({
  language,
  onChangeLanguage,
  onBack,
  fromWelcome = false,
}) => {
  const rtl = isRtl(language);
  const BackIcon = rtl ? ArrowRight : ArrowLeft;

  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(() => {
    try {
      return localStorage.getItem(DEV_PHOTO_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [bundledPhotoAvailable, setBundledPhotoAvailable] = useState(true);
  const [photoError, setPhotoError] = useState<string | null>(null);

  useEffect(() => {
    setBundledPhotoAvailable(true);
  }, []);

  const handleSelectPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError(language === 'ur' ? 'براہ کرم صرف تصویر منتخب کریں۔' : 'Please choose a valid image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        try {
          localStorage.setItem(DEV_PHOTO_STORAGE_KEY, reader.result);
        } catch {
          // Still display in session memory if storage quota is tight
        }
        setUploadedPhoto(reader.result);
        setPhotoError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    try {
      localStorage.removeItem(DEV_PHOTO_STORAGE_KEY);
    } catch {
      // ignore
    }
    setUploadedPhoto(null);
  };

  const activePhotoSrc = uploadedPhoto || (bundledPhotoAvailable ? '/developer-photo.png' : null);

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
              {t(language, 'aboutDeveloper')}
            </h1>
          </div>
          <LanguageSelector language={language} onChangeLanguage={onChangeLanguage} compact />
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-7 space-y-6">
        {/* Developer Portrait & Identity Card */}
        <section className="rounded-3xl bg-[#0B1424]/90 border border-[#D6A64B]/45 p-6 sm:p-8 text-center shadow-[0_0_32px_rgba(214,166,75,0.12)]">
          {/* Portrait Medallion */}
          <div className="relative mx-auto w-36 h-36 sm:w-40 sm:h-40 rounded-full p-1 bg-gradient-to-br from-[#F4C65E] via-[#D6A64B] to-[#8A5D14] shadow-[0_0_28px_rgba(244,198,94,0.32)]">
            <div className="w-full h-full rounded-full overflow-hidden bg-[#F4F5F7] flex items-center justify-center">
              {activePhotoSrc ? (
                <img
                  src={activePhotoSrc}
                  alt="Bait Ullah Mohammandi"
                  referrerPolicy="no-referrer"
                  onError={() => {
                    if (!uploadedPhoto) setBundledPhotoAvailable(false);
                  }}
                  className="w-full h-full object-cover object-[50%_26%]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#101C30] to-[#061329]">
                  <span className="font-display text-3xl sm:text-4xl font-bold text-[#F4C65E] tracking-wider">
                    BM
                  </span>
                </div>
              )}
            </div>
          </div>

          <h2 className="mt-5 font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#F8F7F3]">
            {t(language, 'developerTitle')}
          </h2>
          <p className="mt-1.5 text-sm font-semibold text-[#F4C65E]">
            {t(language, 'developerRoleValue')}
          </p>
          <p className="mt-1 text-xs text-[#C7CBD4] flex items-center justify-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#D6A64B] shrink-0" />
            <span>{t(language, 'developerLocationValue')}</span>
          </p>

          {/* Local Developer Photo Uploader (Preserves exact photo unmodified) */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <label className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#101C30] border border-[#D6A64B]/55 hover:border-[#F4C65E] text-xs font-semibold text-[#F8F7F3] inline-flex items-center gap-1.5 cursor-pointer transition-colors">
              <Upload className="h-3.5 w-3.5 text-[#F4C65E]" />
              <span>
                {uploadedPhoto ? t(language, 'developerPhotoChange') : t(language, 'developerPhotoUpload')}
              </span>
              <input type="file" accept="image/*" onChange={handleSelectPhoto} className="hidden" />
            </label>
            {uploadedPhoto && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="min-h-[40px] px-3 py-1.5 rounded-full border border-red-400/35 text-xs font-semibold text-red-300 hover:bg-red-500/10 inline-flex items-center gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t(language, 'developerPhotoRemove')}</span>
              </button>
            )}
          </div>
          {uploadedPhoto && (
            <p className="mt-1.5 text-[11px] text-[#C7CBD4]/80">{t(language, 'developerPhotoNote')}</p>
          )}
          {photoError && <p className="mt-1.5 text-xs text-red-400">{photoError}</p>}
        </section>

        {/* Introduction Prose */}
        <section className="rounded-3xl bg-[#101C30]/75 border border-white/10 p-6 sm:p-7 space-y-4 text-sm sm:text-[15px] text-[#F8F7F3]/95 leading-relaxed">
          {language === 'ur' ? (
            <>
              <p>السلام علیکم! میرا نام بیت اللہ مہمندی ہے اور میں TailorMate کا خالق ہوں۔</p>
              <p>
                مجھے ٹیکنالوجی، سافٹ ویئر ڈویلپمنٹ اور عملی ڈیجیٹل حل تیار کرنے کا شوق ہے۔
              </p>
              <p>
                TailorMate روایتی درزی خانوں کے لیے جدید ٹیکنالوجی کو مفید اور کارآمد بنانے کا میرا وژن ہے۔
              </p>
              <p>
                میرا مقصد یہ ہے کہ آزاد درزی ایک سادہ اور قابلِ اعتماد آف لائن ایپ کے ذریعے اپنے گاہکوں کا ریکارڈ، پیمائشیں، پی ڈی ایف اور SMS رابطے منظم رکھ سکیں۔
              </p>
            </>
          ) : (
            <>
              <p>Hello! I am Bait Ullah Mohammandi, the creator of TailorMate.</p>
              <p>
                I am interested in technology, software development, and creating practical digital solutions.
              </p>
              <p>
                TailorMate represents my vision of making modern technology useful for traditional tailoring businesses.
              </p>
              <p>
                My goal is to help independent tailors manage customer information, preserve measurements, communicate professionally, and organize their work through a simple, reliable digital application.
              </p>
            </>
          )}
        </section>

        {/* Key Profile Details */}
        <section className="rounded-3xl bg-[#0B1424]/85 border border-[#D6A64B]/30 divide-y divide-white/10">
          <div className="px-5 py-4 flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-[#C7CBD4]">
              <UserRound className="h-4 w-4 text-[#D6A64B]" />
              <span>{t(language, 'developerNameLabel')}</span>
            </span>
            <span className="font-semibold text-[#F8F7F3] text-end">
              {t(language, 'developerFullName')}
            </span>
          </div>

          <div className="px-5 py-4 flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-[#C7CBD4]">
              <Sparkles className="h-4 w-4 text-[#D6A64B]" />
              <span>{t(language, 'developerRoleLabel')}</span>
            </span>
            <span className="font-semibold text-[#F8F7F3] text-end">
              {t(language, 'developerRoleValue')}
            </span>
          </div>

          <div className="px-5 py-4 flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-[#C7CBD4]">
              <MapPin className="h-4 w-4 text-[#D6A64B]" />
              <span>{t(language, 'developerLocationLabel')}</span>
            </span>
            <span className="font-semibold text-[#F8F7F3] text-end">
              {t(language, 'developerLocationValue')}
            </span>
          </div>

          <div className="px-5 py-4 flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-[#C7CBD4]">
              <FolderKanban className="h-4 w-4 text-[#D6A64B]" />
              <span>{t(language, 'developerProjectLabel')}</span>
            </span>
            <span className="font-semibold text-[#F4C65E] text-end">TailorMate</span>
          </div>
        </section>

        {/* Philosophy & Closing Statement */}
        <section className="rounded-3xl bg-gradient-to-b from-[#101C30] to-[#0B1424] border border-[#D6A64B]/45 p-6 text-center space-y-3">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D6A64B]">
            {t(language, 'developerPhilosophyLabel')}
          </div>
          <blockquote className="font-display italic text-base sm:text-lg text-[#F8F7F3] leading-relaxed">
            “{t(language, 'developerPhilosophyQuote')}”
          </blockquote>
          <div className="pt-2 border-t border-white/10 text-xs sm:text-sm font-semibold text-[#F4C65E]">
            {t(language, 'developerClosing')}
          </div>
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
