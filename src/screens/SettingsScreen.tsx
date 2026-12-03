import React, { useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudDownload,
  DatabaseBackup,
  Globe,
  HardDriveUpload,
  Info,
  Loader2,
  LogOut,
  Mail,
  Moon,
  RefreshCw,
  Ruler,
  Smartphone,
  Store,
  Sun,
  UserRound,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PWAInstallButton } from '../components/PWAInstallBanner';
import { SyncStatusBadge } from '../components/SyncStatusBadge';
import { isRtl, t } from '../i18n/translations';
import { AuthUserIdentity } from '../services/firebaseAuthService';
import {
  CloudAccountState,
  CloudSyncPhase,
  ScreenName,
  ShopProfile,
} from '../types/models';

interface SettingsScreenProps {
  shop: ShopProfile;
  authUser: AuthUserIdentity | null;
  accountState: CloudAccountState;
  syncPhase: CloudSyncPhase;
  pendingCount: number;
  conflictCount: number;
  authLoading: boolean;
  onNavigate: (screen: ScreenName) => void;
  onToggleTheme: () => void;
  onSignInGoogle: () => Promise<void>;
  onOpenEmailLogin: () => void;
  onToggleCloudSync: (enabled: boolean) => Promise<void>;
  onSyncNow: () => Promise<void>;
  onOpenRestoreCloud: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  shop,
  authUser,
  accountState,
  syncPhase,
  pendingCount,
  conflictCount,
  authLoading,
  onNavigate,
  onToggleTheme,
  onSignInGoogle,
  onOpenEmailLogin,
  onToggleCloudSync,
  onSyncNow,
  onOpenRestoreCloud,
  onSignOut,
}) => {
  const lang = shop.language;
  const rtl = isRtl(lang);
  const Chevron = rtl ? ChevronLeft : ChevronRight;
  const [showApkGuide, setShowApkGuide] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);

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
      {/* Tailor Profile Banner */}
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

      {/* ACCOUNT & CLOUD SYNC Section */}
      <section className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#D6A64B]/40 p-5 space-y-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B8872E] dark:text-[#F4C65E]">
            <Cloud className="h-4 w-4" />
            <span>{t(lang, 'accountCloudSyncSection')}</span>
          </div>
          <SyncStatusBadge
            language={lang}
            phase={syncPhase}
            pendingCount={pendingCount}
            conflictCount={conflictCount}
            compact
            onClick={() => onNavigate('account_sync')}
          />
        </div>

        {authUser ? (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {authUser.photoUrl ? (
                  <img
                    src={authUser.photoUrl}
                    alt={authUser.displayName}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 rounded-full object-cover border border-[#D6A64B] shrink-0"
                  />
                ) : (
                  <div className="h-11 w-11 rounded-full bg-[#0B1424] text-[#D6A64B] font-bold flex items-center justify-center shrink-0">
                    {authUser.displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0B1424] dark:text-white truncate">
                    {authUser.displayName}
                  </div>
                  <div className="text-xs text-[#8C96A5] truncate">{authUser.email}</div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={accountState.cloudSyncEnabled}
                onClick={() => void onToggleCloudSync(!accountState.cloudSyncEnabled)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  accountState.cloudSyncEnabled ? 'bg-[#D6A64B]' : 'bg-black/20 dark:bg-white/20'
                }`}
                aria-label={t(lang, 'cloudSyncToggle')}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    accountState.cloudSyncEnabled
                      ? lang === 'ur'
                        ? '-translate-x-6'
                        : 'translate-x-6'
                      : lang === 'ur'
                        ? '-translate-x-1'
                        : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] text-[#4B5565] dark:text-[#CBD2DC] bg-[#F8F7F3] dark:bg-[#0B1424] rounded-2xl p-3">
              <div>
                <span className="text-[#8C96A5] block">{t(lang, 'lastSyncLabel')}</span>
                <span className="font-semibold">
                  {accountState.lastSyncAt
                    ? new Date(accountState.lastSyncAt).toLocaleString()
                    : t(lang, 'neverSynced')}
                </span>
              </div>
              <div>
                <span className="text-[#8C96A5] block">{t(lang, 'pendingChangesLabel')}</span>
                <span className="font-bold tabular-nums">{pendingCount}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                disabled={syncPhase === 'syncing'}
                onClick={() => void onSyncNow()}
                className="min-h-[40px] px-3 rounded-xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncPhase === 'syncing' ? 'animate-spin' : ''}`} />
                <span>{t(lang, 'syncNow')}</span>
              </button>

              <button
                type="button"
                onClick={() => void onOpenRestoreCloud()}
                className="min-h-[40px] px-3 rounded-xl border border-[#0B1424]/15 dark:border-white/15 text-xs font-semibold text-[#0B1424] dark:text-white inline-flex items-center justify-center gap-1.5 hover:border-[#D6A64B]"
              >
                <CloudDownload className="h-3.5 w-3.5 text-[#D6A64B]" />
                <span>{t(lang, 'restoreData')}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('account_sync')}
                className="min-h-[40px] px-3 rounded-xl border border-[#0B1424]/15 dark:border-white/15 text-xs font-semibold text-[#0B1424] dark:text-white inline-flex items-center justify-center gap-1.5 hover:border-[#D6A64B]"
              >
                <Cloud className="h-3.5 w-3.5 text-[#D6A64B]" />
                <span>{t(lang, 'accountCloudSyncTitle').split('&')[0].trim()}</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmSignOut(true)}
                className="min-h-[40px] px-3 rounded-xl border border-amber-500/35 text-xs font-semibold text-amber-700 dark:text-amber-300 inline-flex items-center justify-center gap-1.5 hover:bg-amber-500/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t(lang, 'signOutBtn')}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-[#4B5565] dark:text-[#CBD2DC] leading-relaxed">
              {t(lang, 'notSignedInDesc')}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={authLoading}
                onClick={() => void onSignInGoogle()}
                className="flex-1 min-h-[44px] px-4 rounded-2xl bg-[#0B1424] text-[#F4C65E] border border-[#D6A64B]/60 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 hover:bg-[#15233D] transition-colors disabled:opacity-60"
              >
                {authLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Cloud className="h-4 w-4" />
                )}
                <span>{t(lang, 'loginWithGoogle')}</span>
              </button>

              <button
                type="button"
                disabled={authLoading}
                onClick={onOpenEmailLogin}
                className="min-h-[44px] px-4 rounded-2xl bg-[#101C30] text-[#F8F7F3] border border-[#D6A64B]/45 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 hover:border-[#F4C65E] transition-colors disabled:opacity-60"
              >
                <Mail className="h-4 w-4 text-[#F4C65E]" />
                <span>{t(lang, 'emailLogin')}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('account_sync')}
                className="min-h-[44px] px-4 rounded-2xl border border-[#0B1424]/15 dark:border-white/15 text-xs font-semibold text-[#0B1424] dark:text-[#F8F7F3] hover:border-[#D6A64B]"
              >
                {t(lang, 'manageAccountSyncBtn')}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Main Menu */}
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
            TailorMate is pre-configured with Capacitor 8 (<code className="font-mono">com.tailormate.studio</code>), offline SQLite (<code className="font-mono">sql-wasm.wasm</code>), Firebase Google Auth + Firestore sync, native SIM SMS &amp; Print support, and GitHub Actions workflow <code className="font-mono">.github/workflows/tailormate-android.yml</code>.
          </p>
          <ol className="list-decimal list-inside space-y-1.5 font-mono text-xs bg-[#F8F7F3] dark:bg-[#0B1424] p-3.5 rounded-xl">
            <li>npm run build</li>
            <li>npx cap sync android</li>
            <li>Push to main or run GitHub Actions workflow</li>
            <li>Download tailormate-debug.apk artifact</li>
          </ol>
        </section>
      )}

      <ConfirmDialog
        open={confirmSignOut}
        title={t(lang, 'signOutConfirmTitle')}
        message={t(lang, 'signOutConfirmBody')}
        confirmLabel={t(lang, 'signOutBtn')}
        cancelLabel={t(lang, 'cancel')}
        onConfirm={() => {
          setConfirmSignOut(false);
          void onSignOut();
        }}
        onCancel={() => setConfirmSignOut(false)}
      />
    </div>
  );
};
