import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Edit3,
  Gift,
  Handshake,
  History,
  Loader2,
  Mail,
  MailCheck,
  MessageCircle,
  Pencil,
  Plus,
  RotateCcw,
  Ruler,
  Send,
  Shirt,
  Smartphone,
  Star,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import welcomeMannequinImg from '../assets/images/welcome_mannequin_studio_1796377515296.jpg';
import { BrandMark } from '../components/BrandMark';
import { SmsComposerSection } from '../components/SmsComposerSection';
import { WelcomeSmsEditorCard } from '../components/WelcomeSmsEditorCard';
import { isRtl, t } from '../i18n/translations';
import {
  BilingualSmsTemplate,
  BilingualTemplateIcon,
  Customer,
  Language,
  ScreenName,
  ShopProfile,
  SimCardInfo,
  SmsPermissionsSnapshot,
  SmsRecipientRecord,
  SmsTemplate,
  WelcomeSmsSettings,
} from '../types/models';
import {
  hasPersonalizationVariables,
  renderPersonalizedSms,
  SMS_VARIABLES,
} from '../utils/smsTemplates';
import { analyzeSmsMessage, validateCustomerPhone } from '../utils/smsUtils';

interface SmsCenterScreenProps {
  language: Language;
  shop: ShopProfile;
  message: string;
  onChangeMessage: (msg: string) => void;
  customers: Customer[];
  selectedCustomerIds: string[];
  onChangeSelectedIds: (ids: string[]) => void;
  templates: SmsTemplate[];
  bilingualTemplates: BilingualSmsTemplate[];
  onSaveBilingualTemplate: (key: string, bodyEn: string, bodyUr: string) => Promise<void>;
  onResetBilingualTemplate: (key: string) => Promise<void>;
  onSaveTemplate: (title: string, body: string) => Promise<void>;
  onDeleteTemplate: (id: string) => Promise<void>;
  welcomeSettings: WelcomeSmsSettings;
  onUpdateWelcomeSettings: (
    updates: Partial<Omit<WelcomeSmsSettings, 'updatedAt'>>
  ) => Promise<void>;
  onSendTestWelcomeSms: (payload: {
    phoneNumber: string;
    message: string;
    language: Language;
  }) => Promise<{ ok: boolean; statusText: string }>;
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
  onBack: () => void;
}

function getTemplateIcon(icon: BilingualTemplateIcon) {
  switch (icon) {
    case 'handshake':
      return Handshake;
    case 'gift':
      return Gift;
    case 'ruler':
      return Ruler;
    case 'star':
      return Star;
    case 'check':
      return ClipboardCheck;
    case 'shirt':
      return Shirt;
    case 'message':
    default:
      return MessageCircle;
  }
}

export const SmsCenterScreen: React.FC<SmsCenterScreenProps> = ({
  language,
  shop,
  message,
  onChangeMessage,
  customers,
  selectedCustomerIds,
  onChangeSelectedIds,
  templates,
  bilingualTemplates,
  onSaveBilingualTemplate,
  onResetBilingualTemplate,
  onSaveTemplate,
  onDeleteTemplate,
  welcomeSettings,
  onUpdateWelcomeSettings,
  onSendTestWelcomeSms,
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
  onBack,
}) => {
  const rtl = isRtl(language);
  const isUrdu = language === 'ur';
  const Chevron = rtl ? ChevronLeft : ChevronRight;
  const BackChevron = rtl ? ChevronRight : ChevronLeft;

  const composerSectionRef = useRef<HTMLDivElement | null>(null);

  // Per-template independent language state (defaulting to app language)
  const [templateLangMap, setTemplateLangMap] = useState<Record<string, Language>>({});
  const [expandedTemplateKey, setExpandedTemplateKey] = useState<string | null>(null);

  // Inline template edit modal state
  const [editingTplKey, setEditingTplKey] = useState<string | null>(null);
  const [editDraftEn, setEditDraftEn] = useState('');
  const [editDraftUr, setEditDraftUr] = useState('');
  const [editActiveLang, setEditActiveLang] = useState<Language>('en');
  const [savingTplEdit, setSavingTplEdit] = useState(false);

  // Create custom template modal state
  const [createCustomOpen, setCreateCustomOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customBody, setCustomBody] = useState('');
  const [savingCustom, setSavingCustom] = useState(false);

  // Composer expanded state (auto-open if user navigated here with customer/message prefilled)
  const [composerOpen, setComposerOpen] = useState<boolean>(
    () => Boolean(message.trim()) || selectedCustomerIds.length > 0
  );

  // Send workflow state
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [dispatching, setDispatching] = useState(false);
  const [activeBatchId, setActiveBatchId] = useState<string | null>(null);
  const [initialResultRecipients, setInitialResultRecipients] = useState<SmsRecipientRecord[]>([]);

  const getTplLang = (key: string): Language => templateLangMap[key] ?? language;

  const setTplLang = (key: string, next: Language) => {
    setTemplateLangMap((prev) => ({ ...prev, [key]: next }));
  };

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
      .filter(
        (item): item is { customerId: string; customerName: string; phoneNumber: string } =>
          Boolean(item)
      );
  }, [customers, selectedCustomerIds]);

  const previewCustomerName =
    selectedValidRecipients[0]?.customerName || null;

  const selectedSimLabel = useMemo(() => {
    const sim = sims.find((s) => s.subscriptionId === selectedSubscriptionId) ?? sims[0];
    if (!sim) return t(language, 'defaultSim');
    const slot = `SIM ${sim.slotIndex + 1}`;
    const info = [slot, sim.carrierName || sim.displayName, sim.number].filter(Boolean);
    return info.join(' · ');
  }, [sims, selectedSubscriptionId, language]);

  const userSavedTemplates = useMemo(
    () => templates.filter((tpl) => !tpl.isBuiltIn),
    [templates]
  );

  const confirmResolvedPreview = useMemo(() => {
    const first = selectedValidRecipients[0];
    return renderPersonalizedSms(message.trim(), {
      customerName: first?.customerName || '',
      shopName: shop.shopName || '',
      ownerName: shop.ownerName || '',
      shopPhone: shop.phone || '',
    });
  }, [message, selectedValidRecipients, shop.shopName, shop.ownerName, shop.phone]);

  const confirmMetrics = useMemo(
    () => analyzeSmsMessage(confirmResolvedPreview),
    [confirmResolvedPreview]
  );

  const openComposerAndFocus = () => {
    setComposerOpen(true);
    window.setTimeout(() => {
      composerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleUseBilingualTemplate = (tpl: BilingualSmsTemplate, langChoice: Language) => {
    const rawBody = langChoice === 'ur' ? tpl.bodyUr : tpl.bodyEn;
    setFormError(null);
    onChangeMessage(rawBody);
    openComposerAndFocus();
  };

  const handleOpenTemplateEditor = (tpl: BilingualSmsTemplate, langChoice: Language) => {
    setEditingTplKey(tpl.key);
    setEditDraftEn(tpl.bodyEn);
    setEditDraftUr(tpl.bodyUr);
    setEditActiveLang(langChoice);
  };

  const handleSaveTemplateEdit = async () => {
    if (!editingTplKey) return;
    setSavingTplEdit(true);
    try {
      await onSaveBilingualTemplate(editingTplKey, editDraftEn, editDraftUr);
      // Keep Automatic Welcome template synced if user edited customer_welcome
      if (editingTplKey === 'customer_welcome') {
        await onUpdateWelcomeSettings({
          templateEn: editDraftEn,
          templateUr: editDraftUr,
        });
      }
      setEditingTplKey(null);
    } finally {
      setSavingTplEdit(false);
    }
  };

  const handleCreateCustomTemplate = async () => {
    if (!customBody.trim()) return;
    setSavingCustom(true);
    try {
      const title =
        customTitle.trim() ||
        (isUrdu ? 'ذاتی پیغام' : customBody.trim().slice(0, 28));
      await onSaveTemplate(title, customBody.trim());
      onChangeMessage(customBody.trim());
      setCustomTitle('');
      setCustomBody('');
      setCreateCustomOpen(false);
      openComposerAndFocus();
    } finally {
      setSavingCustom(false);
    }
  };

  const handleOpenConfirm = async () => {
    setFormError(null);
    if (!message.trim()) {
      setComposerOpen(true);
      setFormError(t(language, 'smsEmptyMessageError'));
      openComposerAndFocus();
      return;
    }
    if (selectedValidRecipients.length === 0) {
      setComposerOpen(true);
      setFormError(t(language, 'smsSelectCustomerError'));
      openComposerAndFocus();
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

  const editingTemplate = editingTplKey
    ? bilingualTemplates.find((tpl) => tpl.key === editingTplKey) ?? null
    : null;

  return (
    <div className="min-h-full bg-[#F8F7F3] dark:bg-[#08101E] transition-colors">
      {/* Atmospheric Edge-to-Edge Luxury Header matching uploaded preview */}
      <header className="relative overflow-hidden bg-[#0B1424] pt-safe">
        {/* Blended Studio Mannequin Photograph on right (left in RTL) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 w-[64%] sm:w-[50%] max-w-[420px] ${
            rtl ? 'left-0' : 'right-0'
          }`}
        >
          <img
            src={welcomeMannequinImg}
            alt=""
            className={`h-full w-full object-cover object-[center_14%] opacity-75 ${
              rtl ? '-scale-x-100' : ''
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              background: rtl
                ? 'linear-gradient(to left, #0B1424 10%, rgba(11,20,36,0.72) 48%, rgba(11,20,36,0.16) 100%)'
                : 'linear-gradient(to right, #0B1424 10%, rgba(11,20,36,0.72) 48%, rgba(11,20,36,0.16) 100%)',
            }}
          />
        </div>

        {/* Bottom atmospheric fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#08101E] via-[#0B1424]/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#F8F7F3] to-transparent dark:hidden"
        />

        {/* Delicate Flowing Gold Decorative Wave Lines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 150"
          fill="none"
          preserveAspectRatio="none"
          className={`pointer-events-none absolute inset-0 w-full h-full opacity-90 ${
            rtl ? '-scale-x-100' : ''
          }`}
        >
          <defs>
            <linearGradient id="tmMsgGoldWave" x1="0" y1="55" x2="420" y2="95" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D6A64B" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#E6BF6F" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#D6A64B" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <path
            d="M-12 74 C 66 44, 146 66, 232 98 C 296 122, 352 126, 432 108"
            stroke="url(#tmMsgGoldWave)"
            strokeWidth="1.2"
          />
          <path
            d="M-12 58 C 72 86, 152 46, 240 82 C 306 108, 362 114, 432 94"
            stroke="url(#tmMsgGoldWave)"
            strokeWidth="0.65"
            strokeOpacity="0.55"
          />
        </svg>

        <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 pt-3 pb-12 space-y-5">
          {/* Top Brand Strip matching preview: < | TailorMate | Bell */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label={t(language, 'back')}
              className="h-10 w-10 -ms-2 rounded-full flex items-center justify-center text-[#E0B55E] hover:bg-white/10 transition-colors"
            >
              <BackChevron className="h-6 w-6" />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <BrandMark size={30} className="shrink-0" />
              <div className="min-w-0 leading-none">
                <div className="font-display text-[18px] font-medium tracking-tight truncate">
                  <span className="text-[#F8F7F3]">Tailor</span>
                  <span className="text-[#D6A64B]">Mate</span>
                </div>
                <div className="mt-0.5 text-[8.5px] uppercase tracking-[0.18em] text-[#B8C4D4] truncate">
                  Plan • Measure • Manage
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('sms_history')}
              aria-label={t(language, 'smsHistory')}
              className="relative h-10 w-10 -me-1 rounded-full flex items-center justify-center text-[#E0B55E] hover:bg-white/10 transition-colors"
            >
              <Bell className="h-5.5 w-5.5 stroke-[1.8]" />
              {historyCount > 0 && (
                <span className="absolute top-1 end-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {historyCount > 99 ? '99+' : historyCount}
                </span>
              )}
            </button>
          </div>

          {/* Title Lockup with Circular Gold Envelope Badge */}
          <div className="flex items-center gap-4 pt-1">
            <div className="h-[62px] w-[62px] rounded-full bg-[#0B1424]/90 border-[1.75px] border-[#E0B55E] shadow-[0_0_0_4px_rgba(214,166,75,0.12)] flex items-center justify-center shrink-0">
              <Mail className="h-7 w-7 text-[#E0B55E] stroke-[1.75]" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-[29px] sm:text-[33px] font-medium tracking-tight text-[#F8F7F3] leading-none">
                {isUrdu ? 'میسج سینٹر' : 'Message Center'}
              </h1>
              <p className="mt-1.5 text-[13px] text-[#C5D0DF] leading-snug max-w-[260px]">
                {isUrdu
                  ? 'اپنے گاہکوں سے پیشہ ورانہ انداز میں رابطہ کریں'
                  : 'Communicate with your customers professionally'}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <div className="relative z-20 max-w-2xl mx-auto px-4 sm:px-6 -mt-7 pb-8 space-y-6">
        {/* DEDICATED SECTION: Automatic Welcome Message Card + Editor */}
        <WelcomeSmsEditorCard
          language={language}
          shop={shop}
          settings={welcomeSettings}
          isAndroidNative={isAndroidNative}
          permissions={permissions}
          hasActiveSim={hasActiveSim}
          airplaneMode={airplaneMode}
          onRequestPermissions={onRequestPermissions}
          onUpdateSettings={onUpdateWelcomeSettings}
          onSendTestWelcomeSms={onSendTestWelcomeSms}
        />

        {/* SECTION: Message Templates (All 7 Bilingual Templates + Individual EN/اردو Selectors) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className="w-[3.5px] h-[18px] rounded-full bg-gradient-to-b from-[#E5BC6A] to-[#B8862D] shrink-0"
              />
              <h2 className="font-display text-[20px] font-medium tracking-tight text-[#0B1424] dark:text-[#F8F7F3] truncate">
                {isUrdu ? 'پیغام کے ٹیمپلیٹس' : 'Message Templates'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setCreateCustomOpen(true)}
              className="min-h-[34px] px-3.5 rounded-full border border-[#D6A64B] bg-[#0B1424] dark:bg-[#0F1B2E] text-[#E6BF6F] hover:bg-[#D6A64B]/15 text-[12px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isUrdu ? 'نیا بنائیں' : 'Create Custom'}</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {bilingualTemplates.map((tpl) => {
              const Icon = getTemplateIcon(tpl.icon);
              const tplLang = getTplLang(tpl.key);
              const isExpanded = expandedTemplateKey === tpl.key;
              const isFeatured = Boolean(tpl.isNew);
              const rawBody = tplLang === 'ur' ? tpl.bodyUr : tpl.bodyEn;
              const resolvedPreview = renderPersonalizedSms(rawBody, {
                customerName:
                  previewCustomerName || (tplLang === 'ur' ? 'احمد' : 'Ahmed'),
                shopName: shop.shopName || '',
                ownerName: shop.ownerName || '',
                shopPhone: shop.phone || '',
                languageHint: tplLang,
              });
              const tplMetrics = analyzeSmsMessage(resolvedPreview);

              return (
                <div
                  key={tpl.key}
                  className={`relative rounded-[18px] overflow-hidden border transition-colors ${
                    isFeatured
                      ? 'bg-[#0F1B2E] text-[#F8F7F3] border-[#D6A64B]/70 shadow-[0_6px_18px_rgba(4,10,22,0.22)]'
                      : 'bg-white dark:bg-[#0F1B2E] text-[#0B1424] dark:text-[#F8F7F3] border-[#0B1424]/10 dark:border-white/12 shadow-[0_2px_8px_rgba(11,20,36,0.04)] dark:shadow-none'
                  }`}
                >
                  {/* Signature gold "New" corner ribbon on Customer Welcome */}
                  {isFeatured && (
                    <span
                      className={`absolute top-0 ${
                        rtl ? 'right-0 rounded-bl-xl' : 'left-0 rounded-br-xl'
                      } bg-gradient-to-r from-[#E6BF6F] to-[#C8963B] text-[#0B1424] text-[10px] font-bold px-2.5 py-0.5 leading-tight tracking-wide`}
                    >
                      {isUrdu ? 'نیا' : 'New'}
                    </span>
                  )}

                  {/* Template Card Header Row */}
                  <div className="px-3.5 sm:px-4 py-3.5 flex items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedTemplateKey((prev) =>
                          prev === tpl.key ? null : tpl.key
                        )
                      }
                      className="flex items-center gap-3 min-w-0 flex-1 text-start"
                    >
                      <div className="h-9 w-9 flex items-center justify-center shrink-0">
                        <Icon
                          className={`h-[26px] w-[26px] stroke-[1.7] ${
                            isFeatured
                              ? 'text-[#E0B55E]'
                              : 'text-[#C28F33] dark:text-[#D6A64B]'
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[14.5px] font-semibold leading-snug truncate">
                          {tplLang === 'ur' ? tpl.titleUr : tpl.titleEn}
                        </div>
                        <div
                          className={`text-[11.5px] truncate ${
                            isFeatured
                              ? 'text-[#B8C4D4]'
                              : 'text-[#647082] dark:text-[#9BA8BA]'
                          }`}
                        >
                          {tplLang === 'ur' ? tpl.subtitleUr : tpl.subtitleEn}
                        </div>
                      </div>
                    </button>

                    {/* Individual English / اردو Language Selector Pill */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div
                        role="group"
                        aria-label={`${tpl.titleEn} language`}
                        className={`inline-flex items-center rounded-full p-[2px] border ${
                          isFeatured
                            ? 'bg-[#0B1424] border-white/18'
                            : 'bg-[#F3F1EA] dark:bg-[#0B1424] border-[#0B1424]/14 dark:border-white/16'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setTplLang(tpl.key, 'en')}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                            tplLang === 'en'
                              ? 'bg-gradient-to-r from-[#D6A64B] to-[#E5BE6D] text-[#0B1424]'
                              : isFeatured
                                ? 'text-[#CBD5E1] hover:text-white'
                                : 'text-[#4B5565] dark:text-[#CBD5E1]'
                          }`}
                        >
                          English
                        </button>
                        <button
                          type="button"
                          onClick={() => setTplLang(tpl.key, 'ur')}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                            tplLang === 'ur'
                              ? 'bg-gradient-to-r from-[#D6A64B] to-[#E5BE6D] text-[#0B1424]'
                              : isFeatured
                                ? 'text-[#CBD5E1] hover:text-white'
                                : 'text-[#4B5565] dark:text-[#CBD5E1]'
                          }`}
                        >
                          اردو
                        </button>
                      </div>

                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-label={isUrdu ? 'پیش منظر کھولیں' : 'Toggle template preview'}
                        onClick={() =>
                          setExpandedTemplateKey((prev) =>
                            prev === tpl.key ? null : tpl.key
                          )
                        }
                        className="p-1 text-[#8C96A5] hover:text-[#D6A64B]"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <Chevron className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Live Preview + Edit / Use Actions */}
                  {isExpanded && (
                    <div
                      className={`px-4 pb-4 pt-3 border-t space-y-3 ${
                        isFeatured
                          ? 'bg-[#0B1424]/70 border-white/10'
                          : 'bg-[#F8F7F3]/80 dark:bg-[#0B1424]/65 border-[#0B1424]/8 dark:border-white/8'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#647082] dark:text-[#9BA8BA]">
                        <span>
                          {tplLang === 'ur'
                            ? `پیش منظر (${previewCustomerName || 'نمونہ: احمد'})`
                            : `Preview (${previewCustomerName || 'Sample: Ahmed'})`}
                        </span>
                        <span className="tabular-nums">
                          {tplMetrics.charCount} {isUrdu ? 'حروف' : 'chars'} •{' '}
                          {tplMetrics.segments} SMS (
                          {tplMetrics.encoding === 'unicode' ? 'Unicode' : 'GSM-7'})
                        </span>
                      </div>

                      <div
                        dir={tplLang === 'ur' ? 'rtl' : 'ltr'}
                        className={`rounded-2xl p-3.5 text-[13px] whitespace-pre-wrap leading-relaxed border ${
                          isFeatured
                            ? 'bg-[#101C30] border-white/10 text-[#F8F7F3]'
                            : 'bg-white dark:bg-[#101C30] border-[#0B1424]/10 dark:border-white/10 text-[#0B1424] dark:text-[#F8F7F3]'
                        } ${tplLang === 'ur' ? 'text-right' : 'text-left'}`}
                      >
                        {resolvedPreview ||
                          (tplLang === 'ur'
                            ? 'اپنا پیغام لکھنے کے لیے استعمال کریں پر ٹیپ کریں...'
                            : 'Tap Use Template to write your own custom message...')}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenTemplateEditor(tpl, tplLang)}
                          className={`min-h-[38px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            isFeatured
                              ? 'border-white/20 text-[#E5BE6D] hover:bg-white/6'
                              : 'border-[#0B1424]/15 dark:border-white/18 text-[#0B1424] dark:text-[#E5BE6D] hover:border-[#D6A64B]'
                          }`}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>{isUrdu ? 'ترمیم کریں' : 'Edit Template'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleUseBilingualTemplate(tpl, tplLang)}
                          className="min-h-[38px] px-4 rounded-full bg-[#D6A64B] hover:bg-[#E0B55E] text-[#0B1424] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>
                            {tplLang === 'ur'
                              ? 'اردو پیغام استعمال کریں'
                              : 'Use English Template'}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* User-created Custom Templates saved in SQLite */}
            {userSavedTemplates.length > 0 && (
              <div className="pt-1 space-y-2">
                <div className="px-1 text-[11px] font-semibold uppercase tracking-wider text-[#647082] dark:text-[#9BA8BA]">
                  {isUrdu ? 'آپ کے محفوظ کردہ ٹیمپلیٹس' : 'Your Saved Templates'}
                </div>
                {userSavedTemplates.map((utpl) => (
                  <div
                    key={utpl.id}
                    className="rounded-[16px] bg-white dark:bg-[#0F1B2E] border border-[#0B1424]/10 dark:border-white/12 px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onChangeMessage(utpl.body);
                        openComposerAndFocus();
                      }}
                      className="min-w-0 flex-1 text-start"
                    >
                      <div className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3] truncate">
                        {utpl.title}
                      </div>
                      <p
                        dir="auto"
                        className="mt-0.5 text-xs text-[#647082] dark:text-[#9BA8BA] line-clamp-1"
                      >
                        {utpl.body}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDeleteTemplate(utpl.id)}
                      aria-label={t(language, 'delete')}
                      className="h-9 w-9 rounded-full flex items-center justify-center text-rose-500 hover:bg-rose-500/10 shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SECTION: Compose Message */}
        <section ref={composerSectionRef} className="space-y-3 scroll-mt-4">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="w-[3.5px] h-[18px] rounded-full bg-gradient-to-b from-[#E5BC6A] to-[#B8862D] shrink-0"
              />
              <h2 className="font-display text-[20px] font-medium tracking-tight text-[#0B1424] dark:text-[#F8F7F3]">
                {isUrdu ? 'پیغام تحریر کریں' : 'Compose Message'}
              </h2>
            </div>

            {/* Quiet utility pills to preserve Schedule & History navigation */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate('sms_schedule')}
                className="px-2.5 py-1 rounded-full border border-[#0B1424]/14 dark:border-white/14 bg-white dark:bg-[#0F1B2E] text-[11px] font-medium text-[#4B5565] dark:text-[#CBD5E1] hover:border-[#D6A64B] inline-flex items-center gap-1"
              >
                <CalendarClock className="h-3.5 w-3.5 text-[#D6A64B]" />
                <span>{isUrdu ? 'شیڈول' : 'Schedule'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('sms_history')}
                className="px-2.5 py-1 rounded-full border border-[#0B1424]/14 dark:border-white/14 bg-white dark:bg-[#0F1B2E] text-[11px] font-medium text-[#4B5565] dark:text-[#CBD5E1] hover:border-[#D6A64B] inline-flex items-center gap-1"
              >
                <History className="h-3.5 w-3.5 text-[#D6A64B]" />
                <span className="tabular-nums">
                  {isUrdu ? 'ہسٹری' : 'History'}
                  {historyCount > 0 ? ` (${historyCount})` : ''}
                </span>
              </button>
            </div>
          </div>

          {/* Matching Preview Card: Write Your Message */}
          <button
            type="button"
            aria-expanded={composerOpen}
            onClick={() => setComposerOpen((prev) => !prev)}
            className="w-full rounded-[18px] bg-white dark:bg-[#0F1B2E] border border-[#0B1424]/12 dark:border-white/14 px-4 sm:px-5 py-4 flex items-center justify-between gap-3 text-start hover:border-[#D6A64B]/60 transition-colors shadow-[0_2px_10px_rgba(11,20,36,0.04)] dark:shadow-none"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <Pencil className="h-6 w-6 text-[#C28F33] dark:text-[#E0B55E] stroke-[1.8] shrink-0" />
              <div className="min-w-0">
                <div className="text-[15.5px] font-semibold text-[#0B1424] dark:text-[#F8F7F3] leading-snug">
                  {isUrdu ? 'اپنا پیغام لکھیں' : 'Write Your Message'}
                </div>
                <div className="text-[12px] text-[#647082] dark:text-[#9BA8BA] truncate">
                  {message.trim()
                    ? isUrdu
                      ? `${selectedValidRecipients.length} گاہک منتخب • پیغام تیار ہے`
                      : `${selectedValidRecipients.length} recipient${selectedValidRecipients.length === 1 ? '' : 's'} selected • Draft ready`
                    : isUrdu
                      ? 'پیشہ ورانہ پیغام تیار کریں اور گاہک منتخب کریں'
                      : 'Create a professional message'}
                </div>
              </div>
            </div>
            {composerOpen ? (
              <ChevronDown className="h-5 w-5 text-[#8C96A5] shrink-0" />
            ) : (
              <Chevron className="h-5 w-5 text-[#8C96A5] shrink-0" />
            )}
          </button>

          {/* Full Existing SmsComposerSection (Preserved & Enhanced!) */}
          {composerOpen && (
            <SmsComposerSection
              language={language}
              shop={shop}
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
          )}

          {formError && (
            <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-500/40 p-3.5 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Primary Brushed-Gold Pill CTA matching preview */}
          <button
            type="button"
            onClick={() => void handleOpenConfirm()}
            className="w-full min-h-[60px] rounded-full bg-gradient-to-b from-[#E8C272] via-[#D6A64B] to-[#C28E32] hover:brightness-105 active:scale-[0.995] text-[#0B1424] px-6 py-2.5 flex flex-col items-center justify-center shadow-[0_10px_26px_rgba(214,166,75,0.28)] transition"
          >
            <span className="inline-flex items-center gap-2 text-[17px] font-bold leading-tight">
              <Send className="h-4.5 w-4.5 fill-current" />
              <span>
                {selectedValidRecipients.length > 0
                  ? isUrdu
                    ? `پیغام بھیجیں (${selectedValidRecipients.length})`
                    : `Send Message (${selectedValidRecipients.length})`
                  : isUrdu
                    ? 'پیغام بھیجیں'
                    : 'Send Message'}
              </span>
            </span>
            <span className="text-[11.5px] font-medium text-[#0B1424]/80 leading-tight mt-0.5">
              {isUrdu
                ? 'اپنے گاہکوں تک فوری طور پر پہنچیں'
                : 'Reach your customers instantly'}
            </span>
          </button>

          <p className="text-[11px] text-center text-[#7A879A] dark:text-[#8C96A5] px-2 leading-relaxed">
            {t(language, 'smsPlayPolicyNote')}
          </p>
        </section>

        {/* Bottom Brand Tagline */}
        <footer className="pt-1 pb-1 flex items-center justify-center gap-3">
          <span
            aria-hidden="true"
            className="h-px flex-1 max-w-[72px] bg-gradient-to-r from-transparent to-[#D6A64B]/70"
          />
          <p className="font-display italic text-[13px] tracking-wide text-[#9F7422] dark:text-[#D6A64B] text-center whitespace-nowrap">
            {isUrdu
              ? 'ٹیلر میٹ — اسمارٹ۔ سادہ۔ پیشہ ورانہ۔'
              : 'TailorMate — Smart. Simple. Professional.'}
          </p>
          <span
            aria-hidden="true"
            className="h-px flex-1 max-w-[72px] bg-gradient-to-l from-transparent to-[#D6A64B]/70"
          />
        </footer>
      </div>

      {/* Edit Built-in Bilingual Template Modal */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 bg-[#050A14]/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/12 dark:border-[#D6A64B]/40 p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#0B1424]/10 dark:border-white/10">
              <h3 className="font-display text-lg font-medium text-[#0B1424] dark:text-[#F8F7F3] truncate">
                {editActiveLang === 'ur' ? editingTemplate.titleUr : editingTemplate.titleEn}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTplKey(null)}
                className="h-9 w-9 rounded-full flex items-center justify-center text-[#8C96A5] hover:bg-white/10"
                aria-label={t(language, 'cancel')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-full border border-[#0B1424]/15 dark:border-white/15 bg-[#F8F7F3] dark:bg-[#0B1424] p-0.5">
                <button
                  type="button"
                  onClick={() => setEditActiveLang('en')}
                  className={`px-3.5 py-1 rounded-full text-xs font-semibold ${
                    editActiveLang === 'en'
                      ? 'bg-[#D6A64B] text-[#0B1424]'
                      : 'text-[#4B5565] dark:text-[#CBD5E1]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setEditActiveLang('ur')}
                  className={`px-3.5 py-1 rounded-full text-xs font-semibold ${
                    editActiveLang === 'ur'
                      ? 'bg-[#D6A64B] text-[#0B1424]'
                      : 'text-[#4B5565] dark:text-[#CBD5E1]'
                  }`}
                >
                  اردو
                </button>
              </div>

              <button
                type="button"
                onClick={async () => {
                  await onResetBilingualTemplate(editingTemplate.key);
                  setEditingTplKey(null);
                }}
                className="inline-flex items-center gap-1 text-xs text-[#647082] dark:text-[#9BA8BA] hover:text-[#D6A64B]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{isUrdu ? 'ڈیفالٹ بحال کریں' : 'Reset Default'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SMS_VARIABLES.map((v) => (
                <button
                  key={v.token}
                  type="button"
                  onClick={() => {
                    if (editActiveLang === 'ur') {
                      setEditDraftUr((prev) => `${prev}${prev && !prev.endsWith(' ') && !prev.endsWith('\n') ? ' ' : ''}${v.token}`);
                    } else {
                      setEditDraftEn((prev) => `${prev}${prev && !prev.endsWith(' ') && !prev.endsWith('\n') ? ' ' : ''}${v.token}`);
                    }
                  }}
                  className="px-2.5 py-1 rounded-full bg-[#0B1424]/[0.05] dark:bg-[#17263B] border border-[#D6A64B]/35 text-[11px] font-medium text-[#9F7422] dark:text-[#E5BE6D]"
                >
                  + {v.token}
                </button>
              ))}
            </div>

            <textarea
              rows={6}
              dir={editActiveLang === 'ur' ? 'rtl' : 'ltr'}
              value={editActiveLang === 'ur' ? editDraftUr : editDraftEn}
              onChange={(e) =>
                editActiveLang === 'ur'
                  ? setEditDraftUr(e.target.value)
                  : setEditDraftEn(e.target.value)
              }
              className={`w-full rounded-2xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 p-3.5 text-sm text-[#0B1424] dark:text-[#F8F7F3] focus:outline-none focus:border-[#D6A64B] leading-relaxed ${
                editActiveLang === 'ur' ? 'text-right' : 'text-left'
              }`}
            />

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setEditingTplKey(null)}
                className="min-h-[44px] rounded-full border border-[#0B1424]/15 dark:border-white/18 text-xs font-semibold text-[#0B1424] dark:text-[#F8F7F3]"
              >
                {t(language, 'cancel')}
              </button>
              <button
                type="button"
                disabled={savingTplEdit}
                onClick={() => void handleSaveTemplateEdit()}
                className="min-h-[44px] rounded-full bg-[#D6A64B] hover:bg-[#E0B55E] text-[#0B1424] text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                {savingTplEdit && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{t(language, 'save')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Custom Template Modal */}
      {createCustomOpen && (
        <div className="fixed inset-0 z-50 bg-[#050A14]/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/12 dark:border-[#D6A64B]/40 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-medium text-[#0B1424] dark:text-[#F8F7F3]">
                {isUrdu ? 'نیا کسٹم ٹیمپلیٹ بنائیں' : 'Create Custom Template'}
              </h3>
              <button
                type="button"
                onClick={() => setCreateCustomOpen(false)}
                className="h-9 w-9 rounded-full flex items-center justify-center text-[#8C96A5]"
                aria-label={t(language, 'cancel')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={isUrdu ? 'ٹیمپلیٹ کا نام (مثلاً عید مبارک)' : 'Template name (e.g. Suit Ready)'}
              className="w-full min-h-[46px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 text-sm text-[#0B1424] dark:text-[#F8F7F3] focus:outline-none focus:border-[#D6A64B]"
            />

            <div className="flex flex-wrap gap-1.5">
              {SMS_VARIABLES.map((v) => (
                <button
                  key={v.token}
                  type="button"
                  onClick={() =>
                    setCustomBody(
                      (prev) =>
                        `${prev}${prev && !prev.endsWith(' ') && !prev.endsWith('\n') ? ' ' : ''}${v.token}`
                    )
                  }
                  className="px-2.5 py-1 rounded-full bg-[#0B1424]/[0.05] dark:bg-[#17263B] border border-[#D6A64B]/35 text-[11px] font-medium text-[#9F7422] dark:text-[#E5BE6D]"
                >
                  + {v.token}
                </button>
              ))}
            </div>

            <textarea
              rows={5}
              dir="auto"
              value={customBody}
              onChange={(e) => setCustomBody(e.target.value)}
              placeholder={
                isUrdu
                  ? 'اپنا پیغام لکھیں...'
                  : 'Dear [Customer Name], your order at [Shop Name] is ready...'
              }
              className="w-full rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 p-3.5 text-sm text-[#0B1424] dark:text-[#F8F7F3] focus:outline-none focus:border-[#D6A64B]"
            />

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setCreateCustomOpen(false)}
                className="min-h-[44px] rounded-full border border-[#0B1424]/15 dark:border-white/18 text-xs font-semibold"
              >
                {t(language, 'cancel')}
              </button>
              <button
                type="button"
                disabled={savingCustom || !customBody.trim()}
                onClick={() => void handleCreateCustomTemplate()}
                className="min-h-[44px] rounded-full bg-[#D6A64B] hover:bg-[#E0B55E] text-[#0B1424] text-xs font-bold disabled:opacity-50"
              >
                {isUrdu ? 'محفوظ کریں اور استعمال کریں' : 'Save & Use'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Send Modal (Shows Selected Recipient(s) & Final Resolved Message) */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-[#050A14]/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-[#D6A64B]/40 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="text-center space-y-2">
              <div className="h-14 w-14 rounded-2xl bg-[#0B1424] border border-[#D6A64B]/50 text-[#D6A64B] flex items-center justify-center mx-auto">
                <MailCheck className="h-7 w-7" />
              </div>
              <h3 className="font-display text-xl font-medium text-[#0B1424] dark:text-[#F8F7F3]">
                {t(language, 'confirmSendTitle')}
              </h3>
            </div>

            {/* Selected Recipients Summary */}
            <div className="rounded-2xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/10 dark:border-white/10 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#D6A64B]" />
                  <span>{t(language, 'recipientsLabel')}</span>
                </span>
                <span className="text-[#9F7422] dark:text-[#D6A64B] tabular-nums">
                  {selectedValidRecipients.length}{' '}
                  {selectedValidRecipients.length === 1
                    ? t(language, 'customerWord')
                    : t(language, 'customersWord')}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                {selectedValidRecipients.slice(0, 6).map((r) => (
                  <span
                    key={r.customerId}
                    className="px-2.5 py-0.5 rounded-full bg-white dark:bg-[#17263B] border border-[#0B1424]/10 dark:border-white/10 text-[11px] text-[#0B1424] dark:text-[#E2E8F0]"
                  >
                    {r.customerName} ({r.phoneNumber})
                  </span>
                ))}
                {selectedValidRecipients.length > 6 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#D6A64B]/15 text-[11px] font-semibold text-[#9F7422] dark:text-[#E5BE6D]">
                    +{selectedValidRecipients.length - 6} {isUrdu ? 'مزید' : 'more'}
                  </span>
                )}
              </div>
            </div>

            {/* Final Resolved Message */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0B1424] dark:text-[#CBD2DC]">
                <span>
                  {selectedValidRecipients.length > 1 && hasPersonalizationVariables(message)
                    ? isUrdu
                      ? `حتمی پیغام (${selectedValidRecipients[0].customerName} کے لیے):`
                      : `Final message (for ${selectedValidRecipients[0].customerName}):`
                    : `${t(language, 'previewMessage')}:`}
                </span>
                <span className="text-[11px] font-normal text-[#647082] dark:text-[#9BA8BA] tabular-nums">
                  {confirmMetrics.charCount} / {confirmMetrics.segments} SMS
                </span>
              </div>
              <div
                className="rounded-2xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#D6A64B]/35 p-3.5 text-sm text-[#0B1424] dark:text-[#F8F7F3] max-h-40 overflow-y-auto whitespace-pre-wrap leading-relaxed"
                dir="auto"
              >
                {confirmResolvedPreview}
              </div>
              {selectedValidRecipients.length > 1 && hasPersonalizationVariables(message) && (
                <p className="text-[11px] text-[#647082] dark:text-[#9BA8BA]">
                  {isUrdu
                    ? 'ہر گاہک کو اُس کے اپنے نام کے ساتھ ذاتی پیغام بھیجا جائے گا۔'
                    : 'Each recipient will automatically receive this message personalized with their own name.'}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-2 text-[#4B5565] dark:text-[#CBD2DC]">
                <Smartphone className="h-4 w-4 text-[#D6A64B]" />
                <span>{t(language, 'selectedSimLabel')}:</span>
              </span>
              <span className="font-bold text-[#0B1424] dark:text-white truncate max-w-[190px]">
                {selectedSimLabel}
              </span>
            </div>

            <p className="text-[11.5px] text-[#4B5565] dark:text-[#CBD2DC] bg-[#F8F7F3] dark:bg-[#0B1424] rounded-xl p-3 leading-relaxed">
              {t(language, 'carrierChargesNote')}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="min-h-[46px] rounded-full border border-[#0B1424]/15 dark:border-white/20 text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]"
              >
                {t(language, 'cancel')}
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmSend()}
                className="min-h-[46px] rounded-full bg-[#D6A64B] hover:bg-[#E0B55E] text-[#0B1424] text-sm font-bold"
              >
                {t(language, 'confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dispatching & Honest Live Result Modal */}
      {(dispatching || activeBatchId) && (
        <div className="fixed inset-0 z-50 bg-[#050A14]/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/15 p-6 shadow-2xl space-y-5 max-h-[88vh] flex flex-col">
            <div className="text-center space-y-2">
              {dispatching || pendingCount > 0 ? (
                <Loader2 className="h-12 w-12 text-[#D6A64B] animate-spin mx-auto" />
              ) : failedCount > 0 && sentOrDeliveredCount === 0 ? (
                <XCircle className="h-12 w-12 text-red-500 mx-auto" />
              ) : (
                <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
              )}

              <h3 className="font-display text-xl font-medium text-[#0B1424] dark:text-[#F8F7F3]">
                {dispatching || pendingCount > 0
                  ? t(language, 'smsSendingTitle')
                  : failedCount > 0 && sentOrDeliveredCount === 0
                    ? isUrdu
                      ? 'ایس ایم ایس نہیں بھیجا جا سکا'
                      : 'SMS Could Not Be Sent'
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
                className="min-h-[46px] rounded-full border border-[#0B1424]/15 dark:border-white/20 text-xs font-bold text-[#0B1424] dark:text-[#F8F7F3]"
              >
                {t(language, 'smsHistory')}
              </button>
              <button
                type="button"
                disabled={dispatching}
                onClick={() => setActiveBatchId(null)}
                className="min-h-[46px] rounded-full bg-[#D6A64B] hover:bg-[#E0B55E] text-[#0B1424] text-sm font-bold disabled:opacity-50"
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
