import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  Loader2,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { isRtl } from '../i18n/translations';
import {
  Language,
  ShopProfile,
  SmsPermissionsSnapshot,
  WelcomeSmsSettings,
} from '../types/models';
import {
  DEFAULT_WELCOME_TEMPLATE_EN,
  DEFAULT_WELCOME_TEMPLATE_UR,
  formatFriendlySmsTimestamp,
  renderPersonalizedSms,
  SMS_VARIABLES,
} from '../utils/smsTemplates';
import { analyzeSmsMessage, validateCustomerPhone } from '../utils/smsUtils';

interface WelcomeSmsEditorCardProps {
  language: Language;
  shop: ShopProfile;
  settings: WelcomeSmsSettings;
  isAndroidNative: boolean;
  permissions: SmsPermissionsSnapshot;
  hasActiveSim: boolean;
  airplaneMode: boolean;
  onRequestPermissions: () => Promise<SmsPermissionsSnapshot>;
  onUpdateSettings: (
    updates: Partial<Omit<WelcomeSmsSettings, 'updatedAt'>>
  ) => Promise<void>;
  onSendTestWelcomeSms: (payload: {
    phoneNumber: string;
    message: string;
    language: Language;
  }) => Promise<{ ok: boolean; statusText: string }>;
}

export const WelcomeSmsEditorCard: React.FC<WelcomeSmsEditorCardProps> = ({
  language,
  shop,
  settings,
  isAndroidNative,
  permissions,
  hasActiveSim,
  airplaneMode,
  onRequestPermissions,
  onUpdateSettings,
  onSendTestWelcomeSms,
}) => {
  const rtl = isRtl(language);
  const isUrdu = language === 'ur';

  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [activeEditorLang, setActiveEditorLang] = useState<Language>(
    settings.defaultLanguage
  );
  const [draftEn, setDraftEn] = useState(settings.templateEn);
  const [draftUr, setDraftUr] = useState(settings.templateUr);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Explicit activation confirmation modal
  const [enableModalOpen, setEnableModalOpen] = useState(false);
  const [enabling, setEnabling] = useState(false);

  // Test message drawer
  const [testOpen, setTestOpen] = useState(false);
  const [testPhone, setTestPhone] = useState(shop.phone || '');
  const [testSending, setTestSending] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  useEffect(() => {
    setDraftEn(settings.templateEn);
    setDraftUr(settings.templateUr);
  }, [settings.templateEn, settings.templateUr]);

  const currentTemplateText = activeEditorLang === 'ur' ? draftUr : draftEn;
  const setCurrentTemplateText = (next: string) => {
    if (activeEditorLang === 'ur') {
      setDraftUr(next);
    } else {
      setDraftEn(next);
    }
  };

  const previewText = useMemo(() => {
    return renderPersonalizedSms(currentTemplateText, {
      customerName: activeEditorLang === 'ur' ? 'احمد' : 'Ahmed',
      shopName: shop.shopName || 'TailorMate Studio',
      ownerName: shop.ownerName || '',
      shopPhone: shop.phone || '',
      languageHint: activeEditorLang,
    });
  }, [currentTemplateText, activeEditorLang, shop.shopName, shop.ownerName, shop.phone]);

  const previewMetrics = useMemo(() => analyzeSmsMessage(previewText), [previewText]);

  const handleTogglePress = async () => {
    if (settings.enabled) {
      await onUpdateSettings({ enabled: false });
      return;
    }
    setEnableModalOpen(true);
  };

  const handleConfirmEnable = async () => {
    setEnabling(true);
    try {
      if (
        isAndroidNative &&
        (permissions.sms !== 'granted' || permissions.phoneState !== 'granted')
      ) {
        await onRequestPermissions();
      }
      await onUpdateSettings({ enabled: true });
      setEnableModalOpen(false);
    } finally {
      setEnabling(false);
    }
  };

  const handleSaveTemplates = async () => {
    setSaving(true);
    try {
      await onUpdateSettings({
        templateEn: draftEn.trim() || DEFAULT_WELCOME_TEMPLATE_EN,
        templateUr: draftUr.trim() || DEFAULT_WELCOME_TEMPLATE_UR,
      });
      setEditing(false);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2600);
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    if (activeEditorLang === 'ur') {
      setDraftUr(DEFAULT_WELCOME_TEMPLATE_UR);
    } else {
      setDraftEn(DEFAULT_WELCOME_TEMPLATE_EN);
    }
  };

  const handleInsertVariable = (token: string) => {
    if (!editing) setEditing(true);
    const current = currentTemplateText;
    const spacer = current && !current.endsWith(' ') && !current.endsWith('\n') ? ' ' : '';
    setCurrentTemplateText(`${current}${spacer}${token}`);
  };

  const handleSendTest = async () => {
    setTestResult(null);
    const check = validateCustomerPhone(testPhone);
    if (!check.valid) {
      setTestResult({
        ok: false,
        text: isUrdu
          ? 'براہ کرم ٹیسٹ پیغام کے لیے درست موبائل نمبر درج کریں۔'
          : 'Please enter a valid mobile number to send a test SMS.',
      });
      return;
    }
    setTestSending(true);
    try {
      const res = await onSendTestWelcomeSms({
        phoneNumber: check.sanitized,
        message: previewText,
        language: activeEditorLang,
      });
      setTestResult({ ok: res.ok, text: res.statusText });
    } finally {
      setTestSending(false);
    }
  };

  const needsPermission =
    isAndroidNative && permissions.sms !== 'granted';

  return (
    <section
      aria-label={isUrdu ? 'خودکار خوش آمدید پیغام' : 'Automatic Welcome Message'}
      className="rounded-[22px] bg-[#0F1B2E] text-[#F8F7F3] border border-[#D6A64B]/60 shadow-[0_14px_34px_rgba(4,10,22,0.45)] overflow-hidden"
    >
      {/* Top Hero Card Row matching preview */}
      <div className="p-4 sm:p-5 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="pt-0.5 shrink-0">
              <Sparkles className="h-7 w-7 text-[#E0B55E] stroke-[1.75]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-[20px] sm:text-[22px] font-medium text-[#F8F7F3] leading-tight tracking-tight">
                {isUrdu ? 'خودکار خوش آمدید پیغام' : 'Automatic Welcome Message'}
              </h2>
              <p className="mt-1 text-[12.5px] text-[#B8C4D4] leading-snug">
                {isUrdu
                  ? 'نئے گاہکوں کو خودکار شکریہ اور خوش آمدید پیغام بھیجیں'
                  : 'Send a thank you message to new customers automatically'}
              </p>
            </div>
          </div>

          {/* Large Gold iOS Toggle Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={settings.enabled}
            aria-label={isUrdu ? 'خودکار خوش آمدید پیغام فعال کریں' : 'Toggle automatic welcome message'}
            onClick={() => void handleTogglePress()}
            className={`relative inline-flex h-[32px] w-[58px] shrink-0 items-center rounded-full transition-colors mt-0.5 ${
              settings.enabled
                ? 'bg-gradient-to-r from-[#C8963B] to-[#E5BE6D]'
                : 'bg-white/18'
            }`}
          >
            <span
              className={`inline-block h-[26px] w-[26px] transform rounded-full bg-white shadow-md transition-transform ${
                settings.enabled
                  ? rtl
                    ? '-translate-x-[29px]'
                    : 'translate-x-[29px]'
                  : rtl
                    ? '-translate-x-[3px]'
                    : 'translate-x-[3px]'
              }`}
            />
          </button>
        </div>

        {/* Inner Status Pill Bar matching preview */}
        <div className="rounded-2xl bg-[#0B1424]/85 border border-white/12 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[12px]">
          <div className="inline-flex items-center gap-2 min-w-0">
            <Send
              className={`h-3.5 w-3.5 shrink-0 ${
                settings.enabled ? 'text-emerald-400' : 'text-[#9BA8BA]'
              }`}
            />
            <span
              className={`font-medium truncate ${
                settings.enabled ? 'text-emerald-400' : 'text-[#9BA8BA]'
              }`}
            >
              {settings.enabled
                ? isUrdu
                  ? 'خوش آمدید پیغام فعال ہے'
                  : 'Welcome Message is Active'
                : isUrdu
                  ? 'خودکار پیغام بند ہے'
                  : 'Automatic Welcome is Off'}
            </span>
          </div>

          <span aria-hidden="true" className="hidden sm:inline-block h-3.5 w-px bg-white/15" />

          <div className="inline-flex items-center gap-1.5 text-[#CBD5E1] tabular-nums">
            <Clock className="h-3.5 w-3.5 text-[#D6A64B] shrink-0" />
            <span>
              {isUrdu ? 'آخری پیغام: ' : 'Last Sent: '}
              {formatFriendlySmsTimestamp(settings.lastSentAt, language)}
            </span>
          </div>
        </div>

        {/* Android SMS permission warning when enabled without permission */}
        {settings.enabled && needsPermission && (
          <div className="rounded-xl bg-amber-500/12 border border-amber-400/40 px-3 py-2.5 flex items-center justify-between gap-2 text-[11.5px] text-amber-200">
            <span className="inline-flex items-center gap-2 min-w-0">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-300" />
              <span className="truncate">
                {isUrdu
                  ? 'اینڈرائیڈ ایس ایم ایس اجازت درکار ہے'
                  : 'Android SMS permission required to send'}
              </span>
            </span>
            <button
              type="button"
              onClick={() => void onRequestPermissions()}
              className="px-2.5 py-1 rounded-full bg-[#D6A64B] text-[#0B1424] font-semibold text-[11px] shrink-0"
            >
              {isUrdu ? 'اجازت دیں' : 'Grant'}
            </button>
          </div>
        )}

        {/* Toggle Button for Dedicated Automatic Welcome Editor */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="text-[11px] text-[#9BA8BA]">
            {isUrdu
              ? `ڈیفالٹ زبان: ${settings.defaultLanguage === 'ur' ? 'اردو' : 'English'} • سم ایس ایم ایس چارجز لاگو ہو سکتے ہیں`
              : `Default: ${settings.defaultLanguage === 'ur' ? 'اردو' : 'English'} • Carrier SMS charges may apply`}
          </div>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D6A64B]/55 bg-[#0B1424]/70 hover:bg-[#D6A64B]/12 text-[11.5px] font-semibold text-[#E5BE6D] shrink-0 transition-colors"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{isUrdu ? 'ٹیمپلیٹ ترتیب دیں' : 'Edit Template'}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Expandable Dedicated Automatic Welcome Message Editor */}
      {expanded && (
        <div className="border-t border-white/10 bg-[#0B1424]/75 p-4 sm:p-5 space-y-4">
          {/* Default Language Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-[#F8F7F3]">
                {isUrdu ? 'خودکار پیغام کی ڈیفالٹ زبان' : 'Default Welcome Language'}
              </div>
              <div className="text-[11px] text-[#9BA8BA]">
                {isUrdu
                  ? 'نئے گاہک کو یہ زبان خودکار بھیجی جائے گی'
                  : 'Used when automatically welcoming a new customer'}
              </div>
            </div>
            <div className="inline-flex items-center rounded-full border border-white/15 bg-[#101C30] p-0.5">
              <button
                type="button"
                onClick={() => {
                  void onUpdateSettings({ defaultLanguage: 'en' });
                  setActiveEditorLang('en');
                }}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                  settings.defaultLanguage === 'en'
                    ? 'bg-[#D6A64B] text-[#0B1424]'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => {
                  void onUpdateSettings({ defaultLanguage: 'ur' });
                  setActiveEditorLang('ur');
                }}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                  settings.defaultLanguage === 'ur'
                    ? 'bg-[#D6A64B] text-[#0B1424]'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                اردو
              </button>
            </div>
          </div>

          {/* Template Language View/Edit Switcher */}
          <div className="flex items-center justify-between gap-2 border-t border-white/8 pt-3.5">
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveEditorLang('en')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  activeEditorLang === 'en'
                    ? 'bg-[#D6A64B]/18 border-[#D6A64B] text-[#E5BE6D]'
                    : 'border-white/12 text-[#9BA8BA] hover:text-white'
                }`}
              >
                {isUrdu ? 'انگلش ٹیمپلیٹ' : 'English Template'}
              </button>
              <button
                type="button"
                onClick={() => setActiveEditorLang('ur')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  activeEditorLang === 'ur'
                    ? 'bg-[#D6A64B]/18 border-[#D6A64B] text-[#E5BE6D]'
                    : 'border-white/12 text-[#9BA8BA] hover:text-white'
                }`}
              >
                {isUrdu ? 'اردو ٹیمپلیٹ' : 'اردو Template'}
              </button>
            </div>

            {!editing ? (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6A64B] hover:text-[#E5BE6D]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>{isUrdu ? 'ترمیم کریں' : 'Edit'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetDefaults}
                className="inline-flex items-center gap-1 text-[11.5px] text-[#9BA8BA] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{isUrdu ? 'ڈیفالٹ بحال کریں' : 'Reset Default'}</span>
              </button>
            )}
          </div>

          {/* Template Editor Textarea when editing */}
          {editing && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {SMS_VARIABLES.map((v) => (
                  <button
                    key={v.token}
                    type="button"
                    onClick={() => handleInsertVariable(v.token)}
                    className="px-2.5 py-1 rounded-full bg-[#17263B] border border-[#D6A64B]/35 text-[11px] font-medium text-[#E5BE6D] hover:bg-[#D6A64B]/15"
                  >
                    + {v.token}
                  </button>
                ))}
              </div>

              <textarea
                rows={6}
                dir={activeEditorLang === 'ur' ? 'rtl' : 'ltr'}
                value={currentTemplateText}
                onChange={(e) => setCurrentTemplateText(e.target.value)}
                className={`w-full rounded-2xl bg-[#101C30] border border-[#D6A64B]/45 p-3.5 text-sm text-[#F8F7F3] focus:outline-none focus:border-[#D6A64B] leading-relaxed ${
                  activeEditorLang === 'ur' ? 'text-right font-urdu' : 'text-left'
                }`}
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraftEn(settings.templateEn);
                    setDraftUr(settings.templateUr);
                    setEditing(false);
                  }}
                  className="min-h-[40px] px-4 rounded-full border border-white/15 text-xs font-semibold text-[#CBD5E1]"
                >
                  {isUrdu ? 'منسوخ' : 'Cancel'}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSaveTemplates()}
                  className="min-h-[40px] px-5 rounded-full bg-[#D6A64B] hover:bg-[#E0B55E] text-[#0B1424] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  <span>{isUrdu ? 'ٹیمپلیٹ محفوظ کریں' : 'Save Template'}</span>
                </button>
              </div>
            </div>
          )}

          {savedNotice && (
            <div className="rounded-xl bg-emerald-500/12 border border-emerald-500/40 px-3 py-2 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                {isUrdu
                  ? 'خوش آمدید ٹیمپلیٹ محفوظ ہو گیا۔'
                  : 'Welcome template saved to local database.'}
              </span>
            </div>
          )}

          {/* Live Message Preview */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11.5px] text-[#9BA8BA]">
              <span className="font-semibold text-[#CBD5E1]">
                {isUrdu ? 'لائیو پیغام کا پیش منظر' : 'Live Message Preview'}
              </span>
              <span className="tabular-nums">
                {previewMetrics.charCount} {isUrdu ? 'حروف' : 'chars'} •{' '}
                {previewMetrics.segments} SMS (
                {previewMetrics.encoding === 'unicode' ? 'Unicode' : 'GSM-7'})
              </span>
            </div>
            <div
              dir={activeEditorLang === 'ur' ? 'rtl' : 'ltr'}
              className={`rounded-2xl bg-[#101C30] border border-white/10 p-3.5 text-[13px] text-[#F8F7F3] whitespace-pre-wrap leading-relaxed ${
                activeEditorLang === 'ur' ? 'text-right' : 'text-left'
              }`}
            >
              {previewText}
            </div>
          </div>

          {/* Send Test Message Row */}
          <div className="pt-1 space-y-2.5">
            {!testOpen ? (
              <button
                type="button"
                onClick={() => {
                  setTestOpen(true);
                  setTestResult(null);
                }}
                className="w-full min-h-[42px] rounded-full border border-[#D6A64B]/60 bg-[#101C30] hover:bg-[#D6A64B]/12 text-[#E5BE6D] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isUrdu ? 'ٹیسٹ پیغام بھیجیں' : 'Send Test Message'}</span>
              </button>
            ) : (
              <div className="rounded-2xl bg-[#101C30] border border-[#D6A64B]/35 p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#F8F7F3]">
                    {isUrdu ? 'ٹیسٹ نمبر درج کریں' : 'Send Test SMS via Your SIM'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTestOpen(false)}
                    className="text-[#9BA8BA] hover:text-white p-1"
                    aria-label="Close test sender"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="flex-1 min-h-[42px] rounded-xl bg-[#0B1424] border border-white/15 px-3 text-sm text-[#F8F7F3] placeholder:text-[#7E8BA0] focus:outline-none focus:border-[#D6A64B]"
                  />
                  <button
                    type="button"
                    disabled={testSending}
                    onClick={() => void handleSendTest()}
                    className="min-h-[42px] px-4 rounded-xl bg-[#D6A64B] hover:bg-[#E0B55E] text-[#0B1424] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 disabled:opacity-60"
                  >
                    {testSending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    <span>{isUrdu ? 'بھیجیں' : 'Send'}</span>
                  </button>
                </div>
                {isAndroidNative && (airplaneMode || !hasActiveSim) && (
                  <p className="text-[11px] text-amber-300">
                    {airplaneMode
                      ? isUrdu
                        ? 'ائیرپلین موڈ آن ہے۔ ایس ایم ایس بھیجنے کے لیے بند کریں۔'
                        : 'Airplane mode is on. Turn it off to send SMS.'
                      : isUrdu
                        ? 'کوئی فعال سم کارڈ نہیں ملا۔'
                        : 'No active SIM card detected.'}
                  </p>
                )}
                {testResult && (
                  <div
                    className={`rounded-xl px-3 py-2 text-[11.5px] flex items-start gap-2 ${
                      testResult.ok
                        ? 'bg-emerald-500/12 border border-emerald-500/40 text-emerald-300'
                        : 'bg-rose-500/12 border border-rose-400/40 text-rose-200'
                    }`}
                  >
                    {testResult.ok ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    )}
                    <span>{testResult.text}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Explicit Activation Confirmation Modal */}
      {enableModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#050A14]/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#101C30] border border-[#D6A64B]/45 p-6 shadow-2xl space-y-4 text-[#F8F7F3]">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-[#D6A64B]/15 border border-[#D6A64B]/40 flex items-center justify-center text-[#D6A64B] shrink-0">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-medium leading-tight">
                  {isUrdu ? 'خودکار خوش آمدید ایس ایم ایس فعال کریں؟' : 'Enable Automatic Welcome SMS?'}
                </h3>
                <p className="text-[11.5px] text-[#9BA8BA]">
                  {isUrdu ? 'آپ اسے کسی بھی وقت بند کر سکتے ہیں' : 'You can turn this off at any time'}
                </p>
              </div>
            </div>

            <ul className="space-y-2 text-xs text-[#CBD5E1] leading-relaxed bg-[#0B1424] rounded-2xl p-3.5 border border-white/10">
              <li>
                •{' '}
                {isUrdu
                  ? 'پیغام آپ کے اپنے اینڈرائیڈ موبائل سم سے بھیجا جائے گا — عام سم ایس ایم ایس چارجز لاگو ہو سکتے ہیں۔'
                  : 'Messages are sent using your own Android SIM — standard mobile carrier SMS charges may apply.'}
              </li>
              <li>
                •{' '}
                {isUrdu
                  ? 'صرف اُن نئے گاہکوں کو پیغام جائے گا جن کا فون نمبر درست ہو اور جن کی ایس ایم ایس رضامندی چیک باکس پر نشان لگا ہو۔'
                  : 'Only sent to brand-new customers with a valid phone number when customer SMS consent is checked.'}
              </li>
              <li>
                •{' '}
                {isUrdu
                  ? 'پرانے گاہک میں ترمیم، پروفائل کھولنے یا بیک اپ بحال کرنے پر دوبارہ پیغام نہیں بھیجا جائے گا۔'
                  : 'Never sent when editing existing customers, opening profiles, or restoring backups.'}
              </li>
            </ul>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setEnableModalOpen(false)}
                className="min-h-[44px] rounded-full border border-white/18 text-xs font-semibold text-[#CBD5E1]"
              >
                {isUrdu ? 'منسوخ کریں' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={enabling}
                onClick={() => void handleConfirmEnable()}
                className="min-h-[44px] rounded-full bg-[#D6A64B] hover:bg-[#E0B55E] text-[#0B1424] text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                {enabling && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{isUrdu ? 'فعال کریں' : 'Enable'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
