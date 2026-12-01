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
  onClick?: () => void;
}

export const SyncStatusBadge: React.FC<SyncStatusBadgeProps> = ({
  language,
  phase,
  pendingCount = 0,
  conflictCount = 0,
  compact = false,
  onClick,
}) => {
  let label = t(language, 'syncStatusLocalOnly');
  let styleClass =
    'bg-white/8 text-[#C7CBD4] border-white/15 hover:border-[#D6A64B]/50';
  let Icon: React.ComponentType<{ className?: string }> = CloudOff;
  let spin = false;

  switch (phase) {
    case 'synced':
      label = t(language, 'syncStatusSynced');
      styleClass =
        'bg-emerald-500/15 text-emerald-300 border-emerald-400/35 hover:bg-emerald-500/20';
      Icon = CheckCircle2;
      break;
    case 'syncing':
      label = t(language, 'syncStatusSyncing');
      styleClass =
        'bg-[#D6A64B]/20 text-[#F4C65E] border-[#F4C65E]/50';
      Icon = Loader2;
      spin = true;
      break;
    case 'offline_saved':
      label = compact
        ? language === 'ur'
          ? 'آف لائن محفوظ'
          : 'Offline Saved'
        : t(language, 'syncStatusOfflineSaved');
      styleClass =
        'bg-amber-500/15 text-amber-200 border-amber-400/35 hover:bg-amber-500/20';
      Icon = CloudOff;
      break;
    case 'pending_upload':
      label = `${t(language, 'syncStatusPending')}${pendingCount > 0 ? ` (${pendingCount})` : ''}`;
      styleClass =
        'bg-amber-500/15 text-[#F4C65E] border-[#D6A64B]/45 hover:bg-amber-500/20';
      Icon = UploadCloud;
      break;
    case 'failed':
      label = t(language, 'syncStatusFailed');
      styleClass =
        'bg-red-500/15 text-red-300 border-red-400/40 hover:bg-red-500/20';
      Icon = RefreshCw;
      break;
    case 'conflict':
      label = `${t(language, 'syncStatusConflict')}${conflictCount > 0 ? ` (${conflictCount})` : ''}`;
      styleClass =
        'bg-orange-500/20 text-orange-200 border-orange-400/50 hover:bg-orange-500/25';
      Icon = AlertTriangle;
      break;
    case 'awaiting_authorization':
      label = t(language, 'syncStatusSetupRequired');
      styleClass =
        'bg-[#D6A64B]/15 text-[#F4C65E] border-[#D6A64B]/45 hover:bg-[#D6A64B]/25';
      Icon = ShieldAlert;
      break;
    case 'offline_only':
    default:
      label = t(language, 'syncStatusLocalOnly');
      styleClass =
        'bg-white/8 text-[#C7CBD4] border-white/15 hover:border-[#D6A64B]/50';
      Icon = CloudOff;
      break;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[34px] px-2.5 py-1 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${styleClass}`}
      title={label}
    >
      <Icon className={`h-3.5 w-3.5 shrink-0 ${spin ? 'animate-spin' : ''}`} />
      <span className="truncate max-w-[140px] sm:max-w-none">{label}</span>
    </button>
  );
};
