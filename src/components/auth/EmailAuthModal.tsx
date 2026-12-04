import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  Sparkles,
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
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-[#030916]/85 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-auth-modal-title"
    >
      <div className="w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] bg-[#07152D] text-[#F8F7F3] border border-[#F4C65E]/50 shadow-[0_24px_60px_rgba(0,0,0,0.75)] pb-safe">
        {/* Top Champagne Gold Accent Strip */}
        <div className="h-1 w-full bg-gradient-to-r from-[#B88326] via-[#FFE8A3] to-[#B88326]" />

        {/* Luxury Atelier Header */}
        <div
          className="relative px-5 pt-5 pb-4 border-b border-[#F4C65E]/15"
          style={{
            background:
              'radial-gradient(ellipse at top center, rgba(244, 198, 94, 0.16) 0%, rgba(7, 21, 45, 0) 72%)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label={t(language, 'cancel')}
            className="absolute top-4 end-4 min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/12 border border-white/10 text-[#C7CBD4] hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="h-4.5 w-4.5" />
          </button>

          <div className="flex flex-col items-center text-center pt-1">
            <div className="relative mb-2.5">
              <BrandMark size={44} />
              <span className="absolute -bottom-1 -end-1 h-5 w-5 rounded-full bg-[#F4C65E] text-[#061329] flex items-center justify-center border-2 border-[#07152D]">
                {mode === 'login' ? (
                  <Mail className="h-2.5 w-2.5 stroke-[2.6]" />
                ) : (
                  <KeyRound className="h-2.5 w-2.5 stroke-[2.6]" />
                )}
              </span>
            </div>

            <h2
              id="email-auth-modal-title"
              className="font-display text-xl font-bold text-[#F4C65E] tracking-tight leading-tight"
            >
              {mode === 'login'
                ? t(language, 'emailLoginTitle')
                : t(language, 'resetPasswordTitle')}
            </h2>
            <p className="text-xs text-[#C7CBD4] mt-1 max-w-xs leading-relaxed">
              {mode === 'login'
                ? t(language, 'emailLoginSubtitle')
                : t(language, 'resetPasswordSubtitle')}
            </p>
          </div>

          {/* Segmented Switcher: Login with Email / Reset Password */}
          <div className="mt-4 grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#040D1E] border border-[#F4C65E]/20">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => switchMode('login')}
              className={`min-h-[40px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
                mode === 'login'
                  ? 'bg-gradient-to-r from-[#FFE8A3] via-[#F4C65E] to-[#D49D35] text-[#061329] shadow-sm'
                  : 'text-[#C7CBD4] hover:text-white'
              }`}
            >
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t(language, 'emailLogin')}</span>
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => switchMode('reset')}
              className={`min-h-[40px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
                mode === 'reset'
                  ? 'bg-gradient-to-r from-[#FFE8A3] via-[#F4C65E] to-[#D49D35] text-[#061329] shadow-sm'
                  : 'text-[#C7CBD4] hover:text-white'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t(language, 'resetPasswordTitle')}</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-5 space-y-4">
          {localError && (
            <div className="rounded-2xl bg-red-500/15 border border-red-400/45 p-3.5 flex items-start gap-2.5 text-xs text-red-100">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-300" />
              <span className="leading-relaxed">{localError}</span>
            </div>
          )}

          {resetSent && mode === 'reset' && (
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/45 p-3.5 flex items-start gap-2.5 text-xs text-emerald-100">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-300" />
              <span className="leading-relaxed">{t(language, 'resetEmailSentSuccess')}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="tailormate-email-login"
                  className="block text-xs font-semibold text-[#FFE8A3] mb-1.5"
                >
                  {t(language, 'emailAddressLabel')}
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 start-0 ps-3.5 flex items-center">
                    <Mail className="h-4 w-4 text-[#F4C65E]" />
                  </span>
                  <input
                    id="tailormate-email-login"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t(language, 'emailPlaceholder')}
                    className="w-full min-h-[50px] ps-10 pe-4 rounded-2xl bg-[#0D1E3A] border border-[#F4C65E]/25 focus:border-[#F4C65E] focus:ring-2 focus:ring-[#F4C65E]/20 focus:outline-none text-sm text-white placeholder:text-[#8C96A5]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="tailormate-password-login"
                    className="text-xs font-semibold text-[#FFE8A3]"
                  >
                    {t(language, 'appPasswordLabel')}
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="text-xs font-semibold text-[#F4C65E] hover:text-[#FFE8A3] py-0.5"
                  >
                    {t(language, 'resetPasswordLink')}
                  </button>
                </div>

                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 start-0 ps-3.5 flex items-center">
                    <KeyRound className="h-4 w-4 text-[#F4C65E]" />
                  </span>
                  <input
                    id="tailormate-password-login"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t(language, 'appPasswordPlaceholder')}
                    className="w-full min-h-[50px] ps-10 pe-12 rounded-2xl bg-[#0D1E3A] border border-[#F4C65E]/25 focus:border-[#F4C65E] focus:ring-2 focus:ring-[#F4C65E]/20 focus:outline-none text-sm text-white placeholder:text-[#8C96A5]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 end-0 px-3.5 flex items-center justify-center text-[#9CA7B8] hover:text-[#F4C65E]"
                  >
                    {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="w-full min-h-[54px] px-4 rounded-2xl bg-gradient-to-r from-[#FFE8A3] via-[#F4C65E] to-[#D49D35] hover:from-[#FFF1C2] hover:to-[#E2AE46] text-[#061329] font-bold text-sm sm:text-[15px] flex items-center justify-between gap-3 shadow-[0_12px_28px_rgba(244,198,94,0.25),inset_0_1px_0_rgba(255,255,255,0.65)] border border-[#FFF4CC]/80 active:scale-[0.985] transition-transform disabled:opacity-60"
              >
                <span className="h-9 w-9 rounded-xl bg-[#061329] text-[#F4C65E] flex items-center justify-center shrink-0">
                  {isBusy ? (
                    <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-4.5 w-4.5" />
                  )}
                </span>
                <span className="flex-1 text-center">
                  {isBusy ? t(language, 'signingInWithEmail') : t(language, 'emailLogin')}
                </span>
                <span className="h-8 w-8 rounded-full bg-[#061329]/12 flex items-center justify-center shrink-0">
                  <ForwardArrow className="h-4 w-4 stroke-[2.5]" />
                </span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="tailormate-email-reset"
                  className="block text-xs font-semibold text-[#FFE8A3] mb-1.5"
                >
                  {t(language, 'emailAddressLabel')}
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 start-0 ps-3.5 flex items-center">
                    <Mail className="h-4 w-4 text-[#F4C65E]" />
                  </span>
                  <input
                    id="tailormate-email-reset"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t(language, 'emailPlaceholder')}
                    className="w-full min-h-[50px] ps-10 pe-4 rounded-2xl bg-[#0D1E3A] border border-[#F4C65E]/25 focus:border-[#F4C65E] focus:ring-2 focus:ring-[#F4C65E]/20 focus:outline-none text-sm text-white placeholder:text-[#8C96A5]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="w-full min-h-[54px] px-4 rounded-2xl bg-gradient-to-r from-[#FFE8A3] via-[#F4C65E] to-[#D49D35] hover:from-[#FFF1C2] hover:to-[#E2AE46] text-[#061329] font-bold text-sm sm:text-[15px] flex items-center justify-between gap-3 shadow-[0_12px_28px_rgba(244,198,94,0.25),inset_0_1px_0_rgba(255,255,255,0.65)] border border-[#FFF4CC]/80 active:scale-[0.985] transition-transform disabled:opacity-60"
              >
                <span className="h-9 w-9 rounded-xl bg-[#061329] text-[#F4C65E] flex items-center justify-center shrink-0">
                  {isBusy ? (
                    <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  ) : (
                    <KeyRound className="h-4.5 w-4.5" />
                  )}
                </span>
                <span className="flex-1 text-center">
                  {isBusy ? t(language, 'sendingResetLink') : t(language, 'sendResetLinkBtn')}
                </span>
                <span className="h-8 w-8 rounded-full bg-[#061329]/12 flex items-center justify-center shrink-0">
                  <ForwardArrow className="h-4 w-4 stroke-[2.5]" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchMode('login')}
                className="w-full min-h-[46px] px-4 rounded-2xl bg-[#0D1E3A] border border-white/12 hover:border-[#F4C65E]/50 text-xs font-semibold text-[#C7CBD4] hover:text-white flex items-center justify-center gap-1.5 transition-colors active:scale-[0.985]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#F4C65E]" />
                <span>{t(language, 'backToEmailLogin')}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
