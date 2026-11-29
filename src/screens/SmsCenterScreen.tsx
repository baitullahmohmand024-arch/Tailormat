import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  MailCheck,
  Send,
  Smartphone,
  Users,
  XCircle,
} from 'lucide-react';
import { SmsComposerSection } from '../components/SmsComposerSection';
import { SmsSubNav } from '../components/SmsSubNav';
import { t } from '../i18n/translations';
import {
  Customer,
  Language,
  ScreenName,
  SimCardInfo,
  SmsPermissionsSnapshot,
  SmsRecipientRecord,
  SmsTemplate,
} from '../types/models';
import { validateCustomerPhone } from '../utils/smsUtils';

interface SmsCenterScreenProps {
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
  onSendImmediateBatch: (payload: {
    message: string;
    subscriptionId: number;
    simLabel: string;
    recipients: Array<{ customerId: string; customerName: string; phoneNumber: string }>;
  }) => Promise<{ batchId: string; recipients: SmsRecipientRecord[] }>;
  liveRecipientsByBatch: Record<string, SmsRecipientRecord[]>;
  historyCount: number;
  onNavigate: (screen: ScreenName) => void;
}

export const SmsCenterScreen: React.FC<SmsCenterScreenProps> = ({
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
  onSendImmediateBatch,
  liveRecipientsByBatch,
  historyCount,
  onNavigate,
}) => {
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [dispatching, setDispatching] = useState(false);
  const [activeBatchId, setActiveBatchId] = useState<string | null>(null);
  const [initialResultRecipients, setInitialResultRecipients] = useState<SmsRecipientRecord[]>([]);

  const selectedValidRecipients = useMemo(() => {
    const selectedSet = new Set(selectedCustomerIds);
    return customers
      .filter((c) => selectedSet.has(c.id))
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
    const info = [slot, sim.carrierName || sim.displayName, sim.number].filter(Boolean);
    return info.join(' · ');
  }, [sims, selectedSubscriptionId, language]);

  const handleOpenConfirm = async () => {
    setFormError(null);
    if (!message.trim()) {
      setFormError(t(language, 'smsEmptyMessageError'));
      return;
    }
    if (selectedValidRecipients.length === 0) {
      setFormError(t(language, 'smsSelectCustomerError'));
      return;
    }
    if (isAndroidNative) {
      let currentPerms = permissions;
      if (currentPerms.sms !== 'granted' || currentPerms.phoneState !== 'granted') {
        currentPerms = await onRequestPermissions();
      }
      if (currentPerms.sms !== 'granted') {
        setFormError(t(language, 'smsPermissionRationale'));
        return;
      }
      if (airplaneMode) {
        setFormError(t(language, 'airplaneModeWarning'));
        return;
      }
      if (!hasActiveSim) {
        setFormError(t(language, 'noSimDetected'));
        return;
      }
    }
    setConfirmOpen(true);
  };

  const handleConfirmSend = async () => {
    setConfirmOpen(false);
    setDispatching(true);
    try {
      const res = await onSendImmediateBatch({
        message: message.trim(),
        subscriptionId: selectedSubscriptionId,
        simLabel: selectedSimLabel,
        recipients: selectedValidRecipients,
      });
      setActiveBatchId(res.batchId);
      setInitialResultRecipients(res.recipients);
    } finally {
      setDispatching(false);
    }
  };

  const resultRecipients =
    (activeBatchId ? liveRecipientsByBatch[activeBatchId] : undefined) ?? initialResultRecipients;

  const sentOrDeliveredCount = resultRecipients.filter(
    (r) => r.status === 'sent_to_carrier' || r.status === 'delivered'
  ).length;
  const failedCount = resultRecipients.filter((r) => r.status === 'failed').length;
  const pendingCount = resultRecipients.filter(
    (r) => r.status === 'sending' || r.status === 'pending'
  ).length;

  const statusText = (status: SmsRecipientRecord['status']) => {
    switch (status) {
      case 'pending':
        return t(language, 'smsStatusPending');
      case 'sending':
        return t(language, 'smsStatusSending');
      case 'sent_to_carrier':
        return t(language, 'smsStatusSentToCarrier');
      case 'delivered':
        return t(language, 'smsStatusDelivered');
      case 'failed':
        return t(language, 'smsStatusFailed');
      case 'cancelled':
        return t(language, 'smsStatusCancelled');
    }
  };

  return (
    <div className="space-y-4">
      <SmsSubNav
        language={language}
        activeScreen="sms_center"
        onNavigate={onNavigate}
        historyCount={historyCount}
      />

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

      {/* Primary Send CTA */}
      <button
        type="button"
        onClick={() => void handleOpenConfirm()}
        className="w-full min-h-[52px] rounded-2xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition-colors"
      >
        <Send className="h-4 w-4" />
        <span className="tabular-nums">
          {t(language, 'sendSmsBtnPrefix')} {selectedValidRecipients.length}{' '}
          {selectedValidRecipients.length === 1
            ? t(language, 'customerWord')
            : t(language, 'customersWord')}
        </span>
      </button>

      <p className="text-[11px] text-center text-[#8C96A5] px-2 leading-relaxed">
        {t(language, 'smsPlayPolicyNote')}
      </p>

      {/* Confirm Send Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/15 p-6 shadow-2xl space-y-5">
            <div className="text-center space-y-2">
              <div className="h-14 w-14 rounded-2xl bg-[#0B1424] text-[#D6A64B] flex items-center justify-center mx-auto">
                <MailCheck className="h-7 w-7" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#0B1424] dark:text-[#F8F7F3]">
                {t(language, 'confirmSendTitle')}
              </h3>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-[#0B1424] dark:text-[#CBD2DC]">
                {t(language, 'previewMessage')}:
              </div>
              <div
                className="rounded-2xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/10 dark:border-white/10 p-3.5 text-sm text-[#0B1424] dark:text-[#F8F7F3] max-h-36 overflow-y-auto whitespace-pre-wrap"
                dir="auto"
              >
                {message.trim()}
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[#4B5565] dark:text-[#CBD2DC]">
                  <Users className="h-4 w-4 text-[#D6A64B]" />
                  <span>{t(language, 'recipientsLabel')}:</span>
                </span>
                <span className="font-bold text-[#0B1424] dark:text-white tabular-nums">
                  {selectedValidRecipients.length}{' '}
                  {selectedValidRecipients.length === 1
                    ? t(language, 'customerWord')
                    : t(language, 'customersWord')}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[#4B5565] dark:text-[#CBD2DC]">
                  <Smartphone className="h-4 w-4 text-[#D6A64B]" />
                  <span>{t(language, 'selectedSimLabel')}:</span>
                </span>
                <span className="font-bold text-[#0B1424] dark:text-white truncate max-w-[190px]">
                  {selectedSimLabel}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#4B5565] dark:text-[#CBD2DC] bg-[#F8F7F3] dark:bg-[#0B1424] rounded-xl p-3 leading-relaxed">
              {t(language, 'carrierChargesNote')}
            </p>

            <p className="text-center text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
              {t(language, 'confirmSendQuestion')}
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="min-h-[46px] rounded-xl border border-[#0B1424]/15 dark:border-white/20 text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]"
              >
                {t(language, 'cancel')}
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmSend()}
                className="min-h-[46px] rounded-xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] text-sm font-bold"
              >
                {t(language, 'confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dispatching & Live Result Modal */}
      {(dispatching || activeBatchId) && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/15 p-6 shadow-2xl space-y-5 max-h-[88vh] flex flex-col">
            <div className="text-center space-y-2">
              {dispatching || pendingCount > 0 ? (
                <Loader2 className="h-12 w-12 text-[#D6A64B] animate-spin mx-auto" />
              ) : failedCount > 0 && sentOrDeliveredCount === 0 ? (
                <XCircle className="h-12 w-12 text-red-500 mx-auto" />
              ) : (
                <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
              )}

              <h3 className="font-display text-xl font-bold text-[#0B1424] dark:text-[#F8F7F3]">
                {dispatching || pendingCount > 0
                  ? t(language, 'smsSendingTitle')
                  : t(language, 'smsDispatchAcceptedTitle')}
              </h3>
              <p className="text-xs text-[#4B5565] dark:text-[#CBD2DC]">
                {t(language, 'smsDispatchNote')}
              </p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 border-t border-[#0B1424]/10 dark:border-white/10 pt-3">
              <div className="text-xs font-bold text-[#0B1424] dark:text-[#F8F7F3]">
                {t(language, 'smsSendingDetails')}:
              </div>
              {resultRecipients.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] px-3 py-2.5 flex items-start justify-between gap-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#0B1424] dark:text-[#F8F7F3] truncate">
                      {r.customerName}
                    </div>
                    <div className="text-[11px] text-[#8C96A5] tabular-nums">{r.phoneNumber}</div>
                    {r.status === 'failed' && r.errorMessage && (
                      <div className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                        {r.errorMessage}
                      </div>
                    )}
                  </div>
                  <div className="shrink-0 flex items-center gap-1 font-semibold">
                    {r.status === 'delivered' || r.status === 'sent_to_carrier' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : r.status === 'failed' ? (
                      <XCircle className="h-4 w-4 text-red-500" />
                    ) : (
                      <Clock className="h-4 w-4 text-[#D6A64B]" />
                    )}
                    <span
                      className={
                        r.status === 'failed'
                          ? 'text-red-600 dark:text-red-400'
                          : r.status === 'delivered' || r.status === 'sent_to_carrier'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-[#D6A64B]'
                      }
                    >
                      {statusText(r.status)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setActiveBatchId(null);
                  onNavigate('sms_history');
                }}
                className="min-h-[46px] rounded-xl border border-[#0B1424]/15 dark:border-white/20 text-xs font-bold text-[#0B1424] dark:text-[#F8F7F3]"
              >
                {t(language, 'smsHistory')}
              </button>
              <button
                type="button"
                disabled={dispatching}
                onClick={() => setActiveBatchId(null)}
                className="min-h-[46px] rounded-xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] text-sm font-bold disabled:opacity-50"
              >
                {t(language, 'smsResultOk')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
