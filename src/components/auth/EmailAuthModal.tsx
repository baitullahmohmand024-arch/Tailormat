import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  X,
} from 'lucide-react';
import { isRtl, t } from '../../i18n/translations';
import { Language } from '../../types/models';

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

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-auth-modal-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#0B1424] text-[#F8F7F3] border border-[#D6A64B]/45 shadow-2xl overflow-hidden pb-safe">
        {/* Header */}
        <div className="px-5 pt-5 pb-3.5 border-b border-white/10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-10 w-10 rounded-xl bg-[#D6A64B]/15 border border-[#D6A64B]/45 flex items-center justify-center shrink-0">
              {mode === 'login' ? (
                <Mail className="h-5 w-5 text-[#F4C65E]" />
              ) : (
                <KeyRound className="h-5 w-5 text-[#F4C65E]" />
              )}
            </span>
            <div className="min-w-0">
              <h2
                id="email-auth-modal-title"
                className="font-display text-lg font-bold text-[#F4C65E] leading-tight"
              >
                {mode === 'login'
                  ? t(language, 'emailLoginTitle')
                  : t(language, 'resetPasswordTitle')}
              </h2>
              <p className="text-xs text-[#C7CBD4] mt-0.5 leading-snug">
                {mode === 'login'
                  ? t(language, 'emailLoginSubtitle')
                  : t(language, 'resetPasswordSubtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label={t(language, 'cancel')}
            className="min-h-[40px] min-w-[40px] rounded-xl text-[#C7CBD4] hover:text-white hover:bg-white/10 flex items-center justify-center shrink-0 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {localError && (
            <div className="rounded-2xl bg-red-500/15 border border-red-400/40 p-3 flex items-start gap-2.5 text-xs text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{localError}</span>
            </div>
          )}

          {resetSent && mode === 'reset' && (
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/40 p-3.5 flex items-start gap-2.5 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-300" />
              <span>{t(language, 'resetEmailSentSuccess')}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label
                  htmlFor="tailormate-email-login"
                  className="block text-xs font-semibold text-[#F8F7F3] mb-1.5"
                >
                  {t(language, 'emailAddressLabel')}
                </label>
                <input
                  id="tailormate-email-login"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t(language, 'emailPlaceholder')}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#101C30] border border-white/15 focus:border-[#F4C65E] focus:outline-none text-sm text-white placeholder:text-[#8C96A5]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="tailormate-password-login"
                    className="text-xs font-semibold text-[#F8F7F3]"
                  >
                    {t(language, 'appPasswordLabel')}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setLocalError(null);
                      setResetSent(false);
                      setMode('reset');
                    }}
                    className="text-xs font-semibold text-[#F4C65E] hover:text-[#FFE699] underline underline-offset-2 py-1"
                  >
                    {t(language, 'resetPasswordLink')}
                  </button>
                </div>

                <div className="relative">
                  <input
                    id="tailormate-password-login"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t(language, 'appPasswordPlaceholder')}
                    className="w-full min-h-[46px] ps-3.5 pe-11 rounded-xl bg-[#101C30] border border-white/15 focus:border-[#F4C65E] focus:outline-none text-sm text-white placeholder:text-[#8C96A5]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 end-0 px-3 flex items-center justify-center text-[#8C96A5] hover:text-[#F4C65E]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="submit"
                  disabled={isBusy}
                  className="flex-1 min-h-[48px] px-4 rounded-2xl bg-gradient-to-b from-[#FFE699] via-[#F4C65E] to-[#C8932E] hover:from-[#FFF0B8] hover:to-[#D6A64B] text-[#061329] font-bold text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.985] transition-transform disabled:opacity-60"
                >
                  {isBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Mail className="h-4 w-4" />
                  )}
                  <span>
                    {isBusy ? t(language, 'signingInWithEmail') : t(language, 'emailLogin')}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleResetSubmit} className="space-y-3.5">
              <div>
                <label
                  htmlFor="tailormate-email-reset"
                  className="block text-xs font-semibold text-[#F8F7F3] mb-1.5"
                >
                  {t(language, 'emailAddressLabel')}
                </label>
                <input
                  id="tailormate-email-reset"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t(language, 'emailPlaceholder')}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#101C30] border border-white/15 focus:border-[#F4C65E] focus:outline-none text-sm text-white placeholder:text-[#8C96A5]"
                />
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="w-full min-h-[48px] px-4 rounded-2xl bg-gradient-to-b from-[#FFE699] via-[#F4C65E] to-[#C8932E] hover:from-[#FFF0B8] hover:to-[#D6A64B] text-[#061329] font-bold text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.985] transition-transform disabled:opacity-60"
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
                onClick={() => {
                  setLocalError(null);
                  setResetSent(false);
                  setMode('login');
                }}
                className="w-full min-h-[44px] px-4 rounded-xl border border-white/15 text-xs font-semibold text-[#C7CBD4] hover:text-white hover:border-[#D6A64B]/60 flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{t(language, 'backToEmailLogin')}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
