import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  Loader2,
  RefreshCw,
  ShieldAlert,
  UploadCloud,
} from 'lucide-react';
import { t } from '../i18n/translations';
import { CloudSyncPhase, Language } from '../types/models';

interface SyncStatusBadgeProps {
  language: Language;
  phase: CloudSyncPhase;
  pendingCount?: number;
  conflictCount?: number;
  compact?: boolean;
  surface?: 'dark' | 'adaptive';
  onClick?: () => void;
}

export const SyncStatusBadge: React.FC<SyncStatusBadgeProps> = ({
  language,
  phase,
  pendingCount = 0,
  conflictCount = 0,
  compact = false,
  surface = 'dark',
  onClick,
}) => {
  const isAdaptive = surface === 'adaptive';

  let label = t(language, 'syncStatusLocalOnly');
  let styleClass = isAdaptive
    ? 'bg-[#0B1424]/[0.04] dark:bg-white/[0.05] text-[#465164] dark:text-[#9BA8BA] border-[#0B1424]/12 dark:border-white/12 hover:border-[#D6A64B]/45'
    : 'bg-[#17263B] text-[#9BA8BA] border-white/12 hover:border-[#D6A64B]/45 hover:text-[#F8F7F3]';
  let Icon: React.ComponentType<{ className?: string }> = CloudOff;
  let spin = false;

  switch (phase) {
    case 'synced':
      label = t(language, 'syncStatusSynced');
      styleClass = isAdaptive
        ? 'bg-emerald-600/10 dark:bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-600/25 dark:border-emerald-400/25'
        : 'bg-emerald-500/12 text-emerald-300 border-emerald-400/25 hover:bg-emerald-500/18';
      Icon = CheckCircle2;
      break;
    case 'syncing':
      label = t(language, 'syncStatusSyncing');
      styleClass = isAdaptive
        ? 'bg-[#D6A64B]/14 text-[#8E651B] dark:text-[#D6A64B] border-[#D6A64B]/35'
        : 'bg-[#D6A64B]/14 text-[#D6A64B] border-[#D6A64B]/35';
      Icon = Loader2;
      spin = true;
      break;
    case 'offline_saved':
      label = compact
        ? language === 'ur'
          ? 'آف لائن محفوظ'
          : 'Offline Saved'
        : t(language, 'syncStatusOfflineSaved');
      styleClass = isAdaptive
        ? 'bg-amber-600/10 dark:bg-amber-500/12 text-amber-800 dark:text-amber-200 border-amber-600/25 dark:border-amber-400/25'
        : 'bg-amber-500/12 text-amber-200 border-amber-400/25 hover:bg-amber-500/18';
      Icon = CloudOff;
      break;
    case 'pending_upload':
      label = `${t(language, 'syncStatusPending')}${pendingCount > 0 ? ` (${pendingCount})` : ''}`;
      styleClass = isAdaptive
        ? 'bg-[#D6A64B]/12 text-[#8E651B] dark:text-[#E2BE74] border-[#D6A64B]/30'
        : 'bg-[#D6A64B]/12 text-[#E2BE74] border-[#D6A64B]/30 hover:bg-[#D6A64B]/18';
      Icon = UploadCloud;
      break;
    case 'failed':
      label = t(language, 'syncStatusFailed');
      styleClass = isAdaptive
        ? 'bg-red-600/10 dark:bg-red-500/12 text-red-700 dark:text-red-300 border-red-600/25 dark:border-red-400/25'
        : 'bg-red-500/12 text-red-300 border-red-400/30 hover:bg-red-500/18';
      Icon = RefreshCw;
      break;
    case 'conflict':
      label = `${t(language, 'syncStatusConflict')}${conflictCount > 0 ? ` (${conflictCount})` : ''}`;
      styleClass = isAdaptive
        ? 'bg-orange-600/10 dark:bg-orange-500/12 text-orange-700 dark:text-orange-200 border-orange-600/25 dark:border-orange-400/30'
        : 'bg-orange-500/15 text-orange-200 border-orange-400/30 hover:bg-orange-500/20';
      Icon = AlertTriangle;
      break;
    case 'awaiting_authorization':
      label = t(language, 'syncStatusSetupRequired');
      styleClass = isAdaptive
        ? 'bg-[#D6A64B]/12 text-[#8E651B] dark:text-[#D6A64B] border-[#D6A64B]/35'
        : 'bg-[#D6A64B]/12 text-[#D6A64B] border-[#D6A64B]/35 hover:bg-[#D6A64B]/18';
      Icon = ShieldAlert;
      break;
    case 'offline_only':
    default:
      break;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${styleClass}`}
      title={label}
    >
      <Icon className={`h-3.5 w-3.5 shrink-0 ${spin ? 'animate-spin' : ''}`} />
      <span className="truncate max-w-[132px] sm:max-w-none">{label}</span>
    </button>
  );
};
