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
  onSaved?: () => void;
}

export const AppPasswordSetupCard: React.FC<AppPasswordSetupCardProps> = ({
  language,
  user,
  variant = 'dark',
  onUserUpdated,
  onSaved,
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
    ? 'tm-card p-5 space-y-4'
    : 'tm-card-dark p-5 space-y-4';
  const titleClass = isAdaptive
    ? 'font-semibold text-sm sm:text-base text-[#0B1424] dark:text-[#F8F7F3]'
    : 'font-semibold text-sm sm:text-base text-[#F8F7F3]';
  const descClass = isAdaptive
    ? 'text-xs text-[#515C6E] dark:text-[#9BA8BA] leading-relaxed mt-0.5'
    : 'text-xs text-[#9BA8BA] leading-relaxed mt-0.5';
  const labelClass = isAdaptive
    ? 'block text-xs font-medium text-[#0B1424] dark:text-[#F8F7F3]/90 mb-1.5'
    : 'block text-xs font-medium text-[#F8F7F3]/90 mb-1.5';
  const inputClass = isAdaptive ? 'tm-input ps-10 pe-10' : 'tm-input-dark ps-10 pe-10';

  const meetsLength = password.length >= 6;
  const matchesConfirm = confirmPassword.length > 0 && password === confirmPassword;

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || reauthing) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setNeedsReauth(false);

    if (!meetsLength) {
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
        onSaved?.();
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
    if (reauthing) return;
    setErrorMsg(null);
    setReauthing(true);
    try {
      const res = await reauthenticateCurrentUserWithGoogle();
      if (res.status === 'success') {
        onUserUpdated?.(res.user);
        setNeedsReauth(false);
        if (meetsLength && password === confirmPassword) {
          const saveRes = await setOrUpdateAppPasswordForCurrentUser(password);
          if (saveRes.status === 'success') {
            onUserUpdated?.(saveRes.user);
            setPassword('');
            setConfirmPassword('');
            setSuccessMsg(t(language, 'appPasswordSavedMsg'));
            onSaved?.();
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
    if (!user.email || saving || reauthing) return;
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
          <span
            className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 border ${
              isAdaptive
                ? 'bg-[#D6A64B]/12 border-[#D6A64B]/25 text-[#9F7422] dark:text-[#D6A64B]'
                : 'bg-[#17263B] border-white/10 text-[#D6A64B]'
            }`}
          >
            <KeyRound className="h-4.5 w-4.5" />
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
              <strong className={isAdaptive ? 'text-[#0B1424] dark:text-[#F8F7F3]' : 'text-[#F8F7F3]'}>
                {user.email}
              </strong>
            </p>
          </div>
        </div>

        {user.hasPasswordProvider && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 shrink-0 pt-0.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{language === 'ur' ? 'فعال' : 'Linked'}</span>
          </span>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-red-500/12 border border-red-400/35 p-3 space-y-2 text-xs text-red-700 dark:text-red-200"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
          {needsReauth && (
            <button
              type="button"
              disabled={reauthing}
              onClick={() => void handleReauthGoogle()}
              className="min-h-[38px] px-3.5 rounded-lg bg-[#D6A64B] hover:bg-[#E0B55E] text-[#0B1424] font-semibold text-xs inline-flex items-center gap-1.5"
            >
              {reauthing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{t(language, 'reverifyGoogleBtn')}</span>
            </button>
          )}
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="rounded-xl bg-emerald-500/12 border border-emerald-400/35 p-3 flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-300" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSavePassword} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={`app-pass-${variant}`} className={labelClass}>
              {t(language, 'appPasswordLabel')}
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 start-0 ps-3.5 flex items-center">
                <KeyRound className="h-4 w-4 text-[#9BA8BA]" />
              </span>
              <input
                id={`app-pass-${variant}`}
                type={showPass ? 'text' : 'password'}
                enterKeyHint="next"
                autoComplete="new-password"
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t(language, 'appPasswordPlaceholder')}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 end-0 px-3 flex items-center justify-center text-[#9BA8BA] hover:text-[#D6A64B] transition-colors"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor={`app-pass-confirm-${variant}`} className={labelClass}>
              {t(language, 'confirmAppPasswordLabel')}
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 start-0 ps-3.5 flex items-center">
                <ShieldCheck className="h-4 w-4 text-[#9BA8BA]" />
              </span>
              <input
                id={`app-pass-confirm-${variant}`}
                type={showPass ? 'text' : 'password'}
                enterKeyHint="done"
                autoComplete="new-password"
                minLength={6}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t(language, 'confirmAppPasswordPlaceholder')}
                className={`${inputClass} pe-3.5`}
              />
            </div>
          </div>
        </div>

        {(password.length > 0 || confirmPassword.length > 0) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                meetsLength
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-[#9BA8BA]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{language === 'ur' ? 'کم از کم 6 حروف' : 'At least 6 characters'}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                matchesConfirm
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-[#9BA8BA]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{language === 'ur' ? 'دونوں پاسورڈ یکساں ہیں' : 'Passwords match'}</span>
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
          <button
            type="submit"
            disabled={saving || reauthing}
            className="tm-btn-primary min-h-[44px] px-4 text-xs sm:text-sm"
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
              className={`min-h-[44px] px-4 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors active:scale-[0.985] ${
                isAdaptive
                  ? 'border-[#0B1424]/14 dark:border-white/14 text-[#0B1424] dark:text-[#9BA8BA] hover:border-[#D6A64B]/50'
                  : 'border-white/12 bg-[#17263B] text-[#9BA8BA] hover:text-[#F8F7F3] hover:border-[#D6A64B]/45'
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
