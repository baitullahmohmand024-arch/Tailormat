import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  MapPin,
  PenTool,
  Phone,
  Store,
  Upload,
  User,
  X,
} from 'lucide-react';
import { SignaturePadModal } from '../components/SignaturePadModal';
import { BUNDLED_IMAGES } from '../constants/assets';
import { isRtl, t } from '../i18n/translations';
import { Language, MeasurementUnit, ShopProfile } from '../types/models';
import { readAndResizeImageFile } from '../utils/imageHelper';

interface ShopSetupScreenProps {
  shop: ShopProfile;
  onBack: () => void;
  onComplete: (updates: Partial<ShopProfile>) => Promise<void>;
}

export const ShopSetupScreen: React.FC<ShopSetupScreenProps> = ({
  shop,
  onBack,
  onComplete,
}) => {
  const [shopName, setShopName] = useState(shop.shopName || '');
  const [ownerName, setOwnerName] = useState(shop.ownerName || '');
  const [phone, setPhone] = useState(shop.phone || '');
  const [address, setAddress] = useState(shop.address || '');
  const [pdfTagline, setPdfTagline] = useState(shop.pdfTagline || 'Premium Tailoring Service');
  const [language, setLanguage] = useState<Language>(shop.language);
  const [defaultUnit, setDefaultUnit] = useState<MeasurementUnit>(shop.defaultUnit);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(shop.logoDataUrl);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(shop.signatureDataUrl ?? null);
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const rtl = isRtl(language);
  const BackIcon = rtl ? ArrowRight : ArrowLeft;
  const ForwardIcon = rtl ? ArrowLeft : ArrowRight;

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndResizeImageFile(file, 256);
      setLogoDataUrl(dataUrl);
    } catch {
      setError('Unable to process selected logo image.');
    }
  };

  const handleSignatureChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndResizeImageFile(file, 480);
      setSignatureDataUrl(dataUrl);
    } catch {
      setError('Unable to process selected signature image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim()) {
      setError(language === 'ur' ? 'براہ کرم دکان کا نام درج کریں' : 'Please enter your shop name.');
      return;
    }
    if (!ownerName.trim()) {
      setError(language === 'ur' ? 'براہ کرم مالک کا نام درج کریں' : 'Please enter the tailor/owner name.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onComplete({
        shopName: shopName.trim(),
        ownerName: ownerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        pdfTagline: pdfTagline.trim() || 'Premium Tailoring Service',
        language,
        defaultUnit,
        logoDataUrl,
        signatureDataUrl,
        setupCompleted: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="min-h-screen bg-[#0B1424] flex flex-col">
      {/* Top Dark Navy Backdrop Header matching Reference Image */}
      <div className="relative h-56 sm:h-64 w-full overflow-hidden flex flex-col justify-between p-5">
        <img
          src={BUNDLED_IMAGES.setupFabric}
          alt="Tailor shop fabric background"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1424]/70 via-[#0B1424]/55 to-[#0B1424]" />

        <div className="relative z-10 max-w-2xl mx-auto w-full flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
            aria-label={t(language, 'back')}
          >
            <BackIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="relative z-10 text-center pb-8">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {t(language, 'welcomeTitle')}
          </h1>
          <p className="mt-1 text-sm text-[#CBD2DC]">{t(language, 'welcomeSubtitle')}</p>
        </div>
      </div>

      {/* Curved White Form Card with Overlapping Gold Store Badge */}
      <div className="relative -mt-6 flex-1 bg-[#F8F7F3] dark:bg-[#101C30] rounded-t-3xl px-4 sm:px-8 pt-12 pb-10">
        <div className="absolute left-1/2 -top-8 -translate-x-1/2 h-16 w-16 rounded-full bg-[#0B1424] border-4 border-[#F8F7F3] dark:border-[#101C30] shadow-lg flex items-center justify-center overflow-hidden">
          {logoDataUrl ? (
            <img src={logoDataUrl} alt="Shop logo" className="h-full w-full object-cover" />
          ) : (
            <Store className="h-7 w-7 text-[#D6A64B]" />
          )}
        </div>

        <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-4">
          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Shop Name */}
          <div>
            <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
              {t(language, 'shopName')} *
            </label>
            <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 min-h-[48px] focus-within:border-[#D6A64B]">
              <Building2 className="h-4 w-4 text-[#8C96A5] shrink-0" />
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. SK Tailors"
                className="w-full bg-transparent text-sm text-[#0B1424] dark:text-white focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Owner Name */}
          <div>
            <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
              {t(language, 'ownerName')} *
            </label>
            <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 min-h-[48px] focus-within:border-[#D6A64B]">
              <User className="h-4 w-4 text-[#8C96A5] shrink-0" />
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. Bait Ullah"
                className="w-full bg-transparent text-sm text-[#0B1424] dark:text-white focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Phone & Address Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
                {t(language, 'phoneNumber')}
              </label>
              <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 min-h-[48px] focus-within:border-[#D6A64B]">
                <Phone className="h-4 w-4 text-[#8C96A5] shrink-0" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0317-9833937"
                  className="w-full bg-transparent text-sm text-[#0B1424] dark:text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
                {t(language, 'address')}
              </label>
              <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 min-h-[48px] focus-within:border-[#D6A64B]">
                <MapPin className="h-4 w-4 text-[#8C96A5] shrink-0" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Islamia College Peshawar"
                  className="w-full bg-transparent text-sm text-[#0B1424] dark:text-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Language & Measurement Unit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
                {t(language, 'language')}
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/5 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                    language === 'en'
                      ? 'bg-[#0B1424] text-[#D6A64B] shadow-sm'
                      : 'text-[#4B5565] dark:text-[#CBD2DC]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('ur')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                    language === 'ur'
                      ? 'bg-[#0B1424] text-[#D6A64B] shadow-sm'
                      : 'text-[#4B5565] dark:text-[#CBD2DC]'
                  }`}
                >
                  اردو
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
                {t(language, 'units')}
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/5 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => setDefaultUnit('in')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                    defaultUnit === 'in'
                      ? 'bg-[#0B1424] text-[#D6A64B] shadow-sm'
                      : 'text-[#4B5565] dark:text-[#CBD2DC]'
                  }`}
                >
                  {t(language, 'inches')}
                </button>
                <button
                  type="button"
                  onClick={() => setDefaultUnit('cm')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                    defaultUnit === 'cm'
                      ? 'bg-[#0B1424] text-[#D6A64B] shadow-sm'
                      : 'text-[#4B5565] dark:text-[#CBD2DC]'
                  }`}
                >
                  {t(language, 'centimeters')}
                </button>
              </div>
            </div>
          </div>

          {/* Optional PDF Tagline + Logo Upload */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
                {t(language, 'pdfTagline')}
              </label>
              <input
                type="text"
                value={pdfTagline}
                onChange={(e) => setPdfTagline(e.target.value)}
                placeholder="Premium Tailoring Service"
                className="w-full min-h-[44px] rounded-xl bg-white dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="flex-1 min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#0B1424]/25 dark:border-white/20 bg-white dark:bg-[#0B1424] px-3 text-xs font-semibold text-[#0B1424] dark:text-[#F8F7F3] cursor-pointer hover:border-[#D6A64B]">
                <Upload className="h-4 w-4 text-[#D6A64B]" />
                <span>{t(language, 'uploadLogo')}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                />
              </label>
              {logoDataUrl && (
                <button
                  type="button"
                  onClick={() => setLogoDataUrl(null)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-red-500/30 text-red-600 dark:text-red-400"
                  aria-label={t(language, 'removeLogo')}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Optional Authorized Signature */}
          <div className="rounded-2xl bg-[#0B1424] border border-[#D6A64B]/30 p-3.5 space-y-2.5 text-[#F8F7F3]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#F4C65E]">{t(language, 'shopSignature')}</span>
              {signatureDataUrl && (
                <button
                  type="button"
                  onClick={() => setSignatureDataUrl(null)}
                  className="text-[11px] text-red-300 hover:underline"
                >
                  {t(language, 'removeLogo')}
                </button>
              )}
            </div>
            {signatureDataUrl && (
              <div className="rounded-xl bg-[#061329] border border-[#D6A64B]/25 p-2 flex justify-center">
                <img src={signatureDataUrl} alt="Authorized signature" className="max-h-12 w-auto object-contain" />
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSignatureModalOpen(true)}
                className="min-h-[40px] rounded-xl bg-[#101C30] border border-[#D6A64B]/50 px-3 text-xs font-semibold text-[#F8F7F3] inline-flex items-center justify-center gap-1.5"
              >
                <PenTool className="h-3.5 w-3.5 text-[#F4C65E]" />
                <span>{t(language, 'drawSignature')}</span>
              </button>
              <label className="min-h-[40px] rounded-xl bg-[#101C30] border border-white/15 px-3 text-xs font-semibold text-[#F8F7F3] inline-flex items-center justify-center gap-1.5 cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-[#F4C65E]" />
                <span>{t(language, 'uploadSignature')}</span>
                <input type="file" accept="image/*" onChange={handleSignatureChange} className="hidden" />
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[50px] mt-4 flex items-center justify-center gap-2 rounded-2xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] font-bold text-base shadow-md transition-colors disabled:opacity-60"
          >
            <span>{t(language, 'getStarted')}</span>
            <ForwardIcon className="h-5 w-5" />
          </button>
        </form>
      </div>

      <SignaturePadModal
        open={signatureModalOpen}
        language={language}
        onSave={(dataUrl) => {
          setSignatureDataUrl(dataUrl);
          setSignatureModalOpen(false);
        }}
        onClose={() => setSignatureModalOpen(false)}
      />
    </div>
  );
};
