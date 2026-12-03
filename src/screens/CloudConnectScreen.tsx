import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  CloudDownload,
  CloudUpload,
  Eye,
  GitMerge,
  HardDrive,
  Loader2,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { AppPasswordSetupCard } from '../components/auth/AppPasswordSetupCard';
import { isRtl, t } from '../i18n/translations';
import { AuthUserIdentity } from '../services/firebaseAuthService';
import { CloudInspectSummary, Language } from '../types/models';

interface CloudConnectScreenProps {
  language: Language;
  user: AuthUserIdentity;
  summary: CloudInspectSummary | null;
  inspecting: boolean;
  onUserUpdated?: (user: AuthUserIdentity) => void;
  onRefreshInspect: () => Promise<void>;
  onBackupLocalToCloud: () => Promise<void>;
  onRestoreCloudData: () => Promise<void>;
  onMergeBoth: () => Promise<void>;
  onContinueOffline: () => void;
}

export const CloudConnectScreen: React.FC<CloudConnectScreenProps> = ({
  language,
  user,
  summary,
  inspecting,
  onUserUpdated,
  onRefreshInspect,
  onBackupLocalToCloud,
  onRestoreCloudData,
  onMergeBoth,
  onContinueOffline,
}) => {
  const rtl = isRtl(language);
  const [busyAction, setBusyAction] = useState<'backup' | 'restore' | 'merge' | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);

  const hasLocalData = Boolean(
    summary &&
      (summary.localShopConfigured ||
        summary.localCustomerCount > 0 ||
        summary.localMeasurementCount > 0)
  );
  const hasCloudData = Boolean(summary?.cloudExists);

  const runAction = async (kind: 'backup' | 'restore' | 'merge', fn: () => Promise<void>) => {
    setActionError(null);
    setBusyAction(kind);
    try {
      await fn();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Cloud sync could not be completed. Your local data was not modified.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#061329] text-[#F8F7F3] px-4 py-6 sm:py-10 pt-safe pb-safe"
    >
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Luxury Brand Header */}
        <header className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandMark size={52} />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F4C65E] leading-tight">
            {t(language, 'protectDataTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#C7CBD4] max-w-lg mx-auto leading-relaxed">
            {t(language, 'protectDataSubtitle')}
          </p>
        </header>

        {/* Connected Google Identity Banner */}
        <section className="rounded-3xl bg-[#101C30] border border-[#D6A64B]/45 p-4 flex items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3 min-w-0">
            {user.photoUrl ? (
              <img
                src={user.photoUrl}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full object-cover border-2 border-[#F4C65E] shrink-0"
              />
            ) : (
              <div className="h-12 w-12 rounded-full bg-[#D6A64B] text-[#061329] font-bold flex items-center justify-center text-lg shrink-0">
                {user.displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="font-bold text-sm text-[#F8F7F3] truncate">{user.displayName}</div>
              <div className="text-xs text-[#C7CBD4] truncate">{user.email}</div>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-semibold inline-flex items-center gap-1 shrink-0">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{t(language, 'accountStatusConnected')}</span>
          </span>
        </section>

        {/* Optional App Password Setup for Email Login */}
        <AppPasswordSetupCard
          language={language}
          user={user}
          variant="dark"
          onUserUpdated={onUserUpdated}
        />

        {/* Local vs Cloud Comparison Cards */}
        {inspecting ? (
          <section className="rounded-3xl bg-[#101C30] border border-white/10 p-8 text-center space-y-3">
            <Loader2 className="h-8 w-8 text-[#F4C65E] animate-spin mx-auto" />
            <p className="text-sm text-[#C7CBD4]">
              {language === 'ur'
                ? 'فون اور کلاؤڈ ڈیٹا کا معائنہ کیا جا رہا ہے...'
                : 'Inspecting local device records and cloud backup...'}
            </p>
          </section>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Local Device Card */}
            <div className="rounded-3xl bg-[#0B1424] border border-white/12 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F4C65E]">
                <HardDrive className="h-4 w-4 shrink-0" />
                <span>{t(language, 'deviceStorageLabel')}</span>
              </div>
              <div className="space-y-1.5 text-xs text-[#C7CBD4]">
                <div className="flex justify-between">
                  <span>{t(language, 'shopStatusLabel')}</span>
                  <span className="font-semibold text-[#F8F7F3]">
                    {summary?.localShopConfigured
                      ? t(language, 'configuredWord')
                      : t(language, 'emptyWord')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t(language, 'totalCustomers')}</span>
                  <span className="font-bold text-[#F8F7F3] tabular-nums">
                    {summary?.localCustomerCount ?? 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t(language, 'measurements')}</span>
                  <span className="font-bold text-[#F8F7F3] tabular-nums">
                    {summary?.localMeasurementCount ?? 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Cloud Storage Card */}
            <div className="rounded-3xl bg-[#0B1424] border border-[#D6A64B]/35 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F4C65E]">
                <Cloud className="h-4 w-4 shrink-0" />
                <span>{t(language, 'cloudStorageLabel')}</span>
              </div>
              {summary?.inspectedOffline ? (
                <div className="flex items-center gap-2 text-xs text-amber-300 py-2">
                  <WifiOff className="h-4 w-4 shrink-0" />
                  <span>{summary.errorMessage}</span>
                </div>
              ) : hasCloudData ? (
                <div className="space-y-1.5 text-xs text-[#C7CBD4]">
                  <div className="flex justify-between">
                    <span>{t(language, 'shopStatusLabel')}</span>
                    <span className="font-semibold text-[#F4C65E] truncate max-w-[140px]">
                      {summary?.cloudShop?.shopName || t(language, 'configuredWord')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t(language, 'totalCustomers')}</span>
                    <span className="font-bold text-[#F8F7F3] tabular-nums">
                      {summary?.cloudCustomers.length ?? 0}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t(language, 'measurements')}</span>
                    <span className="font-bold text-[#F8F7F3] tabular-nums">
                      {summary?.cloudMeasurements.length ?? 0}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#8C96A5] py-2">{t(language, 'noCloudBackupFound')}</p>
              )}
            </div>
          </section>
        )}

        {(summary?.errorMessage && !summary.inspectedOffline) || actionError ? (
          <div className="rounded-2xl bg-red-500/15 border border-red-400/40 p-3.5 flex items-start gap-2.5 text-xs text-red-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <p>{actionError || summary?.errorMessage}</p>
              {summary?.errorMessage && (
                <button
                  type="button"
                  onClick={() => void onRefreshInspect()}
                  className="text-[#F4C65E] font-semibold underline"
                >
                  Retry Inspection
                </button>
              )}
            </div>
          </div>
        ) : null}

        {/* Decision Action Buttons (Explicit User Choice — Never Auto-Overwrites) */}
        {!inspecting && (
          <section className="space-y-3">
            {/* Option 1: Back Up Existing Local Data */}
            <button
              type="button"
              disabled={Boolean(busyAction) || summary?.inspectedOffline}
              onClick={() => void runAction('backup', onBackupLocalToCloud)}
              className="w-full p-4 rounded-2xl bg-gradient-to-b from-[#FFE699] via-[#F4C65E] to-[#C8932E] hover:from-[#FFF0B8] hover:to-[#D6A64B] text-[#061329] flex items-start gap-3.5 text-start shadow-lg transition-all disabled:opacity-55"
            >
              <span className="h-10 w-10 rounded-xl bg-[#061329]/15 flex items-center justify-center shrink-0">
                {busyAction === 'backup' ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <CloudUpload className="h-5 w-5" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm sm:text-base">
                  {hasLocalData
                    ? t(language, 'backupLocalToCloudBtn')
                    : language === 'ur'
                      ? 'اس ڈیوائس کے لیے کلاؤڈ سنک فعال کریں'
                      : 'Enable Cloud Sync & Initialize Shop'}
                </div>
                <p className="text-xs text-[#061329]/85 mt-0.5 leading-relaxed">
                  {t(language, 'backupLocalToCloudDesc')}
                </p>
              </div>
            </button>

            {/* Option 2: Restore Existing Cloud Data */}
            {hasCloudData && (
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => void runAction('restore', onRestoreCloudData)}
                className="w-full p-4 rounded-2xl bg-[#101C30] hover:bg-[#15243D] border border-[#D6A64B]/70 text-[#F8F7F3] flex items-start gap-3.5 text-start transition-all disabled:opacity-55"
              >
                <span className="h-10 w-10 rounded-xl bg-[#D6A64B]/20 text-[#F4C65E] flex items-center justify-center shrink-0">
                  {busyAction === 'restore' ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <CloudDownload className="h-5 w-5" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm sm:text-base text-[#F4C65E]">
                    {t(language, 'restoreCloudBtn')}
                  </div>
                  <p className="text-xs text-[#C7CBD4] mt-0.5 leading-relaxed">
                    {t(language, 'restoreCloudDesc')}
                  </p>
                </div>
              </button>
            )}

            {/* Option 3: Merge Both Safely */}
            {hasCloudData && hasLocalData && (
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => void runAction('merge', onMergeBoth)}
                className="w-full p-4 rounded-2xl bg-[#101C30] hover:bg-[#15243D] border border-emerald-400/50 text-[#F8F7F3] flex items-start gap-3.5 text-start transition-all disabled:opacity-55"
              >
                <span className="h-10 w-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                  {busyAction === 'merge' ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <GitMerge className="h-5 w-5" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm sm:text-base text-emerald-300">
                    {t(language, 'mergeBothBtn')}
                  </div>
                  <p className="text-xs text-[#C7CBD4] mt-0.5 leading-relaxed">
                    {t(language, 'mergeBothDesc')}
                  </p>
                </div>
              </button>
            )}

            {/* Option 4: Review Data First */}
            <button
              type="button"
              onClick={() => setShowReview((v) => !v)}
              className="w-full min-h-[46px] px-4 rounded-2xl bg-[#0B1424] border border-white/15 hover:border-[#D6A64B]/60 text-[#F8F7F3] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Eye className="h-4 w-4 text-[#F4C65E]" />
              <span>{t(language, 'reviewDataFirstBtn')}</span>
            </button>

            {showReview && summary && (
              <div className="rounded-2xl bg-[#0B1424] border border-[#D6A64B]/30 p-4 space-y-3 text-xs">
                <div className="font-bold text-[#F4C65E]">
                  {language === 'ur' ? 'ڈیٹا کا تفصیلی جائزہ' : 'Cloud & Device Data Preview'}
                </div>
                {summary.cloudShop && (
                  <div className="space-y-1 text-[#C7CBD4]">
                    <div>
                      <span className="text-[#8C96A5]">Cloud Shop:</span>{' '}
                      <strong className="text-white">{summary.cloudShop.shopName || '—'}</strong> (
                      {summary.cloudShop.ownerName || '—'})
                    </div>
                    {summary.cloudCustomers.slice(0, 5).map((c) => (
                      <div key={c.id} className="truncate text-[11px] text-[#8C96A5]">
                        • {c.fullName} {c.phone ? `(${c.phone})` : ''}
                      </div>
                    ))}
                    {summary.cloudCustomers.length > 5 && (
                      <div className="text-[11px] text-[#D6A64B]">
                        +{summary.cloudCustomers.length - 5} more customers in cloud
                      </div>
                    )}
                  </div>
                )}
                {!summary.cloudShop && (
                  <p className="text-[#8C96A5]">
                    {t(language, 'noCloudBackupFound')}
                  </p>
                )}
              </div>
            )}

            {/* Continue Offline Without Uploading */}
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={onContinueOffline}
              className="w-full min-h-[44px] px-4 rounded-2xl text-xs font-semibold text-[#C7CBD4] hover:text-white hover:bg-white/5 transition-colors"
            >
              {t(language, 'continueOfflineBtn')}
            </button>
          </section>
        )}

        {/* Safety Backup Reassurance */}
        <footer className="rounded-2xl bg-[#101C30]/70 border border-white/10 p-3.5 flex items-start gap-2.5 text-[11px] text-[#C7CBD4]">
          <ShieldCheck className="h-4 w-4 text-[#F4C65E] shrink-0 mt-0.5" />
          <span>{t(language, 'safetySnapshotNote')}</span>
        </footer>
      </div>
    </div>
  );
};
