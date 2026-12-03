import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { t } from '../../i18n/translations';
import {
  AuthUserIdentity,
  reauthenticateCurrentUserWithGoogle,
  sendAppPasswordResetEmail,
  setOrUpdateAppPasswordForCurrentUser,
} from '../../services/firebaseAuthService';
import { Language } from '../../types/models';

interface AppPasswordSetupCardProps {
  language: Language;
  user: AuthUserIdentity;
  variant?: 'dark' | 'adaptive';
  onUserUpdated?: (user: AuthUserIdentity) => void;
}

export const AppPasswordSetupCard: React.FC<AppPasswordSetupCardProps> = ({
  language,
  user,
  variant = 'dark',
  onUserUpdated,
}) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reauthing, setReauthing] = useState(false);
  const [needsReauth, setNeedsReauth] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isAdaptive = variant === 'adaptive';
  const containerClass = isAdaptive
    ? 'rounded-3xl bg-white dark:bg-[#101C30] border border-[#D6A64B]/35 p-5 space-y-3.5 shadow-sm'
    : 'rounded-3xl bg-[#101C30] border border-[#D6A64B]/45 p-4 sm:p-5 space-y-3.5 shadow-lg';
  const titleClass = isAdaptive
    ? 'font-bold text-sm sm:text-base text-[#0B1424] dark:text-[#F4C65E]'
    : 'font-bold text-sm sm:text-base text-[#F4C65E]';
  const descClass = isAdaptive
    ? 'text-xs text-[#4B5565] dark:text-[#C7CBD4] leading-relaxed'
    : 'text-xs text-[#C7CBD4] leading-relaxed';
  const labelClass = isAdaptive
    ? 'block text-xs font-semibold text-[#0B1424] dark:text-[#F8F7F3] mb-1'
    : 'block text-xs font-semibold text-[#F8F7F3] mb-1';
  const inputClass = isAdaptive
    ? 'w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 focus:border-[#D6A64B] focus:outline-none text-sm text-[#0B1424] dark:text-white placeholder:text-[#8C96A5]'
    : 'w-full min-h-[44px] px-3.5 rounded-xl bg-[#0B1424] border border-white/15 focus:border-[#F4C65E] focus:outline-none text-sm text-white placeholder:text-[#8C96A5]';

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setNeedsReauth(false);

    if (password.length < 6) {
      setErrorMsg(t(language, 'appPasswordMinLenError'));
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(t(language, 'appPasswordMismatchError'));
      return;
    }

    setSaving(true);
    try {
      const res = await setOrUpdateAppPasswordForCurrentUser(password);
      if (res.status === 'success') {
        onUserUpdated?.(res.user);
        setPassword('');
        setConfirmPassword('');
        setSuccessMsg(t(language, 'appPasswordSavedMsg'));
      } else {
        setErrorMsg(res.message);
        if (res.requiresRecentLogin) {
          setNeedsReauth(true);
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReauthGoogle = async () => {
    setErrorMsg(null);
    setReauthing(true);
    try {
      const res = await reauthenticateCurrentUserWithGoogle();
      if (res.status === 'success') {
        onUserUpdated?.(res.user);
        setNeedsReauth(false);
        if (password.length >= 6 && password === confirmPassword) {
          const saveRes = await setOrUpdateAppPasswordForCurrentUser(password);
          if (saveRes.status === 'success') {
            onUserUpdated?.(saveRes.user);
            setPassword('');
            setConfirmPassword('');
            setSuccessMsg(t(language, 'appPasswordSavedMsg'));
            return;
          }
          setErrorMsg(saveRes.message);
        }
      } else if (res.status === 'error') {
        setErrorMsg(res.message);
      }
    } finally {
      setReauthing(false);
    }
  };

  const handleSendReset = async () => {
    if (!user.email) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setSaving(true);
    try {
      const res = await sendAppPasswordResetEmail(user.email);
      if (res.status === 'success') {
        setSuccessMsg(t(language, 'resetEmailSentSuccess'));
      } else {
        setErrorMsg(res.message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={containerClass}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="h-9 w-9 rounded-xl bg-[#D6A64B]/20 border border-[#D6A64B]/45 flex items-center justify-center shrink-0">
            <KeyRound className="h-4.5 w-4.5 text-[#D6A64B]" />
          </span>
          <div className="min-w-0">
            <h3 className={titleClass}>
              {user.hasPasswordProvider
                ? t(language, 'changeAppPasswordTitle')
                : t(language, 'setAppPasswordTitle')}
            </h3>
            <p className={descClass}>
              {user.hasPasswordProvider
                ? `${t(language, 'changeAppPasswordDesc')} `
                : `${t(language, 'setAppPasswordDesc')} `}
              <strong className={isAdaptive ? 'text-[#0B1424] dark:text-white' : 'text-white'}>
                {user.email}
              </strong>
            </p>
          </div>
        </div>

        {user.hasPasswordProvider && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300 shrink-0">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{language === 'ur' ? 'فعال' : 'Active'}</span>
          </span>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-red-500/15 border border-red-400/40 p-3 space-y-2 text-xs text-red-700 dark:text-red-200">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
          {needsReauth && (
            <button
              type="button"
              disabled={reauthing}
              onClick={() => void handleReauthGoogle()}
              className="min-h-[38px] px-3.5 rounded-lg bg-[#D6A64B] text-[#061329] font-bold text-xs inline-flex items-center gap-1.5"
            >
              {reauthing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{t(language, 'reverifyGoogleBtn')}</span>
            </button>
          )}
        </div>
      )}

      {successMsg && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 p-3 flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-500 dark:text-emerald-300" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSavePassword} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={`app-pass-${variant}`} className={labelClass}>
              {t(language, 'appPasswordLabel')}
            </label>
            <div className="relative">
              <input
                id={`app-pass-${variant}`}
                type={showPass ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t(language, 'appPasswordPlaceholder')}
                className={`${inputClass} pe-10`}
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 end-0 px-3 flex items-center justify-center text-[#8C96A5] hover:text-[#D6A64B]"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor={`app-pass-confirm-${variant}`} className={labelClass}>
              {t(language, 'confirmAppPasswordLabel')}
            </label>
            <input
              id={`app-pass-confirm-${variant}`}
              type={showPass ? 'text' : 'password'}
              autoComplete="new-password"
              minLength={6}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={t(language, 'confirmAppPasswordPlaceholder')}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="submit"
            disabled={saving || reauthing}
            className="min-h-[44px] px-4 rounded-xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#061329] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm active:scale-[0.985] transition-transform disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
            <span>
              {saving
                ? t(language, 'savingAppPassword')
                : user.hasPasswordProvider
                  ? t(language, 'updateAppPasswordBtn')
                  : t(language, 'saveAppPasswordBtn')}
            </span>
          </button>

          {user.hasPasswordProvider && (
            <button
              type="button"
              disabled={saving || reauthing}
              onClick={() => void handleSendReset()}
              className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                isAdaptive
                  ? 'border-[#0B1424]/15 dark:border-white/15 text-[#0B1424] dark:text-[#C7CBD4] hover:border-[#D6A64B]'
                  : 'border-white/15 text-[#C7CBD4] hover:text-white hover:border-[#D6A64B]'
              }`}
            >
              <Mail className="h-3.5 w-3.5 text-[#D6A64B]" />
              <span>{t(language, 'resetPasswordLink')}</span>
            </button>
          )}
        </div>
      </form>
    </section>
  );
};
