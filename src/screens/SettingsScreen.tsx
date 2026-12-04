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
      {/* Studio Identity Banner */}
      <section className="rounded-2xl bg-[#0B1424] border border-white/10 text-[#F8F7F3] p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {shop.logoDataUrl ? (
            <img
              src={shop.logoDataUrl}
              alt={shop.shopName}
              className="h-13 w-13 rounded-full object-cover border border-[#D6A64B]/50 shrink-0"
            />
          ) : (
            <div className="h-13 w-13 rounded-full bg-[#17263B] border border-[#D6A64B]/35 text-[#D6A64B] flex items-center justify-center font-display text-lg font-semibold shrink-0">
              {(shop.ownerName || shop.shopName || 'T').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold text-[#F8F7F3] truncate tracking-tight">
              {shop.ownerName || 'Tailor Owner'}
            </h2>
            <p className="text-xs text-[#D6A64B] truncate">{shop.shopName || 'TailorMate Studio'}</p>
          </div>
        </div>

        <PWAInstallButton compact />
      </section>

      {/* Account & Cloud Sync Section */}
      <section className="tm-card p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5B6678] dark:text-[#9BA8BA]">
            <Cloud className="h-4 w-4 text-[#D6A64B]" />
            <span>{t(lang, 'accountCloudSyncSection')}</span>
          </div>
          <SyncStatusBadge
            language={lang}
            phase={syncPhase}
            pendingCount={pendingCount}
            conflictCount={conflictCount}
            compact
            surface="adaptive"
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
                    className="h-10 w-10 rounded-full object-cover border border-[#D6A64B]/40 shrink-0"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-[#0B1424] dark:bg-[#17263B] text-[#D6A64B] font-semibold flex items-center justify-center shrink-0">
                    {authUser.displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3] truncate">
                    {authUser.displayName}
                  </div>
                  <div className="text-xs text-[#647082] dark:text-[#9BA8BA] truncate">
                    {authUser.email}
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={accountState.cloudSyncEnabled}
                onClick={() => void onToggleCloudSync(!accountState.cloudSyncEnabled)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  accountState.cloudSyncEnabled
                    ? 'bg-[#D6A64B]'
                    : 'bg-[#0B1424]/18 dark:bg-white/18'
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

            <div className="grid grid-cols-2 gap-3 text-xs tm-card-subtle p-3.5">
              <div>
                <span className="text-[11px] text-[#647082] dark:text-[#9BA8BA] block">
                  {t(lang, 'lastSyncLabel')}
                </span>
                <span className="font-medium text-[#0B1424] dark:text-[#F8F7F3] tabular-nums">
                  {accountState.lastSyncAt
                    ? new Date(accountState.lastSyncAt).toLocaleString()
                    : t(lang, 'neverSynced')}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-[#647082] dark:text-[#9BA8BA] block">
                  {t(lang, 'pendingChangesLabel')}
                </span>
                <span className="font-semibold text-[#0B1424] dark:text-[#F8F7F3] tabular-nums">
                  {pendingCount}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                disabled={syncPhase === 'syncing'}
                onClick={() => void onSyncNow()}
                className="tm-btn-primary min-h-[40px] px-3 text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncPhase === 'syncing' ? 'animate-spin' : ''}`} />
                <span>{t(lang, 'syncNow')}</span>
              </button>

              <button
                type="button"
                onClick={() => void onOpenRestoreCloud()}
                className="tm-btn-secondary min-h-[40px] px-3 text-xs"
              >
                <CloudDownload className="h-3.5 w-3.5 text-[#D6A64B]" />
                <span>{t(lang, 'restoreData')}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('account_sync')}
                className="tm-btn-secondary min-h-[40px] px-3 text-xs"
              >
                <Cloud className="h-3.5 w-3.5 text-[#D6A64B]" />
                <span>{t(lang, 'accountCloudSyncTitle').split('&')[0].trim()}</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmSignOut(true)}
                className="min-h-[40px] px-3 rounded-xl border border-amber-600/30 dark:border-amber-400/30 text-xs font-medium text-amber-800 dark:text-amber-300 inline-flex items-center justify-center gap-1.5 hover:bg-amber-500/10 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t(lang, 'signOutBtn')}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-[#515C6E] dark:text-[#9BA8BA] leading-relaxed">
              {t(lang, 'notSignedInDesc')}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={authLoading}
                onClick={() => void onSignInGoogle()}
                className="tm-btn-primary flex-1 min-h-[44px] px-4 text-xs sm:text-sm"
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
                className="tm-btn-secondary min-h-[44px] px-4 text-xs sm:text-sm"
              >
                <Mail className="h-4 w-4 text-[#D6A64B]" />
                <span>{t(lang, 'emailLogin')}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('account_sync')}
                className="tm-btn-secondary min-h-[44px] px-4 text-xs"
              >
                {t(lang, 'manageAccountSyncBtn')}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Main Preferences List */}
      <section className="tm-card divide-y divide-[#0B1424]/8 dark:divide-white/8 overflow-hidden">
        {menuRows.map((row) => {
          const Icon = row.icon;
          return (
            <button
              key={row.label}
              type="button"
              onClick={() => onNavigate(row.screen)}
              className="w-full min-h-[54px] px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Icon className="h-4.5 w-4.5 text-[#515C6E] dark:text-[#D6A64B] shrink-0 stroke-[1.8]" />
                <span className="text-sm font-medium text-[#0B1424] dark:text-[#F8F7F3] truncate">
                  {row.label}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {row.value && (
                  <span className="text-xs text-[#647082] dark:text-[#9BA8BA] truncate max-w-[140px]">
                    {row.value}
                  </span>
                )}
                <Chevron className="h-4 w-4 text-[#9BA8BA]" />
              </div>
            </button>
          );
        })}

        {/* Light / Dark Appearance Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full min-h-[54px] px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
        >
          <div className="flex items-center gap-3.5">
            {shop.theme === 'dark' ? (
              <Moon className="h-4.5 w-4.5 text-[#D6A64B] stroke-[1.8]" />
            ) : (
              <Sun className="h-4.5 w-4.5 text-[#515C6E] stroke-[1.8]" />
            )}
            <span className="text-sm font-medium text-[#0B1424] dark:text-[#F8F7F3]">
              {t(lang, 'appearance')}
            </span>
          </div>
          <span className="text-xs font-semibold text-[#9F7422] dark:text-[#D6A64B]">
            {shop.theme === 'dark' ? t(lang, 'darkMode') : t(lang, 'lightMode')}
          </span>
        </button>

        {/* Android APK & About Guide */}
        <button
          type="button"
          onClick={() => setShowApkGuide((v) => !v)}
          className="w-full min-h-[54px] px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
        >
          <div className="flex items-center gap-3.5">
            <Info className="h-4.5 w-4.5 text-[#515C6E] dark:text-[#D6A64B] stroke-[1.8]" />
            <span className="text-sm font-medium text-[#0B1424] dark:text-[#F8F7F3]">
              {t(lang, 'androidApkGuide')}
            </span>
          </div>
          <Chevron className="h-4 w-4 text-[#9BA8BA]" />
        </button>
      </section>

      {showApkGuide && (
        <section className="tm-card p-5 space-y-3 text-xs sm:text-sm text-[#515C6E] dark:text-[#9BA8BA]">
          <div className="flex items-center gap-2 font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
            <Smartphone className="h-4 w-4 text-[#D6A64B]" />
            <span>TailorMate Android APK Build Steps</span>
          </div>
          <p className="leading-relaxed">
            TailorMate is pre-configured with Capacitor 8 (<code className="font-mono">com.tailormate.studio</code>), offline SQLite (<code className="font-mono">sql-wasm.wasm</code>), Firebase Google Auth + Firestore sync, native SIM SMS &amp; Print support, and GitHub Actions workflow <code className="font-mono">.github/workflows/tailormate-android.yml</code>.
          </p>
          <ol className="list-decimal list-inside space-y-1.5 font-mono text-xs tm-card-subtle p-3.5 text-[#0B1424] dark:text-[#F8F7F3]">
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
