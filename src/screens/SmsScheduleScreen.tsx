import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlarmClock,
  Calendar,
  CalendarClock,
  Clock,
  Edit3,
  Info,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SmsComposerSection } from '../components/SmsComposerSection';
import { SmsSubNav } from '../components/SmsSubNav';
import { t } from '../i18n/translations';
import {
  Customer,
  Language,
  ScreenName,
  SimCardInfo,
  SmsBatchRecord,
  SmsPermissionsSnapshot,
  SmsRecipientRecord,
  SmsTemplate,
} from '../types/models';
import { validateCustomerPhone } from '../utils/smsUtils';

interface SmsScheduleScreenProps {
  language: Language;
  message: string;
  onChangeMessage: (msg: string) => void;
  customers: Customer[];
  selectedCustomerIds: string[];
  onChangeSelectedIds: (ids: string[]) => void;
  templates: SmsTemplate[];
  onSaveTemplate: (title: string, body: string) => Promise<void>;
  onDeleteTemplate: (id: string) => Promise<void>;
  sims: SimCardInfo[];
  selectedSubscriptionId: number;
  onChangeSubscriptionId: (subId: number) => void;
  airplaneMode: boolean;
  hasActiveSim: boolean;
  isAndroidNative: boolean;
  permissions: SmsPermissionsSnapshot;
  onRequestPermissions: () => Promise<SmsPermissionsSnapshot>;
  onOpenExactAlarmSettings: () => Promise<void>;
  scheduledBatches: Array<SmsBatchRecord & { recipients: SmsRecipientRecord[] }>;
  onScheduleBatch: (payload: {
    editingBatchId?: string;
    message: string;
    subscriptionId: number;
    simLabel: string;
    scheduledAtIso: string;
    scheduledAtEpochMs: number;
    recipients: Array<{ customerId: string; customerName: string; phoneNumber: string }>;
  }) => Promise<void>;
  onCancelScheduledBatch: (batchId: string) => Promise<void>;
  historyCount: number;
  onNavigate: (screen: ScreenName) => void;
}

function getDefaultScheduleDate(): string {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDefaultScheduleTime(): string {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export const SmsScheduleScreen: React.FC<SmsScheduleScreenProps> = ({
  language,
  message,
  onChangeMessage,
  customers,
  selectedCustomerIds,
  onChangeSelectedIds,
  templates,
  onSaveTemplate,
  onDeleteTemplate,
  sims,
  selectedSubscriptionId,
  onChangeSubscriptionId,
  airplaneMode,
  hasActiveSim,
  isAndroidNative,
  permissions,
  onRequestPermissions,
  onOpenExactAlarmSettings,
  scheduledBatches,
  onScheduleBatch,
  onCancelScheduledBatch,
  historyCount,
  onNavigate,
}) => {
  const [dateStr, setDateStr] = useState(getDefaultScheduleDate);
  const [timeStr, setTimeStr] = useState(getDefaultScheduleTime);
  const [editingBatchId, setEditingBatchId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmScheduleOpen, setConfirmScheduleOpen] = useState(false);
  const [cancelTargetBatchId, setCancelTargetBatchId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedValidRecipients = useMemo(() => {
    const set = new Set(selectedCustomerIds);
    return customers
      .filter((c) => set.has(c.id))
      .map((c) => {
        const v = validateCustomerPhone(c.phone);
        return v.valid
          ? {
              customerId: c.id,
              customerName: c.fullName,
              phoneNumber: v.sanitized,
            }
          : null;
      })
      .filter((item): item is { customerId: string; customerName: string; phoneNumber: string } =>
        Boolean(item)
      );
  }, [customers, selectedCustomerIds]);

  const selectedSimLabel = useMemo(() => {
    const sim = sims.find((s) => s.subscriptionId === selectedSubscriptionId) ?? sims[0];
    if (!sim) return t(language, 'defaultSim');
    const slot = `SIM ${sim.slotIndex + 1}`;
    return [slot, sim.carrierName || sim.displayName, sim.number].filter(Boolean).join(' · ');
  }, [sims, selectedSubscriptionId, language]);

  const scheduledDateObj = useMemo(() => {
    if (!dateStr || !timeStr) return null;
    const parsed = new Date(`${dateStr}T${timeStr}:00`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }, [dateStr, timeStr]);

  const handleRequestConfirmSchedule = async () => {
    setFormError(null);
    if (!message.trim()) {
      setFormError(t(language, 'smsEmptyMessageError'));
      return;
    }
    if (selectedValidRecipients.length === 0) {
      setFormError(t(language, 'smsSelectCustomerError'));
      return;
    }
    if (!scheduledDateObj || scheduledDateObj.getTime() <= Date.now() + 60_000) {
      setFormError(t(language, 'smsScheduleFutureError'));
      return;
    }
    if (isAndroidNative && permissions.sms !== 'granted') {
      const updatedPerms = await onRequestPermissions();
      if (updatedPerms.sms !== 'granted') {
        setFormError(t(language, 'smsPermissionRationale'));
        return;
      }
    }
    setConfirmScheduleOpen(true);
  };

  const handleConfirmSchedule = async () => {
    if (!scheduledDateObj) return;
    setConfirmScheduleOpen(false);
    setSaving(true);
    try {
      await onScheduleBatch({
        editingBatchId: editingBatchId || undefined,
        message: message.trim(),
        subscriptionId: selectedSubscriptionId,
        simLabel: selectedSimLabel,
        scheduledAtIso: scheduledDateObj.toISOString(),
        scheduledAtEpochMs: scheduledDateObj.getTime(),
        recipients: selectedValidRecipients,
      });
      setEditingBatchId(null);
    } finally {
      setSaving(false);
    }
  };

  const handleStartEditBatch = (batch: SmsBatchRecord & { recipients: SmsRecipientRecord[] }) => {
    setEditingBatchId(batch.id);
    onChangeMessage(batch.message);
    onChangeSelectedIds(batch.recipients.map((r) => r.customerId));
    if (batch.subscriptionId !== undefined) {
      onChangeSubscriptionId(batch.subscriptionId);
    }
    if (batch.scheduledAt) {
      const d = new Date(batch.scheduledAt);
      if (!Number.isNaN(d.getTime())) {
        setDateStr(
          `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        );
        setTimeStr(
          `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
        );
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeScheduled = scheduledBatches.filter((b) => b.status === 'scheduled');

  return (
    <div className="space-y-4">
      <SmsSubNav
        language={language}
        activeScreen="sms_schedule"
        onNavigate={onNavigate}
        historyCount={historyCount}
      />

      {/* Exact Alarm Permission Hint on Android 12+ */}
      {isAndroidNative && !permissions.exactAlarm && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-[#0B1424] dark:text-[#F8F7F3]">
            <AlarmClock className="h-4 w-4 text-amber-600 dark:text-[#D6A64B] shrink-0 mt-0.5" />
            <span>{t(language, 'smsExactAlarmWarning')}</span>
          </div>
          <button
            type="button"
            onClick={() => void onOpenExactAlarmSettings()}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#D6A64B] text-[#0B1424] text-xs font-bold shrink-0"
          >
            {t(language, 'smsEnableExactAlarm')}
          </button>
        </div>
      )}

      {/* Schedule Date & Time Card */}
      <section className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/10 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0B1424] dark:text-[#F8F7F3]">
            {t(language, 'smsScheduleDate')} & {t(language, 'smsScheduleTime')}
          </h2>
          {editingBatchId && (
            <button
              type="button"
              onClick={() => setEditingBatchId(null)}
              className="text-xs font-semibold text-red-500 hover:underline"
            >
              {t(language, 'cancel')}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="schedule-date"
              className="block text-xs font-medium text-[#4B5565] dark:text-[#CBD2DC] mb-1.5"
            >
              {t(language, 'smsScheduleDate')}
            </label>
            <div className="relative">
              <Calendar className="h-4 w-4 text-[#D6A64B] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="schedule-date"
                type="date"
                value={dateStr}
                onChange={(e) => {
                  setFormError(null);
                  setDateStr(e.target.value);
                }}
                className="w-full min-h-[46px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 ps-10 pe-3 text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3] tabular-nums focus:outline-none focus:border-[#D6A64B]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="schedule-time"
              className="block text-xs font-medium text-[#4B5565] dark:text-[#CBD2DC] mb-1.5"
            >
              {t(language, 'smsScheduleTime')}
            </label>
            <div className="relative">
              <Clock className="h-4 w-4 text-[#D6A64B] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="schedule-time"
                type="time"
                value={timeStr}
                onChange={(e) => {
                  setFormError(null);
                  setTimeStr(e.target.value);
                }}
                className="w-full min-h-[46px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 ps-10 pe-3 text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3] tabular-nums focus:outline-none focus:border-[#D6A64B]"
              />
            </div>
          </div>
        </div>
      </section>

      <SmsComposerSection
        language={language}
        message={message}
        onChangeMessage={(next) => {
          setFormError(null);
          onChangeMessage(next);
        }}
        customers={customers}
        selectedCustomerIds={selectedCustomerIds}
        onChangeSelectedIds={(ids) => {
          setFormError(null);
          onChangeSelectedIds(ids);
        }}
        templates={templates}
        onSaveTemplate={onSaveTemplate}
        onDeleteTemplate={onDeleteTemplate}
        sims={sims}
        selectedSubscriptionId={selectedSubscriptionId}
        onChangeSubscriptionId={onChangeSubscriptionId}
        airplaneMode={airplaneMode}
        hasActiveSim={hasActiveSim}
        isAndroidNative={isAndroidNative}
        permissions={permissions}
        onRequestPermissions={async () => onRequestPermissions()}
      />

      {formError && (
        <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-500/40 p-3.5 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      <button
        type="button"
        disabled={saving}
        onClick={() => void handleRequestConfirmSchedule()}
        className="w-full min-h-[52px] rounded-2xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition-colors disabled:opacity-50"
      >
        <CalendarClock className="h-4 w-4" />
        <span>
          {editingBatchId ? t(language, 'smsUpdateScheduleBtn') : t(language, 'smsScheduleBtn')}
        </span>
      </button>

      <div className="rounded-2xl bg-[#0B1424]/5 dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/10 p-3.5 flex items-start gap-2.5 text-xs text-[#4B5565] dark:text-[#CBD2DC]">
        <Info className="h-4 w-4 text-[#D6A64B] shrink-0 mt-0.5" />
        <span>{t(language, 'smsScheduleAutoNote')}</span>
      </div>

      {/* Active Scheduled Batches List */}
      <section className="space-y-3 pt-2">
        <h3 className="text-sm font-bold text-[#0B1424] dark:text-[#F8F7F3]">
          {t(language, 'smsUpcomingScheduled')} ({activeScheduled.length})
        </h3>

        {activeScheduled.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-5 text-center text-xs text-[#8C96A5]">
            {t(language, 'smsNoHistorySub')}
          </div>
        ) : (
          <div className="space-y-3">
            {activeScheduled.map((batch) => {
              const dt = batch.scheduledAt
                ? new Date(batch.scheduledAt).toLocaleString([], {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '';

              return (
                <div
                  key={batch.id}
                  className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/10 p-4 shadow-sm space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#B8872E] dark:text-[#D6A64B] tabular-nums">
                        {dt} · {batch.recipients.length}{' '}
                        {batch.recipients.length === 1
                          ? t(language, 'customerWord')
                          : t(language, 'customersWord')}
                      </div>
                      <div className="text-[11px] text-[#8C96A5] truncate">{batch.simLabel}</div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEditBatch(batch)}
                        className="min-h-[38px] px-2.5 rounded-xl border border-[#0B1424]/15 dark:border-white/15 text-xs font-semibold flex items-center gap-1 hover:border-[#D6A64B]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>{t(language, 'smsEditSchedule')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCancelTargetBatchId(batch.id)}
                        className="min-h-[38px] px-2.5 rounded-xl border border-red-500/30 text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t(language, 'smsCancelSchedule')}</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-[#0B1424] dark:text-[#F8F7F3] line-clamp-2" dir="auto">
                    {batch.message}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Confirm Schedule Dialog */}
      <ConfirmDialog
        open={confirmScheduleOpen}
        title={t(language, 'smsScheduleConfirmTitle')}
        message={`${scheduledDateObj ? scheduledDateObj.toLocaleString() : ''} · ${selectedValidRecipients.length} ${selectedValidRecipients.length === 1 ? t(language, 'customerWord') : t(language, 'customersWord')} · ${selectedSimLabel}`}
        confirmLabel={t(language, 'confirm')}
        cancelLabel={t(language, 'cancel')}
        onConfirm={() => void handleConfirmSchedule()}
        onCancel={() => setConfirmScheduleOpen(false)}
      />

      {/* Cancel Scheduled Batch Confirmation */}
      <ConfirmDialog
        open={Boolean(cancelTargetBatchId)}
        title={t(language, 'smsCancelSchedule')}
        message={t(language, 'smsCancelScheduleConfirm')}
        confirmLabel={t(language, 'confirm')}
        cancelLabel={t(language, 'cancel')}
        destructive
        onConfirm={() => {
          const target = cancelTargetBatchId;
          setCancelTargetBatchId(null);
          if (target) {
            void onCancelScheduledBatch(target);
          }
        }}
        onCancel={() => setCancelTargetBatchId(null)}
      />
    </div>
  );
};
