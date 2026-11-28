import React, { useState } from 'react';
import { Check, Store, Upload, X } from 'lucide-react';
import { t } from '../i18n/translations';
import { ShopProfile } from '../types/models';
import { readAndResizeImageFile } from '../utils/imageHelper';

interface ShopProfileScreenProps {
  shop: ShopProfile;
  onSave: (updates: Partial<ShopProfile>) => Promise<void>;
}

export const ShopProfileScreen: React.FC<ShopProfileScreenProps> = ({ shop, onSave }) => {
  const lang = shop.language;
  const [shopName, setShopName] = useState(shop.shopName);
  const [ownerName, setOwnerName] = useState(shop.ownerName);
  const [phone, setPhone] = useState(shop.phone);
  const [address, setAddress] = useState(shop.address);
  const [pdfTagline, setPdfTagline] = useState(shop.pdfTagline);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(shop.logoDataUrl);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const resized = await readAndResizeImageFile(file, 256);
    setLogoDataUrl(resized);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      shopName: shopName.trim(),
      ownerName: ownerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      pdfTagline: pdfTagline.trim() || 'Premium Tailoring Service',
      logoDataUrl,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="max-w-xl mx-auto">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-5 sm:p-7 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-[#0B1424] flex items-center justify-center overflow-hidden border border-[#D6A64B]/40 shrink-0">
            {logoDataUrl ? (
              <img src={logoDataUrl} alt={shopName} className="h-full w-full object-cover" />
            ) : (
              <Store className="h-7 w-7 text-[#D6A64B]" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <label className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#0B1424]/15 dark:border-white/15 px-3.5 text-xs font-semibold cursor-pointer hover:border-[#D6A64B]">
              <Upload className="h-4 w-4 text-[#D6A64B]" />
              <span>{t(lang, 'uploadLogo')}</span>
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
            {logoDataUrl && (
              <button
                type="button"
                onClick={() => setLogoDataUrl(null)}
                className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-red-500/30 text-red-500"
                aria-label={t(lang, 'removeLogo')}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
            {t(lang, 'shopName')} *
          </label>
          <input
            type="text"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            required
            className="w-full min-h-[46px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
            {t(lang, 'ownerName')} *
          </label>
          <input
            type="text"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            required
            className="w-full min-h-[46px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
              {t(lang, 'phoneNumber')}
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full min-h-[46px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
              {t(lang, 'address')}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full min-h-[46px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
            {t(lang, 'pdfTagline')}
          </label>
          <input
            type="text"
            value={pdfTagline}
            onChange={(e) => setPdfTagline(e.target.value)}
            className="w-full min-h-[46px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
          />
        </div>

        {savedNotice && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {lang === 'ur' ? 'دکان کی معلومات محفوظ ہوگئیں' : 'Shop profile updated locally.'}
          </div>
        )}

        <button
          type="submit"
          className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] font-bold text-sm transition-colors"
        >
          <Check className="h-4 w-4" />
          <span>{t(lang, 'save')}</span>
        </button>
      </form>
    </div>
  );
};
