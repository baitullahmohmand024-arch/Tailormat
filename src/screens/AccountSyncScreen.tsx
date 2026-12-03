import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CloudDownload,
  CloudOff,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { AppPasswordSetupCard } from '../components/auth/AppPasswordSetupCard';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SyncStatusBadge } from '../components/SyncStatusBadge';
import { t } from '../i18n/translations';
import { AuthUserIdentity } from '../services/firebaseAuthService';
import {
  CloudAccountState,
  CloudSyncPhase,
  Language,
  SyncConflict,
} from '../types/models';

interface AccountSyncScreenProps {
  language: Language;
  authUser: AuthUserIdentity | null;
  accountState: CloudAccountState;
  syncPhase: CloudSyncPhase;
  pendingCount: number;
  conflicts: SyncConflict[];
  authLoading: boolean;
  authError: string | null;
  onSignInGoogle: () => Promise<void>;
  onOpenEmailLogin: () => void;
  onUserUpdated?: (user: AuthUserIdentity) => void;
  onToggleCloudSync: (enabled: boolean) => Promise<void>;
  onSyncNow: () => Promise<void>;
  onOpenCloudConnect: () => Promise<void>;
  onResolveConflict: (
    conflict: SyncConflict,
    choice: 'local' | 'cloud' | 'keep_both'
  ) => Promise<void>;
  onSignOut: () => Promise<void>;
  onDeleteCloudBackup: () => Promise<void>;
  onOpenLocalBackup: () => void;
}

const formatTimestamp = (iso: string | null, fallback: string) => {
  if (!iso) return fallback;
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

export const AccountSyncScreen: React.FC<AccountSyncScreenProps> = ({
  language,
  authUser,
  accountState,
  syncPhase,
  pendingCount,
  conflicts,
  authLoading,
  authError,
  onSignInGoogle,
  onOpenEmailLogin,
  onUserUpdated,
  onToggleCloudSync,
  onSyncNow,
  onOpenCloudConnect,
  onResolveConflict,
  onSignOut,
  onDeleteCloudBackup,
  onOpenLocalBackup,
}) => {
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmDeleteCloud, setConfirmDeleteCloud] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const handleSyncNowClick = async () => {
    setStatusFeedback(null);
    setActionBusy(true);
    try {
      await onSyncNow();
      setStatusFeedback(
        language === 'ur' ? 'کلاؤڈ سنک مکمل ہوگیا۔' : 'Cloud sync check completed.'
      );
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Account Identity Card */}
      <section className="rounded-3xl bg-[#0B1424] text-[#F8F7F3] border border-[#D6A64B]/35 p-5 space-y-4 shadow-md">
        {authUser ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              {authUser.photoUrl ? (
                <img
                  src={authUser.photoUrl}
                  alt={authUser.displayName}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-full object-cover border-2 border-[#D6A64B] shrink-0"
                />
              ) : (
                <div className="h-14 w-14 rounded-full bg-[#D6A64B] text-[#0B1424] font-display text-xl font-bold flex items-center justify-center shrink-0">
                  {authUser.displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-white truncate">
                  {authUser.displayName}
                </h2>
                <p className="text-xs text-[#C7CBD4] truncate">{authUser.email}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{t(language, 'accountStatusConnected')}</span>
                  </span>
                </div>
              </div>
            </div>

            <SyncStatusBadge language={language} phase={syncPhase} pendingCount={pendingCount} conflictCount={conflicts.length} />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-[#101C30] border border-white/15 flex items-center justify-center shrink-0">
                  <CloudOff className="h-6 w-6 text-[#D6A64B]" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    {t(language, 'notSignedIn')}
                  </h2>
                  <p className="text-xs text-[#C7CBD4] leading-relaxed">
                    {t(language, 'notSignedInDesc')}
                  </p>
                </div>
              </div>
            </div>

            {authError && (
              <div className="rounded-xl bg-red-500/15 border border-red-400/40 p-3 text-xs text-red-200">
                {authError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={authLoading}
                onClick={() => void onSignInGoogle()}
                className="w-full min-h-[48px] px-4 rounded-2xl bg-gradient-to-b from-[#FFE699] via-[#F4C65E] to-[#C8932E] text-[#061329] font-bold text-sm flex items-center justify-center gap-2 shadow-md disabled:opacity-60"
              >
                {authLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Cloud className="h-4 w-4" />
                )}
                <span>
                  {authLoading ? t(language, 'signingInWithGoogle') : t(language, 'loginWithGoogle')}
                </span>
              </button>

              <button
                type="button"
                disabled={authLoading}
                onClick={onOpenEmailLogin}
                className="w-full min-h-[48px] px-4 rounded-2xl bg-[#101C30] hover:bg-[#162746] border border-[#D6A64B]/60 text-[#F8F7F3] font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                <Mail className="h-4 w-4 text-[#F4C65E]" />
                <span>{t(language, 'emailLogin')}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {authUser && (
        <AppPasswordSetupCard
          language={language}
          user={authUser}
          variant="adaptive"
          onUserUpdated={onUserUpdated}
        />
      )}

      {statusFeedback && (
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-300">
          {statusFeedback}
        </div>
      )}

      {accountState.lastError && authUser && (
        <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-3.5 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{accountState.lastError}</span>
        </div>
      )}

      {/* Sync Controls & Metrics */}
      <section className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 divide-y divide-[#0B1424]/8 dark:divide-white/10 overflow-hidden shadow-sm">
        {authUser && (
          <>
            {/* Cloud Sync Switch */}
            <div className="px-5 py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-[#0B1424] dark:text-white">
                  {t(language, 'cloudSyncToggle')}
                </div>
                <div className="text-xs text-[#8C96A5]">
                  {accountState.cloudSyncEnabled
                    ? language === 'ur'
                      ? 'تبدیلیاں آن لائن ہونے پر خودکار سنک ہوں گی'
                      : 'Changes sync automatically when online'
                    : language === 'ur'
                      ? 'صرف اس ڈیوائس پر محفوظ رہے گا'
                      : 'Paused — changes remain saved locally'}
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
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    accountState.cloudSyncEnabled
                      ? language === 'ur'
                        ? '-translate-x-6'
                        : 'translate-x-6'
                      : language === 'ur'
                        ? '-translate-x-1'
                        : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Metrics rows */}
            <div className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <div className="text-[#8C96A5]">{t(language, 'lastSyncLabel')}</div>
                <div className="font-semibold text-[#0B1424] dark:text-[#F8F7F3] mt-0.5">
                  {formatTimestamp(accountState.lastSyncAt, t(language, 'neverSynced'))}
                </div>
              </div>
              <div>
                <div className="text-[#8C96A5]">{t(language, 'lastBackupLabel')}</div>
                <div className="font-semibold text-[#0B1424] dark:text-[#F8F7F3] mt-0.5">
                  {formatTimestamp(accountState.lastBackupAt, t(language, 'neverSynced'))}
                </div>
              </div>
              <div>
                <div className="text-[#8C96A5]">{t(language, 'pendingChangesLabel')}</div>
                <div className="font-bold text-[#0B1424] dark:text-[#F4C65E] mt-0.5 tabular-nums">
                  {pendingCount}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={actionBusy || syncPhase === 'syncing'}
                onClick={() => void handleSyncNowClick()}
                className="min-h-[46px] px-4 rounded-2xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${actionBusy || syncPhase === 'syncing' ? 'animate-spin' : ''}`}
                />
                <span>
                  {!accountState.initialBackupAuthorized
                    ? t(language, 'syncStatusSetupRequired')
                    : t(language, 'syncNow')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => void onOpenCloudConnect()}
                className="min-h-[46px] px-4 rounded-2xl border border-[#0B1424]/15 dark:border-white/15 hover:border-[#D6A64B] text-[#0B1424] dark:text-[#F8F7F3] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <CloudDownload className="h-4 w-4 text-[#D6A64B]" />
                <span>{t(language, 'restoreFromCloudBtn')}</span>
              </button>
            </div>
          </>
        )}

        {/* Device Info Row */}
        <div className="px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-[#4B5565] dark:text-[#CBD2DC]">
            <Smartphone className="h-4 w-4 text-[#D6A64B]" />
            <span>{t(language, 'deviceInfoLabel')}</span>
          </div>
          <span className="font-mono text-[11px] text-[#8C96A5]">
            {accountState.deviceLabel} ({accountState.deviceId})
          </span>
        </div>
      </section>

      {/* Conflict Resolution Panel */}
      {conflicts.length > 0 && authUser && (
        <section className="rounded-3xl bg-white dark:bg-[#101C30] border-2 border-orange-500/50 p-5 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-orange-600 dark:text-orange-300">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>
              {t(language, 'conflictResolutionTitle')} ({conflicts.length})
            </span>
          </div>

          <div className="space-y-3">
            {conflicts.map((conflict) => (
              <div
                key={conflict.id}
                className="rounded-2xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/10 dark:border-white/10 p-4 space-y-3"
              >
                <div className="font-bold text-sm text-[#0B1424] dark:text-white">
                  {conflict.title}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#8C96A5]">
                  <div>
                    Local updated: {formatTimestamp(conflict.localUpdatedAt, '—')}
                  </div>
                  <div>
                    Cloud updated: {formatTimestamp(conflict.cloudUpdatedAt, '—')}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => void onResolveConflict(conflict, 'local')}
                    className="min-h-[40px] rounded-xl bg-[#0B1424] text-white text-xs font-semibold hover:opacity-90"
                  >
                    {t(language, 'keepLocalBtn')}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onResolveConflict(conflict, 'cloud')}
                    className="min-h-[40px] rounded-xl bg-[#D6A64B] text-[#0B1424] text-xs font-bold hover:bg-[#E7C170]"
                  >
                    {t(language, 'keepCloudBtn')}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onResolveConflict(conflict, 'keep_both')}
                    className="min-h-[40px] rounded-xl border border-[#0B1424]/15 dark:border-white/15 text-[#0B1424] dark:text-white text-xs font-semibold hover:border-[#D6A64B]"
                  >
                    {t(language, 'keepBothBtn')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Privacy, Sign Out & Deletion Controls */}
      <section className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-5 space-y-4 shadow-sm">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#D6A64B] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[#0B1424] dark:text-white">
              {t(language, 'privacyAccountTitle')}
            </h3>
            <p className="text-xs text-[#4B5565] dark:text-[#CBD2DC] leading-relaxed">
              {t(language, 'privacyAccountDesc')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onOpenLocalBackup}
            className="min-h-[42px] px-4 rounded-xl border border-[#0B1424]/15 dark:border-white/15 text-xs font-semibold text-[#0B1424] dark:text-[#F8F7F3] hover:border-[#D6A64B]"
          >
            {t(language, 'backupData')} (JSON / SQLite)
          </button>

          {authUser && (
            <>
              <button
                type="button"
                onClick={() => setConfirmSignOut(true)}
                className="min-h-[42px] px-4 rounded-xl border border-amber-500/40 text-xs font-semibold text-amber-700 dark:text-amber-300 inline-flex items-center gap-1.5 hover:bg-amber-500/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t(language, 'signOutBtn')}</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmDeleteCloud(true)}
                className="min-h-[42px] px-4 rounded-xl border border-red-500/35 text-xs font-semibold text-red-600 dark:text-red-300 inline-flex items-center gap-1.5 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t(language, 'deleteCloudDataBtn')}</span>
              </button>
            </>
          )}
        </div>
      </section>

      <ConfirmDialog
        open={confirmSignOut}
        title={t(language, 'signOutConfirmTitle')}
        message={t(language, 'signOutConfirmBody')}
        confirmLabel={t(language, 'signOutBtn')}
        cancelLabel={t(language, 'cancel')}
        onConfirm={() => {
          setConfirmSignOut(false);
          void onSignOut();
        }}
        onCancel={() => setConfirmSignOut(false)}
      />

      <ConfirmDialog
        open={confirmDeleteCloud}
        title={t(language, 'deleteCloudConfirmTitle')}
        message={t(language, 'deleteCloudConfirmBody')}
        confirmLabel={t(language, 'delete')}
        cancelLabel={t(language, 'cancel')}
        destructive
        onConfirm={() => {
          setConfirmDeleteCloud(false);
          void onDeleteCloudBackup();
        }}
        onCancel={() => setConfirmDeleteCloud(false)}
      />
    </div>
  );
};
