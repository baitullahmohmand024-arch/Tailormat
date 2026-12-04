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

  const handleSyncNowClick = async () => {
    if (actionBusy || syncPhase === 'syncing') return;
    setActionBusy(true);
    try {
      await onSyncNow();
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Account Identity Card */}
      <section className="rounded-2xl bg-[#0B1424] text-[#F8F7F3] border border-white/10 p-5 space-y-4">
        {authUser ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              {authUser.photoUrl ? (
                <img
                  src={authUser.photoUrl}
                  alt={authUser.displayName}
                  referrerPolicy="no-referrer"
                  className="h-13 w-13 rounded-full object-cover border border-[#D6A64B]/50 shrink-0"
                />
              ) : (
                <div className="h-13 w-13 rounded-full bg-[#17263B] border border-[#D6A64B]/35 text-[#D6A64B] font-display text-lg font-semibold flex items-center justify-center shrink-0">
                  {authUser.displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h2 className="font-display text-lg font-semibold text-[#F8F7F3] truncate tracking-tight">
                  {authUser.displayName}
                </h2>
                <p className="text-xs text-[#9BA8BA] truncate">{authUser.email}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{t(language, 'accountStatusConnected')}</span>
                  </span>
                </div>
              </div>
            </div>

            <SyncStatusBadge
              language={language}
              phase={syncPhase}
              pendingCount={pendingCount}
              conflictCount={conflicts.length}
              surface="dark"
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="h-11 w-11 rounded-xl bg-[#17263B] border border-white/10 flex items-center justify-center shrink-0">
                <CloudOff className="h-5 w-5 text-[#D6A64B]" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F8F7F3] tracking-tight">
                  {t(language, 'notSignedIn')}
                </h2>
                <p className="text-xs text-[#9BA8BA] leading-relaxed mt-0.5">
                  {t(language, 'notSignedInDesc')}
                </p>
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-xl bg-red-500/12 border border-red-400/35 p-3 text-xs text-red-200"
              >
                {authError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={authLoading}
                onClick={() => void onSignInGoogle()}
                className="tm-btn-primary w-full min-h-[48px] text-sm"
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
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#17263B] hover:bg-[#1E314C] border border-white/12 hover:border-[#D6A64B]/45 text-[#F8F7F3] font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.985] disabled:opacity-60"
              >
                <Mail className="h-4 w-4 text-[#D6A64B]" />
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

      {accountState.lastError && authUser && (
        <div
          role="alert"
          className="rounded-xl bg-red-500/10 border border-red-500/30 p-3.5 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{accountState.lastError}</span>
        </div>
      )}

      {/* Sync Controls & Metrics */}
      <section className="tm-card divide-y divide-[#0B1424]/8 dark:divide-white/8 overflow-hidden">
        {authUser && (
          <>
            <div className="px-5 py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
                  {t(language, 'cloudSyncToggle')}
                </div>
                <div className="text-xs text-[#647082] dark:text-[#9BA8BA] mt-0.5">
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
                  accountState.cloudSyncEnabled
                    ? 'bg-[#D6A64B]'
                    : 'bg-[#0B1424]/18 dark:bg-white/18'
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

            <div className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <div className="text-[#647082] dark:text-[#9BA8BA]">{t(language, 'lastSyncLabel')}</div>
                <div className="font-medium text-[#0B1424] dark:text-[#F8F7F3] mt-0.5 tabular-nums">
                  {formatTimestamp(accountState.lastSyncAt, t(language, 'neverSynced'))}
                </div>
              </div>
              <div>
                <div className="text-[#647082] dark:text-[#9BA8BA]">{t(language, 'lastBackupLabel')}</div>
                <div className="font-medium text-[#0B1424] dark:text-[#F8F7F3] mt-0.5 tabular-nums">
                  {formatTimestamp(accountState.lastBackupAt, t(language, 'neverSynced'))}
                </div>
              </div>
              <div>
                <div className="text-[#647082] dark:text-[#9BA8BA]">
                  {t(language, 'pendingChangesLabel')}
                </div>
                <div className="font-semibold text-[#0B1424] dark:text-[#D6A64B] mt-0.5 tabular-nums">
                  {pendingCount}
                </div>
              </div>
            </div>

            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={actionBusy || syncPhase === 'syncing'}
                onClick={() => void handleSyncNowClick()}
                className="tm-btn-primary min-h-[44px] px-4 text-xs sm:text-sm"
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
                className="tm-btn-secondary min-h-[44px] px-4 text-xs sm:text-sm"
              >
                <CloudDownload className="h-4 w-4 text-[#D6A64B]" />
                <span>{t(language, 'restoreFromCloudBtn')}</span>
              </button>
            </div>
          </>
        )}

        {/* Device Info Row */}
        <div className="px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-[#515C6E] dark:text-[#9BA8BA]">
            <Smartphone className="h-4 w-4 text-[#D6A64B] shrink-0" />
            <span>{t(language, 'deviceInfoLabel')}</span>
          </div>
          <span className="font-mono text-[11px] text-[#647082] dark:text-[#9BA8BA] truncate">
            {accountState.deviceLabel} ({accountState.deviceId})
          </span>
        </div>
      </section>

      {/* Conflict Resolution Panel */}
      {conflicts.length > 0 && authUser && (
        <section className="tm-card border-orange-500/45 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-orange-700 dark:text-orange-300">
            <AlertTriangle className="h-4.5 w-4.5 shrink-0" />
            <span>
              {t(language, 'conflictResolutionTitle')} ({conflicts.length})
            </span>
          </div>

          <div className="space-y-3">
            {conflicts.map((conflict) => (
              <div key={conflict.id} className="tm-card-subtle p-4 space-y-3">
                <div className="font-semibold text-sm text-[#0B1424] dark:text-[#F8F7F3]">
                  {conflict.title}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#647082] dark:text-[#9BA8BA] tabular-nums">
                  <div>Local updated: {formatTimestamp(conflict.localUpdatedAt, '—')}</div>
                  <div>Cloud updated: {formatTimestamp(conflict.cloudUpdatedAt, '—')}</div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => void onResolveConflict(conflict, 'local')}
                    className="min-h-[40px] rounded-xl bg-[#0B1424] text-[#F8F7F3] text-xs font-semibold hover:opacity-90"
                  >
                    {t(language, 'keepLocalBtn')}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onResolveConflict(conflict, 'cloud')}
                    className="tm-btn-primary min-h-[40px] text-xs"
                  >
                    {t(language, 'keepCloudBtn')}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onResolveConflict(conflict, 'keep_both')}
                    className="tm-btn-secondary min-h-[40px] text-xs"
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
      <section className="tm-card p-5 space-y-4">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#D6A64B] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
              {t(language, 'privacyAccountTitle')}
            </h3>
            <p className="text-xs text-[#515C6E] dark:text-[#9BA8BA] leading-relaxed">
              {t(language, 'privacyAccountDesc')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenLocalBackup}
            className="tm-btn-secondary min-h-[42px] px-4 text-xs"
          >
            {t(language, 'backupData')} (JSON / SQLite)
          </button>

          {authUser && (
            <>
              <button
                type="button"
                onClick={() => setConfirmSignOut(true)}
                className="min-h-[42px] px-4 rounded-xl border border-amber-600/30 dark:border-amber-400/30 text-xs font-medium text-amber-800 dark:text-amber-300 inline-flex items-center gap-1.5 hover:bg-amber-500/10 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t(language, 'signOutBtn')}</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmDeleteCloud(true)}
                className="min-h-[42px] px-4 rounded-xl border border-red-500/30 text-xs font-medium text-red-600 dark:text-red-300 inline-flex items-center gap-1.5 hover:bg-red-500/10 transition-colors"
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
