import React, { useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  DatabaseBackup,
  Globe,
  HardDriveUpload,
  Info,
  Moon,
  Ruler,
  Smartphone,
  Store,
  Sun,
  UserRound,
} from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallBanner';
import { isRtl, t } from '../i18n/translations';
import { ScreenName, ShopProfile } from '../types/models';

interface SettingsScreenProps {
  shop: ShopProfile;
  onNavigate: (screen: ScreenName) => void;
  onToggleTheme: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  shop,
  onNavigate,
  onToggleTheme,
}) => {
  const lang = shop.language;
  const rtl = isRtl(lang);
  const Chevron = rtl ? ChevronLeft : ChevronRight;
  const [showApkGuide, setShowApkGuide] = useState(false);

  const menuRows: Array<{
    label: string;
    value?: string;
    icon: React.ComponentType<{ className?: string }>;
    screen: ScreenName;
  }> = [
    {
      label: t(lang, 'shopInfo'),
      value: shop.shopName,
      icon: Store,
      screen: 'shop_profile',
    },
    {
      label: t(lang, 'backupData'),
      value: 'JSON / SQLite',
      icon: DatabaseBackup,
      screen: 'backup_restore',
    },
    {
      label: t(lang, 'restoreData'),
      icon: HardDriveUpload,
      screen: 'backup_restore',
    },
    {
      label: t(lang, 'language'),
      value: lang === 'en' ? 'English / اردو' : 'اردو / English',
      icon: Globe,
      screen: 'language_selection',
    },
    {
      label: t(lang, 'units'),
      value: shop.defaultUnit === 'in' ? t(lang, 'inches') : t(lang, 'centimeters'),
      icon: Ruler,
      screen: 'unit_selection',
    },
    {
      label: t(lang, 'howToUse'),
      icon: BookOpen,
      screen: 'how_to_use',
    },
    {
      label: t(lang, 'aboutTailorMate'),
      icon: Info,
      screen: 'about_tailormate',
    },
    {
      label: t(lang, 'aboutDeveloper'),
      icon: UserRound,
      screen: 'about_developer',
    },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Tailor Profile Banner matching Reference Image */}
      <section className="rounded-3xl bg-[#0B1424] text-[#F8F7F3] p-5 flex items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4 min-w-0">
          {shop.logoDataUrl ? (
            <img
              src={shop.logoDataUrl}
              alt={shop.shopName}
              className="h-14 w-14 rounded-full object-cover border-2 border-[#D6A64B] shrink-0"
            />
          ) : (
            <div className="h-14 w-14 rounded-full bg-[#D6A64B] text-[#0B1424] flex items-center justify-center font-display text-xl font-bold shrink-0">
              {(shop.ownerName || shop.shopName || 'T').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-[#F8F7F3] truncate">
              {shop.ownerName || 'Tailor Owner'}
            </h2>
            <p className="text-xs text-[#D6A64B] truncate">{shop.shopName || 'TailorMate Studio'}</p>
          </div>
        </div>

        <PWAInstallButton compact />
      </section>

      {/* Main White Card Menu matching Reference Image */}
      <section className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 divide-y divide-[#0B1424]/8 dark:divide-white/10 overflow-hidden shadow-sm">
        {menuRows.map((row) => {
          const Icon = row.icon;
          return (
            <button
              key={row.label}
              type="button"
              onClick={() => onNavigate(row.screen)}
              className="w-full min-h-[58px] px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors text-start"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Icon className="h-5 w-5 text-[#0B1424] dark:text-[#D6A64B] shrink-0" />
                <span className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3] truncate">
                  {row.label}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {row.value && <span className="text-xs text-[#8C96A5]">{row.value}</span>}
                <Chevron className="h-4 w-4 text-[#8C96A5]" />
              </div>
            </button>
          );
        })}

        {/* Light / Dark Appearance Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full min-h-[58px] px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors text-start"
        >
          <div className="flex items-center gap-3.5">
            {shop.theme === 'dark' ? (
              <Moon className="h-5 w-5 text-[#D6A64B]" />
            ) : (
              <Sun className="h-5 w-5 text-[#0B1424]" />
            )}
            <span className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
              {t(lang, 'appearance')}
            </span>
          </div>
          <span className="text-xs font-semibold text-[#B8872E] dark:text-[#D6A64B]">
            {shop.theme === 'dark' ? t(lang, 'darkMode') : t(lang, 'lightMode')}
          </span>
        </button>

        {/* Android APK & About Guide */}
        <button
          type="button"
          onClick={() => setShowApkGuide((v) => !v)}
          className="w-full min-h-[58px] px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors text-start"
        >
          <div className="flex items-center gap-3.5">
            <Info className="h-5 w-5 text-[#0B1424] dark:text-[#D6A64B]" />
            <span className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
              {t(lang, 'androidApkGuide')}
            </span>
          </div>
          <Chevron className="h-4 w-4 text-[#8C96A5]" />
        </button>
      </section>

      {showApkGuide && (
        <section className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#D6A64B]/40 p-5 space-y-3 text-xs sm:text-sm text-[#4B5565] dark:text-[#CBD2DC]">
          <div className="flex items-center gap-2 font-bold text-[#0B1424] dark:text-white">
            <Smartphone className="h-4 w-4 text-[#D6A64B]" />
            <span>TailorMate Android APK Build Steps</span>
          </div>
          <p>
            TailorMate is pre-configured with Capacitor 8 (<code className="font-mono">com.tailormate.studio</code>), offline SQLite (<code className="font-mono">sql-wasm.wasm</code>), native SIM SMS &amp; Print support, and GitHub Actions workflow <code className="font-mono">.github/workflows/tailormate-android.yml</code>.
          </p>
          <ol className="list-decimal list-inside space-y-1.5 font-mono text-xs bg-[#F8F7F3] dark:bg-[#0B1424] p-3.5 rounded-xl">
            <li>npm run build</li>
            <li>npx cap sync android</li>
            <li>Push to main or run GitHub Actions workflow</li>
            <li>Download tailormate-debug.apk artifact</li>
          </ol>
        </section>
      )}
    </div>
  );
};
