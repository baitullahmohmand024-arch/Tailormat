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
  Sparkles,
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
      className="min-h-screen bg-[#061329] text-[#F8F7F3] px-4 py-6 sm:py-10 pt-safe pb-safe"
      style={{
        backgroundImage:
          'radial-gradient(ellipse at top center, rgba(244, 198, 94, 0.14) 0%, rgba(6, 19, 41, 0) 55%)',
      }}
    >
      <div className="max-w-lg mx-auto space-y-5">
        {/* Luxury Atelier Header */}
        <header className="text-center space-y-2.5 pt-1">
          <div className="flex justify-center">
            <BrandMark size={54} />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F4C65E] leading-tight">
            {mode === 'account_setup'
              ? t(language, 'accountSetupTitle')
              : t(language, 'syncChoiceTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#C7CBD4] max-w-md mx-auto leading-relaxed">
            {mode === 'account_setup'
              ? t(language, 'accountSetupSubtitle')
              : t(language, 'syncChoiceSubtitle')}
          </p>
        </header>

        {/* Connected Google Identity Card */}
        <section className="rounded-[22px] bg-[#0B1934] border border-[#F4C65E]/40 p-4 flex items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3 min-w-0">
            {user.photoUrl ? (
              <img
                src={user.photoUrl}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full object-cover border-2 border-[#F4C65E] shrink-0"
              />
            ) : (
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#FFE8A3] to-[#D49D35] text-[#061329] font-bold flex items-center justify-center text-lg shrink-0">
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

        {/* Mode 1: Clean App Password Setup After Google Sign-In */}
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
              className={`w-full min-h-[54px] px-4 rounded-2xl flex items-center justify-between gap-3 font-bold text-sm sm:text-[15px] active:scale-[0.985] transition-transform ${
                passwordSaved
                  ? 'bg-gradient-to-r from-[#FFE8A3] via-[#F4C65E] to-[#D49D35] text-[#061329] shadow-[0_12px_28px_rgba(244,198,94,0.28)] border border-[#FFF4CC]/80'
                  : 'bg-[#0E203F] hover:bg-[#142A50] text-[#F8F7F3] border border-[#F4C65E]/55'
              }`}
            >
              <span
                className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                  passwordSaved
                    ? 'bg-[#061329] text-[#F4C65E]'
                    : 'bg-[#F4C65E]/15 text-[#F4C65E]'
                }`}
              >
                <Sparkles className="h-4.5 w-4.5" />
              </span>
              <span className="flex-1 text-center">
                {passwordSaved ? t(language, 'continueToStudioBtn') : t(language, 'skipForNowBtn')}
              </span>
              <span
                className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                  passwordSaved ? 'bg-[#061329]/12' : 'bg-white/10'
                }`}
              >
                <ForwardArrow className="h-4 w-4 stroke-[2.5]" />
              </span>
            </button>
          </>
        )}

        {/* Mode 2: Two-Device Data Conflict or Manual Cloud Restore */}
        {mode === 'sync_choice' && (
          <>
            {inspecting ? (
              <section className="rounded-3xl bg-[#0B1934] border border-white/10 p-8 text-center space-y-3">
                <Loader2 className="h-8 w-8 text-[#F4C65E] animate-spin mx-auto" />
                <p className="text-sm text-[#C7CBD4]">
                  {language === 'ur'
                    ? 'آپ کا اسٹوڈیو ڈیٹا چیک کیا جا رہا ہے...'
                    : 'Checking your studio records...'}
                </p>
              </section>
            ) : (
              <section className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#0B1934] border border-white/12 p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F4C65E]">
                    <Smartphone className="h-3.5 w-3.5 shrink-0" />
                    <span>{language === 'ur' ? 'یہ فون' : 'This Phone'}</span>
                  </div>
                  <div className="text-sm font-bold text-white tabular-nums">
                    {summary?.localCustomerCount ?? 0} {t(language, 'customersWord')}
                  </div>
                  <div className="text-[11px] text-[#8C96A5] tabular-nums">
                    {summary?.localMeasurementCount ?? 0} {t(language, 'measurements')}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#0B1934] border border-[#F4C65E]/35 p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F4C65E]">
                    <Cloud className="h-3.5 w-3.5 shrink-0" />
                    <span>{language === 'ur' ? 'آپ کا اکاؤنٹ' : 'Your Account'}</span>
                  </div>
                  {hasCloudData ? (
                    <>
                      <div className="text-sm font-bold text-[#F4C65E] tabular-nums">
                        {summary?.cloudCustomers.length ?? 0} {t(language, 'customersWord')}
                      </div>
                      <div className="text-[11px] text-[#C7CBD4] truncate">
                        {summary?.cloudShop?.shopName || t(language, 'configuredWord')}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-[#8C96A5]">
                      {language === 'ur' ? 'کوئی ریکارڈ نہیں' : 'No saved records'}
                    </div>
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
                      {language === 'ur' ? 'دوبارہ چیک کریں' : 'Retry'}
                    </button>
                  )}
                </div>
              </div>
            ) : null}

            {!inspecting && (
              <section className="space-y-3">
                {hasCloudData && hasLocalData && (
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => void runAction('merge', onMergeBoth)}
                    className="w-full p-4 rounded-2xl bg-gradient-to-r from-[#FFE8A3] via-[#F4C65E] to-[#D49D35] text-[#061329] flex items-center gap-3.5 text-start shadow-lg active:scale-[0.985] transition-transform disabled:opacity-55"
                  >
                    <span className="h-10 w-10 rounded-xl bg-[#061329] text-[#F4C65E] flex items-center justify-center shrink-0">
                      {busyAction === 'merge' ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <GitMerge className="h-5 w-5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-sm sm:text-base">
                        {t(language, 'mergeBothBtn')}
                      </div>
                      <p className="text-xs text-[#061329]/80 mt-0.5 leading-snug">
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
                    className="w-full p-4 rounded-2xl bg-[#0B1934] hover:bg-[#112448] border border-[#F4C65E]/65 text-[#F8F7F3] flex items-center gap-3.5 text-start active:scale-[0.985] transition-transform disabled:opacity-55"
                  >
                    <span className="h-10 w-10 rounded-xl bg-[#F4C65E]/18 text-[#F4C65E] flex items-center justify-center shrink-0">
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
                      <p className="text-xs text-[#C7CBD4] mt-0.5 leading-snug">
                        {t(language, 'restoreCloudDesc')}
                      </p>
                    </div>
                  </button>
                )}

                <button
                  type="button"
                  disabled={Boolean(busyAction) || summary?.inspectedOffline}
                  onClick={() => void runAction('backup', onBackupLocalToCloud)}
                  className="w-full p-4 rounded-2xl bg-[#0B1934] hover:bg-[#112448] border border-white/15 hover:border-[#F4C65E]/50 text-[#F8F7F3] flex items-center gap-3.5 text-start active:scale-[0.985] transition-transform disabled:opacity-55"
                >
                  <span className="h-10 w-10 rounded-xl bg-white/10 text-[#F4C65E] flex items-center justify-center shrink-0">
                    {busyAction === 'backup' ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <CloudUpload className="h-5 w-5" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm sm:text-base text-white">
                      {hasLocalData
                        ? t(language, 'backupLocalToCloudBtn')
                        : language === 'ur'
                          ? 'اس ڈیوائس کا اسٹوڈیو منسلک کریں'
                          : 'Use This Phone & Connect'}
                    </div>
                    <p className="text-xs text-[#C7CBD4] mt-0.5 leading-snug">
                      {t(language, 'backupLocalToCloudDesc')}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  onClick={onContinueToStudio}
                  className="w-full min-h-[46px] px-4 rounded-2xl text-xs font-semibold text-[#C7CBD4] hover:text-white hover:bg-white/5 transition-colors"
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
