import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Loader2,
  Mail,
  X,
} from 'lucide-react';
import { isRtl, t } from '../../i18n/translations';
import { Language } from '../../types/models';
import { BrandMark } from '../BrandMark';

interface EmailAuthModalProps {
  open: boolean;
  language: Language;
  initialEmail?: string;
  loading?: boolean;
  onClose: () => void;
  onSubmitLogin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  onSendResetEmail: (email: string) => Promise<{ ok: boolean; error?: string }>;
}

export const EmailAuthModal: React.FC<EmailAuthModalProps> = ({
  open,
  language,
  initialEmail = '',
  loading = false,
  onClose,
  onSubmitLogin,
  onSendResetEmail,
}) => {
  const rtl = isRtl(language);
  const ForwardArrow = rtl ? ArrowLeft : ArrowRight;
  const BackArrow = rtl ? ArrowRight : ArrowLeft;
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setMode('login');
      setEmail((prev) => prev || initialEmail || '');
      setPassword('');
      setShowPassword(false);
      setLocalError(null);
      setResetSent(false);
      setSubmitting(false);
    }
  }, [open, initialEmail]);

  if (!open) return null;

  const isBusy = loading || submitting;

  const switchMode = (nextMode: 'login' | 'reset') => {
    setLocalError(null);
    setResetSent(false);
    setMode(nextMode);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    setLocalError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setLocalError(
        language === 'ur'
          ? 'براہ کرم درست رجسٹرڈ ای میل درج کریں۔'
          : 'Please enter a valid registered email address.'
      );
      return;
    }
    if (password.length < 6) {
      setLocalError(t(language, 'appPasswordMinLenError'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await onSubmitLogin(trimmedEmail, password);
      if (!res.ok) {
        setLocalError(
          res.error ||
            (language === 'ur'
              ? 'لاگ ان ناکام ہوگیا۔ براہ کرم تفصیل چیک کریں۔'
              : 'Sign in failed. Please check your email and password.')
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    setLocalError(null);
    setResetSent(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setLocalError(
        language === 'ur'
          ? 'براہ کرم درست رجسٹرڈ ای میل درج کریں۔'
          : 'Please enter a valid registered email address.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await onSendResetEmail(trimmedEmail);
      if (res.ok) {
        setResetSent(true);
      } else {
        setLocalError(
          res.error ||
            (language === 'ur'
              ? 'ری سیٹ لنک نہیں بھیجا جا سکا۔'
              : 'Could not send reset email. Please try again.')
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-[#060C17]/80 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-auth-modal-title"
    >
      <div className="tm-screen-enter w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[#101C30] text-[#F8F7F3] border border-white/12 shadow-2xl pb-safe">
        {/* Top quiet gold hairline */}
        <div className="h-[2px] w-full bg-[#D6A64B]/70" />

        {/* Mobile sheet grab bar */}
        <div className="sm:hidden flex justify-center pt-2.5" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-white/15" />
        </div>

        {/* Header */}
        <div className="relative px-5 sm:px-6 pt-4 sm:pt-6 pb-4 border-b border-white/8">
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label={t(language, 'cancel')}
            className="absolute top-3.5 sm:top-5 end-4 min-h-[38px] min-w-[38px] rounded-lg bg-[#17263B] hover:bg-[#1E314C] border border-white/10 text-[#9BA8BA] hover:text-[#F8F7F3] flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3 pe-10">
            <BrandMark size={38} />
            <div className="min-w-0">
              <h2
                id="email-auth-modal-title"
                className="font-display text-lg sm:text-xl font-semibold text-[#F8F7F3] tracking-tight leading-snug"
              >
                {mode === 'login'
                  ? t(language, 'emailLoginTitle')
                  : t(language, 'resetPasswordTitle')}
              </h2>
              <p className="text-xs text-[#9BA8BA] mt-0.5 leading-relaxed">
                {mode === 'login'
                  ? t(language, 'emailLoginSubtitle')
                  : t(language, 'resetPasswordSubtitle')}
              </p>
            </div>
          </div>

          {/* Segmented Mode Switcher */}
          <div className="mt-4 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0B1424] border border-white/10">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => switchMode('login')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                mode === 'login'
                  ? 'bg-[#17263B] text-[#F8F7F3] border border-[#D6A64B]/40'
                  : 'text-[#9BA8BA] hover:text-[#F8F7F3] border border-transparent'
              }`}
            >
              <Mail className="h-3.5 w-3.5 text-[#D6A64B] shrink-0" />
              <span className="truncate">{t(language, 'emailLogin')}</span>
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => switchMode('reset')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                mode === 'reset'
                  ? 'bg-[#17263B] text-[#F8F7F3] border border-[#D6A64B]/40'
                  : 'text-[#9BA8BA] hover:text-[#F8F7F3] border border-transparent'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5 text-[#D6A64B] shrink-0" />
              <span className="truncate">{t(language, 'resetPasswordTitle')}</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {localError && (
            <div
              role="alert"
              className="rounded-xl bg-red-500/12 border border-red-400/35 p-3.5 flex items-start gap-2.5 text-xs text-red-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-300" />
              <span className="leading-relaxed">{localError}</span>
            </div>
          )}

          {resetSent && mode === 'reset' && (
            <div
              role="status"
              className="rounded-xl bg-emerald-500/12 border border-emerald-400/35 p-3.5 flex items-start gap-2.5 text-xs text-emerald-200"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-300" />
              <span className="leading-relaxed">{t(language, 'resetEmailSentSuccess')}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="tailormate-email-login"
                  className="block text-xs font-medium text-[#F8F7F3]/90 mb-1.5"
                >
                  {t(language, 'emailAddressLabel')}
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 start-0 ps-3.5 flex items-center">
                    <Mail className="h-4 w-4 text-[#9BA8BA]" />
                  </span>
                  <input
                    id="tailormate-email-login"
                    type="email"
                    inputMode="email"
                    enterKeyHint="next"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t(language, 'emailPlaceholder')}
                    className="tm-input-dark ps-10 pe-4"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="tailormate-password-login"
                    className="text-xs font-medium text-[#F8F7F3]/90"
                  >
                    {t(language, 'appPasswordLabel')}
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="text-xs font-medium text-[#D6A64B] hover:text-[#E0B55E] py-0.5 transition-colors"
                  >
                    {t(language, 'resetPasswordLink')}
                  </button>
                </div>

                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 start-0 ps-3.5 flex items-center">
                    <KeyRound className="h-4 w-4 text-[#9BA8BA]" />
                  </span>
                  <input
                    id="tailormate-password-login"
                    type={showPassword ? 'text' : 'password'}
                    enterKeyHint="done"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t(language, 'appPasswordPlaceholder')}
                    className="tm-input-dark ps-10 pe-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 end-0 px-3.5 flex items-center justify-center text-[#9BA8BA] hover:text-[#F8F7F3] transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="tm-btn-primary w-full min-h-[50px] text-sm"
              >
                {isBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}
                <span>
                  {isBusy ? t(language, 'signingInWithEmail') : t(language, 'emailLogin')}
                </span>
                {!isBusy && <ForwardArrow className="h-4 w-4" />}
              </button>

              {/* Honest clarification: existing linked accounts only */}
              <div className="rounded-xl bg-[#0B1424]/70 border border-white/8 p-3 flex items-start gap-2.5 text-[11.5px] text-[#9BA8BA] leading-relaxed">
                <Info className="h-4 w-4 text-[#D6A64B] shrink-0 mt-0.5" />
                <span>{t(language, 'emailLoginExistingOnlyNote')}</span>
              </div>
            </form>
          ) : (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="tailormate-email-reset"
                  className="block text-xs font-medium text-[#F8F7F3]/90 mb-1.5"
                >
                  {t(language, 'emailAddressLabel')}
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 start-0 ps-3.5 flex items-center">
                    <Mail className="h-4 w-4 text-[#9BA8BA]" />
                  </span>
                  <input
                    id="tailormate-email-reset"
                    type="email"
                    inputMode="email"
                    enterKeyHint="send"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t(language, 'emailPlaceholder')}
                    className="tm-input-dark ps-10 pe-4"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="tm-btn-primary w-full min-h-[50px] text-sm"
              >
                {isBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}
                <span>
                  {isBusy ? t(language, 'sendingResetLink') : t(language, 'sendResetLinkBtn')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchMode('login')}
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#17263B] border border-white/10 hover:border-[#D6A64B]/40 text-xs font-medium text-[#9BA8BA] hover:text-[#F8F7F3] flex items-center justify-center gap-1.5 transition-colors active:scale-[0.985]"
              >
                <BackArrow className="h-3.5 w-3.5 text-[#D6A64B]" />
                <span>{t(language, 'backToEmailLogin')}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
