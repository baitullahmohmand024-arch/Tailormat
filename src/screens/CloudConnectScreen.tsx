import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cloud,
  CloudDownload,
  CloudUpload,
  GitMerge,
  Loader2,
  Smartphone,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { AppPasswordSetupCard } from '../components/auth/AppPasswordSetupCard';
import { isRtl, t } from '../i18n/translations';
import { AuthUserIdentity } from '../services/firebaseAuthService';
import { CloudInspectSummary, Language } from '../types/models';

interface CloudConnectScreenProps {
  mode: 'account_setup' | 'sync_choice';
  language: Language;
  user: AuthUserIdentity;
  summary: CloudInspectSummary | null;
  inspecting: boolean;
  onUserUpdated?: (user: AuthUserIdentity) => void;
  onRefreshInspect: () => Promise<void>;
  onBackupLocalToCloud: () => Promise<void>;
  onRestoreCloudData: () => Promise<void>;
  onMergeBoth: () => Promise<void>;
  onContinueToStudio: () => void;
}

export const CloudConnectScreen: React.FC<CloudConnectScreenProps> = ({
  mode,
  language,
  user,
  summary,
  inspecting,
  onUserUpdated,
  onRefreshInspect,
  onBackupLocalToCloud,
  onRestoreCloudData,
  onMergeBoth,
  onContinueToStudio,
}) => {
  const rtl = isRtl(language);
  const ForwardArrow = rtl ? ArrowLeft : ArrowRight;
  const [busyAction, setBusyAction] = useState<'backup' | 'restore' | 'merge' | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [passwordSaved, setPasswordSaved] = useState(user.hasPasswordProvider);

  const hasLocalData = Boolean(
    summary &&
      (summary.localShopConfigured ||
        summary.localCustomerCount > 0 ||
        summary.localMeasurementCount > 0)
  );
  const hasCloudData = Boolean(summary?.cloudExists);

  const runAction = async (kind: 'backup' | 'restore' | 'merge', fn: () => Promise<void>) => {
    if (busyAction) return;
    setActionError(null);
    setBusyAction(kind);
    try {
      await fn();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Could not sync studio data. Please try again.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#0B1424] text-[#F8F7F3] px-4 py-8 sm:py-12 pt-safe pb-safe"
    >
      <div className="tm-screen-enter max-w-lg mx-auto space-y-5">
        {/* Header */}
        <header className="text-center space-y-2.5">
          <div className="flex justify-center">
            <BrandMark size={48} />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F8F7F3] tracking-tight leading-tight">
            {mode === 'account_setup'
              ? t(language, 'accountSetupTitle')
              : t(language, 'syncChoiceTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#9BA8BA] max-w-md mx-auto leading-relaxed">
            {mode === 'account_setup'
              ? t(language, 'accountSetupSubtitle')
              : t(language, 'syncChoiceSubtitle')}
          </p>
        </header>

        {/* Connected Account Identity Card */}
        <section className="tm-card-dark p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {user.photoUrl ? (
              <img
                src={user.photoUrl}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-full object-cover border border-[#D6A64B]/50 shrink-0"
              />
            ) : (
              <div className="h-11 w-11 rounded-full bg-[#17263B] border border-[#D6A64B]/40 text-[#D6A64B] font-semibold flex items-center justify-center text-base shrink-0">
                {user.displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="font-semibold text-sm text-[#F8F7F3] truncate">{user.displayName}</div>
              <div className="text-xs text-[#9BA8BA] truncate">{user.email}</div>
            </div>
          </div>

          <span className="text-emerald-300 text-[11px] font-medium inline-flex items-center gap-1 shrink-0">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{t(language, 'accountStatusConnected')}</span>
          </span>
        </section>

        {/* Mode 1: Optional App Password Setup After Google Sign-In */}
        {mode === 'account_setup' && (
          <>
            <AppPasswordSetupCard
              language={language}
              user={user}
              variant="dark"
              onUserUpdated={onUserUpdated}
              onSaved={() => setPasswordSaved(true)}
            />

            <button
              type="button"
              onClick={onContinueToStudio}
              className={`w-full min-h-[50px] px-5 rounded-xl flex items-center justify-center gap-2 font-semibold text-sm active:scale-[0.985] transition ${
                passwordSaved
                  ? 'bg-[#D6A64B] hover:bg-[#E0B55E] text-[#0B1424]'
                  : 'bg-[#17263B] hover:bg-[#1E314C] text-[#F8F7F3] border border-white/12 hover:border-[#D6A64B]/45'
              }`}
            >
              <span>
                {passwordSaved ? t(language, 'continueToStudioBtn') : t(language, 'skipForNowBtn')}
              </span>
              <ForwardArrow className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Mode 2: Two-Device Data Conflict or Manual Cloud Restore */}
        {mode === 'sync_choice' && (
          <>
            {inspecting ? (
              <section className="tm-card-dark p-8 text-center space-y-3">
                <Loader2 className="h-7 w-7 text-[#D6A64B] animate-spin mx-auto" />
                <p className="text-sm text-[#9BA8BA]">
                  {language === 'ur'
                    ? 'آپ کا اسٹوڈیو ڈیٹا چیک کیا جا رہا ہے...'
                    : 'Checking your studio records...'}
                </p>
              </section>
            ) : (
              <section className="grid grid-cols-2 gap-3">
                <div className="tm-card-dark p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#9BA8BA]">
                    <Smartphone className="h-3.5 w-3.5 text-[#D6A64B] shrink-0" />
                    <span>{language === 'ur' ? 'یہ فون' : 'This Device'}</span>
                  </div>
                  <div className="text-base font-semibold text-[#F8F7F3] tabular-nums">
                    {summary?.localCustomerCount ?? 0} {t(language, 'customersWord')}
                  </div>
                  <div className="text-xs text-[#9BA8BA] tabular-nums">
                    {summary?.localMeasurementCount ?? 0} {t(language, 'measurements')}
                  </div>
                </div>

                <div className="tm-card-dark p-4 space-y-1.5 border-[#D6A64B]/25">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#D6A64B]">
                    <Cloud className="h-3.5 w-3.5 shrink-0" />
                    <span>{language === 'ur' ? 'کلاؤڈ بیک اپ' : 'Cloud Backup'}</span>
                  </div>
                  {hasCloudData ? (
                    <>
                      <div className="text-base font-semibold text-[#F8F7F3] tabular-nums">
                        {summary?.cloudCustomers.length ?? 0} {t(language, 'customersWord')}
                      </div>
                      <div className="text-xs text-[#9BA8BA] truncate">
                        {summary?.cloudShop?.shopName || t(language, 'configuredWord')}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-[#9BA8BA] pt-1">
                      {language === 'ur' ? 'کوئی ریکارڈ نہیں' : 'No saved backup'}
                    </div>
                  )}
                </div>
              </section>
            )}

            {(summary?.errorMessage && !summary.inspectedOffline) || actionError ? (
              <div
                role="alert"
                className="rounded-xl bg-red-500/12 border border-red-400/35 p-3.5 flex items-start gap-2.5 text-xs text-red-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-300" />
                <div className="flex-1 space-y-1">
                  <p>{actionError || summary?.errorMessage}</p>
                  {summary?.errorMessage && (
                    <button
                      type="button"
                      onClick={() => void onRefreshInspect()}
                      className="text-[#D6A64B] font-semibold underline"
                    >
                      {language === 'ur' ? 'دوبارہ چیک کریں' : 'Retry'}
                    </button>
                  )}
                </div>
              </div>
            ) : null}

            {!inspecting && (
              <section className="space-y-2.5">
                {hasCloudData && hasLocalData && (
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => void runAction('merge', onMergeBoth)}
                    className="w-full p-4 rounded-xl bg-[#D6A64B] hover:bg-[#E0B55E] text-[#0B1424] flex items-center gap-3.5 text-start active:scale-[0.985] transition disabled:opacity-55"
                  >
                    <span className="h-9 w-9 rounded-lg bg-[#0B1424]/12 flex items-center justify-center shrink-0">
                      {busyAction === 'merge' ? (
                        <Loader2 className="h-4.5 w-4.5 animate-spin" />
                      ) : (
                        <GitMerge className="h-4.5 w-4.5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm sm:text-[15px]">
                        {t(language, 'mergeBothBtn')}
                      </div>
                      <p className="text-xs text-[#0B1424]/75 mt-0.5 leading-snug">
                        {t(language, 'mergeBothDesc')}
                      </p>
                    </div>
                  </button>
                )}

                {hasCloudData && (
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => void runAction('restore', onRestoreCloudData)}
                    className="w-full p-4 rounded-xl bg-[#101C30] hover:bg-[#17263B] border border-[#D6A64B]/40 text-[#F8F7F3] flex items-center gap-3.5 text-start active:scale-[0.985] transition disabled:opacity-55"
                  >
                    <span className="h-9 w-9 rounded-lg bg-[#17263B] border border-white/10 text-[#D6A64B] flex items-center justify-center shrink-0">
                      {busyAction === 'restore' ? (
                        <Loader2 className="h-4.5 w-4.5 animate-spin" />
                      ) : (
                        <CloudDownload className="h-4.5 w-4.5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm sm:text-[15px] text-[#F8F7F3]">
                        {t(language, 'restoreCloudBtn')}
                      </div>
                      <p className="text-xs text-[#9BA8BA] mt-0.5 leading-snug">
                        {t(language, 'restoreCloudDesc')}
                      </p>
                    </div>
                  </button>
                )}

                <button
                  type="button"
                  disabled={Boolean(busyAction) || summary?.inspectedOffline}
                  onClick={() => void runAction('backup', onBackupLocalToCloud)}
                  className="w-full p-4 rounded-xl bg-[#101C30] hover:bg-[#17263B] border border-white/12 hover:border-[#D6A64B]/40 text-[#F8F7F3] flex items-center gap-3.5 text-start active:scale-[0.985] transition disabled:opacity-55"
                >
                  <span className="h-9 w-9 rounded-lg bg-[#17263B] border border-white/10 text-[#D6A64B] flex items-center justify-center shrink-0">
                    {busyAction === 'backup' ? (
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    ) : (
                      <CloudUpload className="h-4.5 w-4.5" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm sm:text-[15px] text-[#F8F7F3]">
                      {hasLocalData
                        ? t(language, 'backupLocalToCloudBtn')
                        : language === 'ur'
                          ? 'اس ڈیوائس کا اسٹوڈیو منسلک کریں'
                          : 'Use This Device & Connect'}
                    </div>
                    <p className="text-xs text-[#9BA8BA] mt-0.5 leading-snug">
                      {t(language, 'backupLocalToCloudDesc')}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  onClick={onContinueToStudio}
                  className="w-full min-h-[44px] px-4 rounded-xl text-xs font-medium text-[#9BA8BA] hover:text-[#F8F7F3] hover:bg-white/5 transition-colors"
                >
                  {t(language, 'continueToStudioBtn')}
                </button>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};
