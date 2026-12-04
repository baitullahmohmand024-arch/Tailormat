import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  ChevronDown,
  Eye,
  Plane,
  Plus,
  Search,
  ShieldAlert,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { t } from '../i18n/translations';
import {
  Customer,
  Language,
  ShopProfile,
  SimCardInfo,
  SmsPermissionsSnapshot,
  SmsTemplate,
} from '../types/models';
import {
  hasPersonalizationVariables,
  renderPersonalizedSms,
  SMS_VARIABLES,
} from '../utils/smsTemplates';
import { analyzeSmsMessage, validateCustomerPhone } from '../utils/smsUtils';

interface SmsComposerSectionProps {
  language: Language;
  message: string;
  onChangeMessage: (next: string) => void;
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
  onRequestPermissions: () => Promise<SmsPermissionsSnapshot | void>;
  shop?: ShopProfile;
}

export const SmsComposerSection: React.FC<SmsComposerSectionProps> = ({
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
  shop,
}) => {
  const [customerSearch, setCustomerSearch] = useState('');
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [saveTplModalOpen, setSaveTplModalOpen] = useState(false);
  const [templateTitle, setTemplateTitle] = useState('');
  const [savingTpl, setSavingTpl] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const firstSelectedCustomer = useMemo(() => {
    const firstId = selectedCustomerIds[0];
    return customers.find((c) => c.id === firstId) ?? null;
  }, [customers, selectedCustomerIds]);

  const resolvedPreview = useMemo(() => {
    if (!message.trim()) return '';
    return renderPersonalizedSms(message, {
      customerName: firstSelectedCustomer?.fullName || (language === 'ur' ? 'احمد' : 'Ahmed'),
      shopName: shop?.shopName || '',
      ownerName: shop?.ownerName || '',
      shopPhone: shop?.phone || '',
    });
  }, [message, firstSelectedCustomer, shop?.shopName, shop?.ownerName, shop?.phone, language]);

  const metrics = useMemo(
    () => analyzeSmsMessage(hasPersonalizationVariables(message) ? resolvedPreview : message),
    [message, resolvedPreview]
  );

  const customerRows = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    return customers
      .map((c) => {
        const validation = validateCustomerPhone(c.phone);
        return { customer: c, validation };
      })
      .filter(({ customer }) => {
        if (!q) return true;
        return (
          customer.fullName.toLowerCase().includes(q) ||
          customer.phone.toLowerCase().includes(q)
        );
      });
  }, [customers, customerSearch]);

  const allValidCustomerIds = useMemo(() => {
    return customers
      .filter((c) => validateCustomerPhone(c.phone).valid)
      .map((c) => c.id);
  }, [customers]);

  const selectedSet = useMemo(() => new Set(selectedCustomerIds), [selectedCustomerIds]);

  const toggleCustomer = (customerId: string, valid: boolean) => {
    if (!valid) return;
    if (selectedSet.has(customerId)) {
      onChangeSelectedIds(selectedCustomerIds.filter((id) => id !== customerId));
    } else {
      onChangeSelectedIds([...selectedCustomerIds, customerId]);
    }
  };

  const handleSelectAllValid = () => {
    onChangeSelectedIds(allValidCustomerIds);
  };

  const handleDeselectAll = () => {
    onChangeSelectedIds([]);
  };

  const handleConfirmSaveTemplate = async () => {
    if (!message.trim()) return;
    setSavingTpl(true);
    try {
      await onSaveTemplate(templateTitle.trim() || message.trim().slice(0, 28), message.trim());
      setTemplateTitle('');
      setSaveTplModalOpen(false);
    } finally {
      setSavingTpl(false);
    }
  };

  const needsPermission =
    isAndroidNative && (permissions.sms !== 'granted' || permissions.phoneState !== 'granted');

  return (
    <div className="space-y-4">
      {/* Web Preview Notice */}
      {!isAndroidNative && (
        <div className="rounded-2xl bg-[#101C30] text-[#F8F7F3] border border-[#D6A64B]/40 p-4 flex items-start gap-3">
          <Smartphone className="h-5 w-5 text-[#D6A64B] shrink-0 mt-0.5" />
          <div className="min-w-0 text-xs leading-relaxed">
            <p className="font-bold text-[#D6A64B]">{t(language, 'smsWebNoticeTitle')}</p>
            <p className="mt-0.5 text-[#CBD2DC]">{t(language, 'smsWebNoticeBody')}</p>
          </div>
        </div>
      )}

      {/* Runtime Permission Rationale Banner on Android */}
      {needsPermission && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/40 p-4 space-y-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-[#D6A64B] shrink-0 mt-0.5" />
            <div className="min-w-0 text-xs">
              <p className="font-bold text-[#0B1424] dark:text-[#F8F7F3]">
                {t(language, 'smsPermissionTitle')}
              </p>
              <p className="mt-1 text-[#4B5565] dark:text-[#CBD2DC] leading-relaxed">
                {t(language, 'smsPermissionRationale')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void onRequestPermissions()}
            className="w-full min-h-[44px] rounded-xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] font-bold text-xs px-4 transition-colors"
          >
            {t(language, 'smsGrantPermission')}
          </button>
        </div>
      )}

      {/* Airplane Mode / Missing SIM Warning */}
      {isAndroidNative && airplaneMode && (
        <div className="rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-500/40 p-3.5 flex items-center gap-3 text-xs text-red-700 dark:text-red-300">
          <Plane className="h-4 w-4 shrink-0" />
          <span className="font-semibold">{t(language, 'airplaneModeWarning')}</span>
        </div>
      )}

      {isAndroidNative && !airplaneMode && !hasActiveSim && (
        <div className="rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-500/40 p-3.5 flex items-center gap-3 text-xs text-red-700 dark:text-red-300">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span className="font-semibold">{t(language, 'noSimDetected')}</span>
        </div>
      )}

      {/* A. Message Composer */}
      <section className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/10 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="sms-message-input"
            className="text-sm font-bold text-[#0B1424] dark:text-[#F8F7F3]"
          >
            {t(language, 'yourMessage')}
          </label>
          <button
            type="button"
            onClick={() => setPreviewOpen((v) => !v)}
            disabled={!message.trim()}
            className="min-h-[36px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8872E] dark:text-[#D6A64B] disabled:opacity-40"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t(language, 'previewMessage')}</span>
          </button>
        </div>

        <textarea
          id="sms-message-input"
          dir="auto"
          rows={4}
          value={message}
          onChange={(e) => onChangeMessage(e.target.value)}
          placeholder={t(language, 'smsMessagePlaceholder')}
          className="w-full rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 py-3 text-sm text-[#0B1424] dark:text-[#F8F7F3] placeholder:text-[#8C96A5] focus:outline-none focus:border-[#D6A64B] resize-y"
        />

        {/* Personalization Variable Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {SMS_VARIABLES.map((v) => (
            <button
              key={v.token}
              type="button"
              onClick={() => {
                const spacer =
                  message && !message.endsWith(' ') && !message.endsWith('\n') ? ' ' : '';
                onChangeMessage(`${message}${spacer}${v.token}`);
              }}
              className="px-2.5 py-1 rounded-full bg-[#0B1424]/[0.05] dark:bg-[#17263B] border border-[#D6A64B]/35 text-[11px] font-medium text-[#9F7422] dark:text-[#E5BE6D] hover:bg-[#D6A64B]/15 transition-colors"
            >
              + {v.token}
            </button>
          ))}
        </div>

        {/* Character, Encoding, and Segment Metrics */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5565] dark:text-[#CBD2DC] tabular-nums">
          <span>
            {metrics.encoding === 'unicode' ? t(language, 'smsUnicode') : t(language, 'smsGsm7')}
            {' · '}
            {metrics.segments}{' '}
            {metrics.segments === 1 ? t(language, 'smsPartLabel') : t(language, 'smsPartsLabel')}
          </span>
          <span className="font-mono font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
            {metrics.charCount} / {metrics.currentSegmentMax} ({metrics.remainingInSegment}{' '}
            {t(language, 'smsRemainingLabel')})
          </span>
        </div>

        {previewOpen && message.trim() && (
          <div className="space-y-1">
            {hasPersonalizationVariables(message) && (
              <div className="text-[11px] text-[#9F7422] dark:text-[#D6A64B]">
                {language === 'ur'
                  ? `پیش منظر (${firstSelectedCustomer ? firstSelectedCustomer.fullName : 'نمونہ: احمد'}) — خالی متغیرات خودکار ہٹا دیے جائیں گے`
                  : `Personalized preview (${firstSelectedCustomer ? firstSelectedCustomer.fullName : 'Sample: Ahmed'}) — missing values omitted`}
              </div>
            )}
            <div
              className="rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#D6A64B]/40 p-3.5 text-sm text-[#0B1424] dark:text-[#F8F7F3] whitespace-pre-wrap leading-relaxed"
              dir="auto"
            >
              {resolvedPreview}
            </div>
          </div>
        )}

        {/* Template Action Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setTemplateModalOpen(true)}
            className="min-h-[44px] rounded-xl bg-[#0B1424] dark:bg-[#0B1424] border border-[#D6A64B]/40 text-[#F8F7F3] px-3.5 flex items-center justify-between text-xs font-semibold hover:border-[#D6A64B] transition-colors"
          >
            <span className="flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-[#D6A64B]" />
              <span>{t(language, 'useTemplate')}</span>
            </span>
            <ChevronDown className="h-4 w-4 text-[#8C96A5]" />
          </button>

          <button
            type="button"
            disabled={!message.trim()}
            onClick={() => setSaveTplModalOpen(true)}
            className="min-h-[44px] rounded-xl border border-[#0B1424]/15 dark:border-white/15 px-3.5 flex items-center justify-center gap-2 text-xs font-semibold text-[#0B1424] dark:text-[#F8F7F3] hover:border-[#D6A64B] disabled:opacity-40 transition-colors"
          >
            <Plus className="h-4 w-4 text-[#D6A64B]" />
            <span>{t(language, 'saveAsTemplate')}</span>
          </button>
        </div>
      </section>

      {/* B. Customer Selection */}
      <section className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/10 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-[#0B1424] dark:text-[#F8F7F3]">
            {t(language, 'selectCustomers')}{' '}
            <span className="text-[#B8872E] dark:text-[#D6A64B] tabular-nums">
              ({selectedCustomerIds.length} {t(language, 'selectedCount')})
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <button
              type="button"
              onClick={handleSelectAllValid}
              disabled={allValidCustomerIds.length === 0}
              className="min-h-[36px] px-1 text-[#B8872E] dark:text-[#D6A64B] hover:underline disabled:opacity-40"
            >
              {t(language, 'selectAllValid')}
            </button>
            <button
              type="button"
              onClick={handleDeselectAll}
              disabled={selectedCustomerIds.length === 0}
              className="min-h-[36px] px-1 text-[#8C96A5] hover:text-[#0B1424] dark:hover:text-white disabled:opacity-40"
            >
              {t(language, 'deselectAll')}
            </button>
          </div>
        </div>

        {/* Search Customers */}
        <div className="relative">
          <Search className="h-4 w-4 text-[#8C96A5] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
            placeholder={t(language, 'searchCustomersPlaceholder')}
            className="w-full min-h-[44px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/12 dark:border-white/15 ps-10 pe-3.5 text-sm text-[#0B1424] dark:text-[#F8F7F3] placeholder:text-[#8C96A5] focus:outline-none focus:border-[#D6A64B]"
          />
        </div>

        {/* Customer List */}
        {customers.length === 0 ? (
          <div className="rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] p-4 text-center text-xs text-[#8C96A5]">
            {t(language, 'noCustomersTitle')}
          </div>
        ) : customerRows.length === 0 ? (
          <div className="rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] p-4 text-center text-xs text-[#8C96A5]">
            {t(language, 'noSearchMatches')}
          </div>
        ) : (
          <div className="max-h-72 overflow-y-auto divide-y divide-[#0B1424]/8 dark:divide-white/10 rounded-xl border border-[#0B1424]/10 dark:border-white/10 bg-[#F8F7F3]/50 dark:bg-[#0B1424]/50">
            {customerRows.map(({ customer, validation }) => {
              const checked = selectedSet.has(customer.id);
              const warningText =
                validation.reason === 'missing'
                  ? t(language, 'missingPhoneWarning')
                  : validation.reason === 'invalid'
                    ? t(language, 'invalidPhoneWarning')
                    : '';

              return (
                <button
                  key={customer.id}
                  type="button"
                  disabled={!validation.valid}
                  onClick={() => toggleCustomer(customer.id, validation.valid)}
                  className={`w-full min-h-[58px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-start transition-colors ${
                    !validation.valid
                      ? 'opacity-65 cursor-not-allowed'
                      : checked
                        ? 'bg-[#D6A64B]/12 dark:bg-[#D6A64B]/15'
                        : 'hover:bg-white dark:hover:bg-[#101C30]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-[#D6A64B] border-[#D6A64B] text-[#0B1424]'
                          : 'border-[#8C96A5]/60 bg-white dark:bg-[#101C30]'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </span>

                    <div className="h-9 w-9 rounded-full bg-[#0B1424] text-[#D6A64B] flex items-center justify-center font-bold text-xs shrink-0">
                      {customer.fullName.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0B1424] dark:text-[#F8F7F3] truncate">
                        {customer.fullName}
                      </div>
                      {validation.valid ? (
                        <div className="text-xs text-[#4B5565] dark:text-[#CBD2DC] tabular-nums truncate">
                          {customer.phone}
                        </div>
                      ) : (
                        <div className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1 truncate">
                          <AlertTriangle className="h-3 w-3 shrink-0" />
                          <span>
                            {warningText}
                            {customer.phone ? ` (${customer.phone})` : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* C. Choose SIM */}
      <section className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/10 p-4 sm:p-5 shadow-sm space-y-2.5">
        <label
          htmlFor="sim-selector"
          className="block text-sm font-bold text-[#0B1424] dark:text-[#F8F7F3]"
        >
          {t(language, 'chooseSim')}
        </label>
        <div className="relative">
          <select
            id="sim-selector"
            value={selectedSubscriptionId}
            onChange={(e) => onChangeSubscriptionId(Number(e.target.value))}
            className="w-full min-h-[48px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3] focus:outline-none focus:border-[#D6A64B]"
          >
            {sims.length === 0 ? (
              <option value={-1}>{t(language, 'defaultSim')}</option>
            ) : (
              sims.map((sim) => {
                const slot = `SIM ${sim.slotIndex + 1}`;
                const parts = [slot, sim.carrierName || sim.displayName, sim.number].filter(Boolean);
                return (
                  <option key={sim.subscriptionId} value={sim.subscriptionId}>
                    {parts.join(' · ')}
                  </option>
                );
              })
            )}
          </select>
        </div>
      </section>

      {/* Use Template Modal */}
      {templateModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#060C17]/75 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/15 p-5 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#0B1424]/10 dark:border-white/10">
              <h3 className="font-display text-lg font-bold text-[#0B1424] dark:text-[#F8F7F3]">
                {t(language, 'savedTemplates')}
              </h3>
              <button
                type="button"
                onClick={() => setTemplateModalOpen(false)}
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#8C96A5] hover:bg-[#0B1424]/5 dark:hover:bg-white/10"
                aria-label={t(language, 'cancel')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 overflow-y-auto space-y-2.5">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="rounded-2xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/10 dark:border-white/10 p-3.5 flex items-start justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onChangeMessage(tpl.body);
                      setTemplateModalOpen(false);
                    }}
                    className="flex-1 text-start min-w-0"
                  >
                    <div className="text-sm font-bold text-[#0B1424] dark:text-[#D6A64B]">
                      {tpl.title}
                    </div>
                    <p className="mt-1 text-xs text-[#4B5565] dark:text-[#CBD2DC] leading-relaxed" dir="auto">
                      {tpl.body}
                    </p>
                  </button>
                  {!tpl.isBuiltIn && (
                    <button
                      type="button"
                      onClick={() => void onDeleteTemplate(tpl.id)}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-red-500 hover:bg-red-500/10 shrink-0"
                      aria-label={t(language, 'delete')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Save As Template Modal */}
      {saveTplModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#060C17]/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/15 p-5 shadow-2xl space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0B1424] dark:text-[#F8F7F3]">
              {t(language, 'saveAsTemplate')}
            </h3>
            <input
              type="text"
              value={templateTitle}
              onChange={(e) => setTemplateTitle(e.target.value)}
              placeholder={t(language, 'templateTitlePlaceholder')}
              className="w-full min-h-[46px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 text-sm text-[#0B1424] dark:text-[#F8F7F3] focus:outline-none focus:border-[#D6A64B]"
            />
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSaveTplModalOpen(false)}
                className="min-h-[44px] px-4 rounded-xl border border-[#0B1424]/15 dark:border-white/15 text-xs font-semibold"
              >
                {t(language, 'cancel')}
              </button>
              <button
                type="button"
                disabled={savingTpl}
                onClick={() => void handleConfirmSaveTemplate()}
                className="min-h-[44px] px-5 rounded-xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] text-xs font-bold"
              >
                {t(language, 'save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
