import React, { useMemo, useState } from 'react';
import {
  Ban,
  CalendarClock,
  CheckCircle2,
  Clock,
  MessageSquare,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { SmsSubNav } from '../components/SmsSubNav';
import { t } from '../i18n/translations';
import { Language, ScreenName, SmsRecipientRecord } from '../types/models';

interface SmsHistoryScreenProps {
  language: Language;
  recipients: SmsRecipientRecord[];
  onRetryRecipient: (recipientId: string) => Promise<void>;
  onNavigate: (screen: ScreenName) => void;
}

type HistoryFilter = 'all' | 'sent' | 'failed' | 'scheduled';

export const SmsHistoryScreen: React.FC<SmsHistoryScreenProps> = ({
  language,
  recipients,
  onRetryRecipient,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const sent = recipients.filter(
      (r) => r.status === 'sent_to_carrier' || r.status === 'delivered'
    ).length;
    const failed = recipients.filter((r) => r.status === 'failed').length;
    const scheduled = recipients.filter(
      (r) => r.batchMode === 'scheduled' && r.status === 'pending'
    ).length;
    return {
      all: recipients.length,
      sent,
      failed,
      scheduled,
    };
  }, [recipients]);

  const filtered = useMemo(() => {
    if (filter === 'sent') {
      return recipients.filter(
        (r) => r.status === 'sent_to_carrier' || r.status === 'delivered'
      );
    }
    if (filter === 'failed') {
      return recipients.filter((r) => r.status === 'failed');
    }
    if (filter === 'scheduled') {
      return recipients.filter((r) => r.batchMode === 'scheduled' && r.status === 'pending');
    }
    return recipients;
  }, [recipients, filter]);

  const statusMeta = (r: SmsRecipientRecord) => {
    switch (r.status) {
      case 'delivered':
        return {
          label: t(language, 'smsStatusDelivered'),
          color: 'text-emerald-600 dark:text-emerald-400',
          icon: CheckCircle2,
        };
      case 'sent_to_carrier':
        return {
          label: t(language, 'smsStatusSentToCarrier'),
          color: 'text-emerald-600 dark:text-emerald-400',
          icon: CheckCircle2,
        };
      case 'failed':
        return {
          label: t(language, 'smsStatusFailed'),
          color: 'text-red-600 dark:text-red-400',
          icon: XCircle,
        };
      case 'cancelled':
        return {
          label: t(language, 'smsStatusCancelled'),
          color: 'text-[#8C96A5]',
          icon: Ban,
        };
      case 'pending':
        return {
          label:
            r.batchMode === 'scheduled'
              ? t(language, 'smsFilterScheduled')
              : t(language, 'smsStatusPending'),
          color: 'text-[#B8872E] dark:text-[#D6A64B]',
          icon: CalendarClock,
        };
      case 'sending':
        return {
          label: t(language, 'smsStatusSending'),
          color: 'text-[#B8872E] dark:text-[#D6A64B]',
          icon: Clock,
        };
    }
  };

  const filterTabs: Array<{ id: HistoryFilter; label: string; count: number }> = [
    { id: 'all', label: t(language, 'smsFilterAll'), count: counts.all },
    { id: 'sent', label: t(language, 'smsFilterSent'), count: counts.sent },
    { id: 'failed', label: t(language, 'smsFilterFailed'), count: counts.failed },
    { id: 'scheduled', label: t(language, 'smsFilterScheduled'), count: counts.scheduled },
  ];

  return (
    <div className="space-y-4">
      <SmsSubNav
        language={language}
        activeScreen="sms_history"
        onNavigate={onNavigate}
        historyCount={counts.all}
      />

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filterTabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors tabular-nums ${
                active
                  ? 'bg-[#D6A64B] text-[#0B1424]'
                  : 'bg-white dark:bg-[#101C30] text-[#0B1424] dark:text-[#CBD2DC] border border-[#0B1424]/12 dark:border-white/15'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* Records List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/10 p-8 text-center space-y-2">
          <MessageSquare className="h-9 w-9 text-[#D6A64B] mx-auto" />
          <h3 className="text-base font-bold text-[#0B1424] dark:text-[#F8F7F3]">
            {t(language, 'smsNoHistory')}
          </h3>
          <p className="text-xs text-[#8C96A5] max-w-sm mx-auto">{t(language, 'smsNoHistorySub')}</p>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/10 divide-y divide-[#0B1424]/8 dark:divide-white/10 shadow-sm">
          {filtered.map((item) => {
            const meta = statusMeta(item);
            const StatusIcon = meta.icon;
            const dateDisplay =
              item.batchMode === 'scheduled' && item.status === 'pending' && item.batchScheduledAt
                ? new Date(item.batchScheduledAt).toLocaleString([], {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : new Date(item.updatedAt).toLocaleString([], {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

            return (
              <div key={item.id} className="p-4 flex flex-col gap-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-[#0B1424] text-[#D6A64B] flex items-center justify-center font-bold text-sm shrink-0">
                      {item.customerName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0B1424] dark:text-[#F8F7F3] truncate">
                        {item.customerName}
                      </div>
                      <div className="text-xs text-[#8C96A5] tabular-nums truncate">
                        {item.phoneNumber}
                        {item.simLabel ? ` · ${item.simLabel}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="text-end shrink-0">
                    <div className={`inline-flex items-center gap-1 text-xs font-bold ${meta.color}`}>
                      <StatusIcon className="h-3.5 w-3.5" />
                      <span>{meta.label}</span>
                    </div>
                    <div className="text-[11px] text-[#8C96A5] tabular-nums mt-0.5">
                      {dateDisplay}
                    </div>
                  </div>
                </div>

                {item.batchMessage && (
                  <p
                    className="text-xs text-[#4B5565] dark:text-[#CBD2DC] line-clamp-2 ps-13"
                    dir="auto"
                  >
                    {item.batchMessage}
                  </p>
                )}

                {item.status === 'failed' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 ps-13 pt-1">
                    <span className="text-[11px] text-red-600 dark:text-red-400">
                      {item.errorMessage || item.errorCode || t(language, 'smsStatusFailed')}
                    </span>
                    <button
                      type="button"
                      disabled={retryingId === item.id}
                      onClick={async () => {
                        setRetryingId(item.id);
                        try {
                          await onRetryRecipient(item.id);
                        } finally {
                          setRetryingId(null);
                        }
                      }}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${retryingId === item.id ? 'animate-spin' : ''}`}
                      />
                      <span>
                        {retryingId === item.id
                          ? t(language, 'smsRetrying')
                          : t(language, 'smsRetry')}
                      </span>
                    </button>
                  </div>
                )}

                {item.batchMode === 'scheduled' && item.status === 'pending' && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate('sms_schedule')}
                      className="min-h-[36px] px-3 rounded-xl border border-[#0B1424]/15 dark:border-white/15 text-xs font-semibold text-[#0B1424] dark:text-[#F8F7F3] hover:border-[#D6A64B]"
                    >
                      {t(language, 'smsEditSchedule')} / {t(language, 'smsCancelSchedule')}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
