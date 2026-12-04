import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  CloudCheck,
  CloudOff,
  Code2,
  Globe,
  Info,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Monitor,
  Moon,
  Palette,
  Ruler,
  Settings as SettingsIcon,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Sun,
  UserRound,
} from 'lucide-react';
import welcomeMannequinImg from '../assets/images/welcome_mannequin_studio_1796377515296.jpg';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { isRtl, t } from '../i18n/translations';
import { AuthUserIdentity } from '../services/firebaseAuthService';
import {
  CloudAccountState,
  CloudSyncPhase,
  Language,
  ScreenName,
  ShopProfile,
  ThemeMode,
} from '../types/models';
import type { PrivacyTab } from './PrivacyPolicyScreen';

interface SettingsScreenProps {
  shop: ShopProfile;
  authUser: AuthUserIdentity | null;
  accountState: CloudAccountState;
  syncPhase: CloudSyncPhase;
  pendingCount: number;
  authLoading: boolean;
  reducedMotion: boolean;
  onNavigate: (screen: ScreenName) => void;
  onOpenPrivacy: (tab: PrivacyTab) => void;
  onSelectTheme: (mode: ThemeMode) => void;
  onToggleReducedMotion: (enabled: boolean) => void;
  onSignInGoogle: () => Promise<void>;
  onOpenEmailLogin: () => void;
  onSignOut: () => Promise<void>;
}

function formatFriendlyBackupTime(iso: string | null, lang: Language): string {
  if (!iso) {
    return lang === 'ur' ? 'ابھی تک بیک اپ نہیں ہوا' : 'Not backed up yet';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return lang === 'ur' ? 'ابھی تک بیک اپ نہیں ہوا' : 'Not backed up yet';
  }
  const now = new Date();
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  const timeStr = date.toLocaleTimeString(lang === 'ur' ? 'ur-PK' : undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (isSameDay) {
    return lang === 'ur' ? `آج، ${timeStr}` : `Today, ${timeStr}`;
  }
  if (isYesterday) {
    return lang === 'ur' ? `کل، ${timeStr}` : `Yesterday, ${timeStr}`;
  }
  const dateStr = date.toLocaleDateString(lang === 'ur' ? 'ur-PK' : undefined, {
    month: 'short',
    day: 'numeric',
  });
  return `${dateStr}, ${timeStr}`;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  shop,
  authUser,
  accountState,
  syncPhase,
  pendingCount,
  authLoading,
  reducedMotion,
  onNavigate,
  onOpenPrivacy,
  onSelectTheme,
  onToggleReducedMotion,
  onSignInGoogle,
  onOpenEmailLogin,
  onSignOut,
}) => {
  const lang = shop.language;
  const rtl = isRtl(lang);
  const isUrdu = lang === 'ur';
  const Chevron = rtl ? ChevronLeft : ChevronRight;

  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  const lastBackupIso = accountState.lastSyncAt || accountState.lastBackupAt;

  // Honest connection pill & backup status copy — never shows success on failure/offline
  const statusMeta = (() => {
    switch (syncPhase) {
      case 'synced':
        return {
          badgeLabel: isUrdu ? 'متصل' : 'Connected',
          badgeClass: 'border-emerald-500/75 bg-emerald-500/12 text-emerald-300',
          badgeIcon: CheckCircle2,
          cloudIcon: CloudCheck,
          cloudIconClass: 'text-[#D6A64B]',
          description: isUrdu
            ? 'آپ کی تبدیلیاں خودکار محفوظ ہو چکی ہیں'
            : 'Cloud backup up to date',
        };
      case 'syncing':
        return {
          badgeLabel: isUrdu ? 'محفوظ ہو رہا ہے' : 'Saving...',
          badgeClass: 'border-[#D6A64B]/70 bg-[#D6A64B]/12 text-[#E6BF6F]',
          badgeIcon: Loader2,
          badgeSpin: true,
          cloudIcon: Loader2,
          cloudIconClass: 'text-[#D6A64B] animate-spin',
          description: isUrdu
            ? 'تبدیلیاں خودکار محفوظ ہو رہی ہیں...'
            : 'Saving changes automatically...',
        };
      case 'pending_upload':
        return {
          badgeLabel: isUrdu ? 'متصل' : 'Connected',
          badgeClass: 'border-[#D6A64B]/65 bg-[#D6A64B]/12 text-[#E6BF6F]',
          badgeIcon: Clock,
          cloudIcon: Cloud,
          cloudIconClass: 'text-[#D6A64B]',
          description: isUrdu
            ? 'اس ڈیوائس پر محفوظ • کلاؤڈ بیک اپ باقی ہے'
            : 'Saved on this device • Waiting to back up',
        };
      case 'offline_saved':
        return {
          badgeLabel: isUrdu ? 'آف لائن' : 'Offline',
          badgeClass: 'border-amber-400/60 bg-amber-500/12 text-amber-200',
          badgeIcon: CloudOff,
          cloudIcon: CloudOff,
          cloudIconClass: 'text-amber-300',
          description: isUrdu
            ? 'اس ڈیوائس پر محفوظ • انٹرنیٹ کا انتظار ہے'
            : 'Saved on this device • Waiting for internet',
        };
      case 'failed':
      case 'conflict':
        return {
          badgeLabel: isUrdu ? 'توجہ درکار' : 'Attention',
          badgeClass: 'border-rose-400/65 bg-rose-500/14 text-rose-200',
          badgeIcon: AlertTriangle,
          cloudIcon: AlertTriangle,
          cloudIconClass: 'text-rose-300',
          description: isUrdu
            ? 'کلاؤڈ بیک اپ کو توجہ درکار ہے'
            : 'Cloud backup needs attention',
        };
      default:
        return {
          badgeLabel: isUrdu ? 'مقامی موڈ' : 'Local Only',
          badgeClass: 'border-white/25 bg-white/8 text-[#C5D0DF]',
          badgeIcon: Smartphone,
          cloudIcon: Cloud,
          cloudIconClass: 'text-[#9BA8BA]',
          description: isUrdu
            ? 'تبدیلیاں اس ڈیوائس پر خودکار محفوظ ہوتی ہیں'
            : 'Saved automatically on this device',
        };
    }
  })();

  const BadgeIcon = statusMeta.badgeIcon;
  const CloudStatusIcon = statusMeta.cloudIcon;

  const themeOptions: Array<{
    mode: ThemeMode;
    label: string;
    hint: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      mode: 'system',
      label: isUrdu ? 'سسٹم ڈیفالٹ' : 'System Default',
      hint: isUrdu ? 'ڈیوائس کے مطابق' : 'Matches device',
      icon: Monitor,
    },
    {
      mode: 'light',
      label: isUrdu ? 'لائٹ موڈ' : 'Light Mode',
      hint: isUrdu ? 'روشن گرم سفید' : 'Warm ivory',
      icon: Sun,
    },
    {
      mode: 'dark',
      label: isUrdu ? 'ڈارک موڈ' : 'Dark Mode',
      hint: isUrdu ? 'گہرا نیوی گولڈ' : 'Luxury navy',
      icon: Moon,
    },
  ];

  const activeThemeLabel =
    shop.theme === 'system'
      ? isUrdu
        ? 'سسٹم ڈیفالٹ'
        : 'System Default'
      : shop.theme === 'light'
        ? isUrdu
          ? 'لائٹ موڈ'
          : 'Light Mode'
        : isUrdu
          ? 'ڈارک موڈ'
          : 'Dark Mode';

  const SectionHeading: React.FC<{ title: string }> = ({ title }) => (
    <div className="flex items-center gap-2.5 px-1 pt-1">
      <span
        aria-hidden="true"
        className="w-[3.5px] h-[18px] rounded-full bg-gradient-to-b from-[#E5BC6A] to-[#B8862D] shrink-0"
      />
      <h2 className="font-display text-[19px] font-medium tracking-tight text-[#0B1424] dark:text-[#F8F7F3] leading-snug">
        {title}
      </h2>
    </div>
  );

  return (
    <div className="min-h-full bg-[#F8F7F3] dark:bg-[#08101E] transition-colors">
      {/* Atmospheric Edge-to-Edge Editorial Header matching luxury preview */}
      <header className="relative overflow-hidden bg-[#0B1424] pt-safe">
        {/* Right-side (or left-side in RTL) studio mannequin photograph */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 w-[68%] sm:w-[54%] max-w-[440px] ${
            rtl ? 'left-0' : 'right-0'
          }`}
        >
          <img
            src={welcomeMannequinImg}
            alt=""
            className={`h-full w-full object-cover object-[center_18%] opacity-75 ${
              rtl ? '-scale-x-100' : ''
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              background: rtl
                ? 'linear-gradient(to left, #0B1424 6%, rgba(11,20,36,0.72) 42%, rgba(11,20,36,0.18) 100%)'
                : 'linear-gradient(to right, #0B1424 6%, rgba(11,20,36,0.72) 42%, rgba(11,20,36,0.18) 100%)',
            }}
          />
        </div>

        {/* Bottom atmospheric fade into page canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#08101E] via-[#0B1424]/70 to-transparent dark:from-[#08101E]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#F8F7F3] to-transparent dark:hidden"
        />

        {/* Delicate flowing gold line artwork */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 120"
          fill="none"
          preserveAspectRatio="none"
          className={`pointer-events-none absolute top-0 inset-x-0 w-full h-28 opacity-90 ${
            rtl ? '-scale-x-100' : ''
          }`}
        >
          <defs>
            <linearGradient id="tmSettingsGoldLine" x1="0" y1="0" x2="420" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D6A64B" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#E6BF6F" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#D6A64B" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M-16 42 C 58 6, 130 14, 212 64 C 254 90, 294 102, 344 108"
            stroke="url(#tmSettingsGoldLine)"
            strokeWidth="1.35"
          />
          <path
            d="M-16 28 C 66 22, 138 30, 224 72 C 266 93, 304 106, 360 112"
            stroke="url(#tmSettingsGoldLine)"
            strokeWidth="0.65"
            strokeOpacity="0.55"
          />
          <path
            d="M-16 14 C 78 36, 150 42, 238 80"
            stroke="url(#tmSettingsGoldLine)"
            strokeWidth="0.45"
            strokeOpacity="0.35"
          />
        </svg>

        {/* Title Lockup */}
        <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 pt-9 pb-14">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 flex items-center justify-center shrink-0">
              <SettingsIcon className="h-9 w-9 text-[#D6A64B] stroke-[1.75]" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-[31px] sm:text-[35px] font-medium tracking-tight text-[#F8F7F3] leading-none">
                {t(lang, 'navSettings')}
              </h1>
              <p className="mt-1.5 text-[13px] text-[#B8C4D4] leading-snug">
                {isUrdu
                  ? 'اپنے ٹیلر میٹ تجربے کو ترتیب دیں'
                  : 'Customize your TailorMate experience'}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="relative z-20 max-w-2xl mx-auto px-4 sm:px-6 -mt-8 pb-8 space-y-6">
        {/* Account & Automatic Cloud Backup Card */}
        <section
          aria-label={isUrdu ? 'اکاؤنٹ اور خودکار کلاؤڈ بیک اپ' : 'Account and automatic cloud backup'}
          className="rounded-[22px] bg-[#0F1B2E] text-[#F8F7F3] border border-white/14 shadow-[0_14px_34px_rgba(4,10,22,0.45)] p-5"
        >
          {authUser ? (
            <div>
              {/* Profile Row */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  {authUser.photoUrl ? (
                    <img
                      src={authUser.photoUrl}
                      alt={authUser.displayName}
                      referrerPolicy="no-referrer"
                      className="h-[62px] w-[62px] rounded-full object-cover border-[2px] border-[#D6A64B] shrink-0 bg-[#17263B]"
                    />
                  ) : (
                    <div className="h-[62px] w-[62px] rounded-full bg-[#17263B] border-[2px] border-[#D6A64B] text-[#E6BF6F] font-display text-2xl font-medium flex items-center justify-center shrink-0">
                      {(authUser.displayName || authUser.email || 'T').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-display text-[21px] font-medium text-[#F8F7F3] truncate leading-tight">
                      {authUser.displayName || shop.ownerName || 'TailorMate Studio'}
                    </div>
                    <div className="mt-1 text-[12.5px] text-[#A8B5C7] truncate">
                      {authUser.email}
                    </div>
                  </div>
                </div>

                {/* Compact Honest Status Badge */}
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11.5px] font-medium shrink-0 ${statusMeta.badgeClass}`}
                >
                  <BadgeIcon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      statusMeta.badgeSpin ? 'animate-spin' : ''
                    }`}
                  />
                  <span>{statusMeta.badgeLabel}</span>
                </span>
              </div>

              {/* Hairline Divider */}
              <div className="my-4 h-px bg-white/12" />

              {/* Automatic Cloud Backup Info */}
              <div className="flex items-center gap-4">
                <div className="w-[54px] flex items-center justify-center shrink-0">
                  <CloudStatusIcon className={`h-10 w-10 stroke-[1.65] ${statusMeta.cloudIconClass}`} />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-[15.5px] font-semibold text-[#F8F7F3] leading-snug">
                    {isUrdu ? 'خودکار کلاؤڈ بیک اپ' : 'Automatic Cloud Backup'}
                  </div>
                  <div className="text-[12.5px] text-[#B8C4D4] leading-snug">
                    {statusMeta.description}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 text-[11.5px] text-[#9BA8BA]">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#D6A64B] shrink-0" />
                      <span className="tabular-nums">
                        {isUrdu ? 'آخری بیک اپ: ' : 'Last backup: '}
                        {formatFriendlyBackupTime(lastBackupIso, lang)}
                      </span>
                    </span>
                    {pendingCount > 0 && (
                      <span className="text-[#E6BF6F] font-medium tabular-nums">
                        • {pendingCount} {isUrdu ? 'باقی' : 'pending'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* ONLY Action Button inside connected account card: Sign Out */}
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setConfirmSignOut(true)}
                  className="w-full min-h-[48px] px-5 rounded-full border-[1.5px] border-[#D6A64B] bg-[#0B1424]/75 hover:bg-[#D6A64B]/12 active:bg-[#D6A64B]/18 text-[#E6BF6F] font-semibold text-[15px] inline-flex items-center justify-center gap-2.5 transition-colors"
                >
                  <LogOut className="h-[18px] w-[18px] stroke-[1.9]" />
                  <span>{t(lang, 'signOutBtn')}</span>
                </button>
              </div>
            </div>
          ) : (
            <div>
              {/* Local / Not Connected Mode */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  {shop.logoDataUrl ? (
                    <img
                      src={shop.logoDataUrl}
                      alt={shop.shopName}
                      className="h-[58px] w-[58px] rounded-full object-cover border-[2px] border-[#D6A64B]/70 shrink-0"
                    />
                  ) : (
                    <div className="h-[58px] w-[58px] rounded-full bg-[#17263B] border-[2px] border-[#D6A64B]/55 text-[#E6BF6F] font-display text-2xl font-medium flex items-center justify-center shrink-0">
                      {(shop.ownerName || shop.shopName || 'T').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-display text-[20px] font-medium text-[#F8F7F3] truncate leading-tight">
                      {shop.ownerName || shop.shopName || (isUrdu ? 'مقامی اسٹوڈیو' : 'Local Mode')}
                    </div>
                    <div className="mt-1 text-[12.5px] text-[#A8B5C7] truncate">
                      {isUrdu
                        ? 'اس ڈیوائس پر آف لائن کام کر رہا ہے'
                        : 'Saved automatically on this device'}
                    </div>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/20 bg-white/6 text-[#C5D0DF] text-[11.5px] font-medium shrink-0">
                  <Smartphone className="h-3.5 w-3.5 text-[#D6A64B]" />
                  <span>{isUrdu ? 'غیر متصل' : 'Not Connected'}</span>
                </span>
              </div>

              <div className="my-4 h-px bg-white/12" />

              <p className="text-[12.5px] text-[#B8C4D4] leading-relaxed">
                {isUrdu
                  ? 'آپ کے تمام گاہک، پیمائشیں اور دکان کی معلومات بغیر انٹرنیٹ کے خودکار محفوظ ہوتی ہیں۔ اگر آپ نئے فون پر خودکار کلاؤڈ بیک اپ چاہتے ہیں تو نیچے سائن ان کریں۔'
                  : 'All customers, measurements, and shop details are saved automatically offline on this device. Sign in optionally to enable automatic cloud backup across devices.'}
              </p>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => void onSignInGoogle()}
                  className="min-h-[46px] px-4 rounded-full bg-[#D6A64B] hover:bg-[#E0B55E] text-[#0B1424] font-semibold text-[13.5px] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {authLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Cloud className="h-4 w-4" />
                  )}
                  <span>{isUrdu ? 'گوگل کے ساتھ جاری رکھیں' : 'Continue with Google'}</span>
                </button>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={onOpenEmailLogin}
                  className="min-h-[46px] px-4 rounded-full border border-[#D6A64B]/65 bg-[#0B1424]/70 hover:bg-[#D6A64B]/12 text-[#E6BF6F] font-semibold text-[13.5px] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  <Mail className="h-4 w-4" />
                  <span>{isUrdu ? 'ای میل سے سائن ان کریں' : 'Sign In with Email'}</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* SECTION 1: Personalization */}
        <section className="space-y-2.5">
          <SectionHeading title={isUrdu ? 'ذاتی ترتیبات' : 'Personalization'} />
          <div className="rounded-[18px] overflow-hidden border border-[#0B1424]/10 dark:border-white/12 bg-white dark:bg-[#0F1B2E] shadow-[0_2px_10px_rgba(11,20,36,0.04)] dark:shadow-none divide-y divide-[#0B1424]/8 dark:divide-white/8">
            {/* Appearance Row + Expandable 3-Card Preview Picker */}
            <div>
              <button
                type="button"
                aria-expanded={appearanceOpen}
                onClick={() => setAppearanceOpen((prev) => !prev)}
                className="w-full min-h-[64px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Palette className="h-[22px] w-[22px] text-[#C28F33] dark:text-[#D6A64B] shrink-0 stroke-[1.75]" />
                  <div className="min-w-0">
                    <div className="text-[15px] font-medium text-[#0B1424] dark:text-[#F8F7F3] leading-snug">
                      {t(lang, 'appearance')}
                    </div>
                    <div className="text-[12px] text-[#647082] dark:text-[#9BA8BA] truncate">
                      {isUrdu
                        ? `سسٹم، لائٹ یا ڈارک • ${activeThemeLabel}`
                        : `System, Light or Dark`}
                    </div>
                  </div>
                </div>

                {/* 3 Signature Theme Preview Swatches + Chevron */}
                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span
                      className={`h-[22px] w-[22px] rounded-full bg-[#0B1424] border transition-transform ${
                        shop.theme === 'dark'
                          ? 'border-[#D6A64B] ring-1 ring-[#D6A64B] scale-105'
                          : 'border-[#9BA8BA]/60'
                      }`}
                    />
                    <span
                      className={`h-[22px] w-[22px] rounded-full bg-[#F5F4EF] border transition-transform ${
                        shop.theme === 'light'
                          ? 'border-[#D6A64B] ring-1 ring-[#D6A64B] scale-105'
                          : 'border-[#0B1424]/20 dark:border-white/30'
                      }`}
                    />
                    <span
                      className={`h-[22px] w-[22px] rounded-full bg-gradient-to-br from-[#E8C476] to-[#B9872C] border transition-transform ${
                        shop.theme === 'system'
                          ? 'border-white ring-1 ring-[#D6A64B] scale-105'
                          : 'border-[#D6A64B]/40'
                      }`}
                    />
                  </div>
                  {appearanceOpen ? (
                    <ChevronDown className="h-4.5 w-4.5 text-[#7A879A] dark:text-[#9BA8BA]" />
                  ) : (
                    <Chevron className="h-4.5 w-4.5 text-[#7A879A] dark:text-[#9BA8BA]" />
                  )}
                </div>
              </button>

              {appearanceOpen && (
                <div className="px-4 sm:px-5 pb-4 pt-1 bg-[#F8F7F3]/70 dark:bg-[#0B1424]/55 border-t border-[#0B1424]/6 dark:border-white/6">
                  <p className="text-[11.5px] text-[#647082] dark:text-[#9BA8BA] mb-3">
                    {isUrdu
                      ? 'پوری ایپ کے لیے تھیم منتخب کریں — فوراً محفوظ ہو جاتی ہے۔'
                      : 'Choose how TailorMate looks across every screen. Saved automatically.'}
                  </p>
                  <div
                    role="radiogroup"
                    aria-label={t(lang, 'appearance')}
                    className="grid grid-cols-3 gap-2.5"
                  >
                    {themeOptions.map((opt) => {
                      const selected = shop.theme === opt.mode;
                      const OptIcon = opt.icon;
                      return (
                        <button
                          key={opt.mode}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => onSelectTheme(opt.mode)}
                          className={`group relative rounded-2xl p-2.5 text-start border transition-colors ${
                            selected
                              ? 'border-[#D6A64B] bg-[#D6A64B]/10 dark:bg-[#D6A64B]/12'
                              : 'border-[#0B1424]/12 dark:border-white/12 bg-white dark:bg-[#101C30] hover:border-[#D6A64B]/50'
                          }`}
                        >
                          {/* Mini UI Theme Preview Thumbnail */}
                          <div className="relative h-14 w-full rounded-xl overflow-hidden border border-[#0B1424]/12 dark:border-white/12 mb-2.5">
                            {opt.mode === 'system' && (
                              <div className="h-full w-full grid grid-cols-2">
                                <div className="bg-[#0B1424] p-1.5 flex flex-col justify-between">
                                  <div className="h-1.5 w-5 rounded-full bg-[#D6A64B]" />
                                  <div className="space-y-1">
                                    <div className="h-1 w-full rounded-full bg-white/30" />
                                    <div className="h-1 w-3/4 rounded-full bg-white/18" />
                                  </div>
                                </div>
                                <div className="bg-[#F8F7F3] p-1.5 flex flex-col justify-between">
                                  <div className="h-1.5 w-5 rounded-full bg-[#0B1424]/75" />
                                  <div className="space-y-1">
                                    <div className="h-1 w-full rounded-full bg-[#0B1424]/25" />
                                    <div className="h-1 w-3/4 rounded-full bg-[#0B1424]/14" />
                                  </div>
                                </div>
                              </div>
                            )}
                            {opt.mode === 'light' && (
                              <div className="h-full w-full bg-[#F8F7F3] p-1.5 flex flex-col justify-between">
                                <div className="flex items-center justify-between">
                                  <div className="h-1.5 w-8 rounded-full bg-[#0B1424]/80" />
                                  <div className="h-2 w-2 rounded-full bg-[#D6A64B]" />
                                </div>
                                <div className="rounded-md bg-white border border-[#0B1424]/10 p-1 space-y-1">
                                  <div className="h-1 w-3/4 rounded-full bg-[#0B1424]/30" />
                                  <div className="h-1 w-1/2 rounded-full bg-[#D6A64B]/70" />
                                </div>
                              </div>
                            )}
                            {opt.mode === 'dark' && (
                              <div className="h-full w-full bg-[#0B1424] p-1.5 flex flex-col justify-between">
                                <div className="flex items-center justify-between">
                                  <div className="h-1.5 w-8 rounded-full bg-[#F8F7F3]/85" />
                                  <div className="h-2 w-2 rounded-full bg-[#D6A64B]" />
                                </div>
                                <div className="rounded-md bg-[#17263B] border border-white/10 p-1 space-y-1">
                                  <div className="h-1 w-3/4 rounded-full bg-white/30" />
                                  <div className="h-1 w-1/2 rounded-full bg-[#D6A64B]/80" />
                                </div>
                              </div>
                            )}
                            {selected && (
                              <span className="absolute top-1 end-1 h-4.5 w-4.5 rounded-full bg-[#D6A64B] text-[#0B1424] flex items-center justify-center shadow">
                                <Check className="h-3 w-3 stroke-[3]" />
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <OptIcon
                              className={`h-3.5 w-3.5 shrink-0 ${
                                selected
                                  ? 'text-[#B48124] dark:text-[#D6A64B]'
                                  : 'text-[#647082] dark:text-[#9BA8BA]'
                              }`}
                            />
                            <span
                              className={`text-[12px] font-semibold truncate ${
                                selected
                                  ? 'text-[#0B1424] dark:text-[#F8F7F3]'
                                  : 'text-[#313B4B] dark:text-[#CBD5E1]'
                              }`}
                            >
                              {opt.label}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[10.5px] text-[#647082] dark:text-[#9BA8BA] truncate">
                            {opt.hint}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Language Row */}
            <button
              type="button"
              onClick={() => onNavigate('language_selection')}
              className="w-full min-h-[58px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Globe className="h-[22px] w-[22px] text-[#C28F33] dark:text-[#D6A64B] shrink-0 stroke-[1.75]" />
                <span className="text-[15px] font-medium text-[#0B1424] dark:text-[#F8F7F3] truncate">
                  {t(lang, 'language')}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[13px] text-[#515C6E] dark:text-[#C5D0DF]">
                  {isUrdu ? 'اردو / English' : 'English / اردو'}
                </span>
                <Chevron className="h-4.5 w-4.5 text-[#7A879A] dark:text-[#9BA8BA]" />
              </div>
            </button>

            {/* Measurement Units Row */}
            <button
              type="button"
              onClick={() => onNavigate('unit_selection')}
              className="w-full min-h-[58px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Ruler className="h-[22px] w-[22px] text-[#C28F33] dark:text-[#D6A64B] shrink-0 stroke-[1.75]" />
                <span className="text-[15px] font-medium text-[#0B1424] dark:text-[#F8F7F3] truncate">
                  {t(lang, 'units')}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[13px] text-[#515C6E] dark:text-[#C5D0DF]">
                  {shop.defaultUnit === 'in'
                    ? isUrdu
                      ? 'انچ'
                      : 'Inches'
                    : isUrdu
                      ? 'سینٹی میٹر'
                      : 'Centimeters'}
                </span>
                <Chevron className="h-4.5 w-4.5 text-[#7A879A] dark:text-[#9BA8BA]" />
              </div>
            </button>
          </div>
        </section>

        {/* SECTION 2: My Studio */}
        <section className="space-y-2.5">
          <SectionHeading title={isUrdu ? 'میرا اسٹوڈیو' : 'My Studio'} />
          <div className="rounded-[18px] overflow-hidden border border-[#0B1424]/10 dark:border-white/12 bg-white dark:bg-[#0F1B2E] shadow-[0_2px_10px_rgba(11,20,36,0.04)] dark:shadow-none">
            <button
              type="button"
              onClick={() => onNavigate('shop_profile')}
              className="w-full min-h-[64px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Store className="h-[22px] w-[22px] text-[#C28F33] dark:text-[#D6A64B] shrink-0 stroke-[1.75]" />
                <div className="min-w-0">
                  <div className="text-[15px] font-medium text-[#0B1424] dark:text-[#F8F7F3] leading-snug">
                    {t(lang, 'shopInfo')}
                  </div>
                  <div className="text-[12px] text-[#647082] dark:text-[#9BA8BA] truncate">
                    {shop.shopName
                      ? shop.shopName
                      : isUrdu
                        ? 'اپنی دکان کی تفصیلات ترتیب دیں'
                        : 'Manage your shop details'}
                  </div>
                </div>
              </div>
              <Chevron className="h-4.5 w-4.5 text-[#7A879A] dark:text-[#9BA8BA] shrink-0" />
            </button>
          </div>
        </section>

        {/* SECTION 3: Privacy & Security */}
        <section className="space-y-2.5">
          <SectionHeading title={isUrdu ? 'رازداری اور سیکیورٹی' : 'Privacy & Security'} />
          <div className="rounded-[18px] overflow-hidden border border-[#0B1424]/10 dark:border-white/12 bg-white dark:bg-[#0F1B2E] shadow-[0_2px_10px_rgba(11,20,36,0.04)] dark:shadow-none divide-y divide-[#0B1424]/8 dark:divide-white/8">
            <button
              type="button"
              onClick={() => onOpenPrivacy('policy')}
              className="w-full min-h-[64px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <ShieldCheck className="h-[22px] w-[22px] text-[#C28F33] dark:text-[#D6A64B] shrink-0 stroke-[1.75]" />
                <div className="min-w-0">
                  <div className="text-[15px] font-medium text-[#0B1424] dark:text-[#F8F7F3] leading-snug">
                    {isUrdu ? 'رازداری کی پالیسی' : 'Privacy Policy'}
                  </div>
                  <div className="text-[12px] text-[#647082] dark:text-[#9BA8BA] truncate">
                    {isUrdu ? 'ہم آپ کے ڈیٹا کی حفاظت کیسے کرتے ہیں' : 'How we protect your data'}
                  </div>
                </div>
              </div>
              <Chevron className="h-4.5 w-4.5 text-[#7A879A] dark:text-[#9BA8BA] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onOpenPrivacy('data')}
              className="w-full min-h-[64px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Lock className="h-[22px] w-[22px] text-[#C28F33] dark:text-[#D6A64B] shrink-0 stroke-[1.75]" />
                <div className="min-w-0">
                  <div className="text-[15px] font-medium text-[#0B1424] dark:text-[#F8F7F3] leading-snug">
                    {isUrdu ? 'ڈیٹا کی رازداری' : 'Data Privacy'}
                  </div>
                  <div className="text-[12px] text-[#647082] dark:text-[#9BA8BA] truncate">
                    {isUrdu ? 'آپ کا ڈیٹا اور حقوق' : 'Your data and rights'}
                  </div>
                </div>
              </div>
              <Chevron className="h-4.5 w-4.5 text-[#7A879A] dark:text-[#9BA8BA] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onOpenPrivacy('permissions')}
              className="w-full min-h-[64px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Smartphone className="h-[22px] w-[22px] text-[#C28F33] dark:text-[#D6A64B] shrink-0 stroke-[1.75]" />
                <div className="min-w-0">
                  <div className="text-[15px] font-medium text-[#0B1424] dark:text-[#F8F7F3] leading-snug">
                    {isUrdu ? 'ایپ کی اجازتیں' : 'App Permissions'}
                  </div>
                  <div className="text-[12px] text-[#647082] dark:text-[#9BA8BA] truncate">
                    {isUrdu ? 'اینڈرائیڈ اجازتوں کی تفصیل' : 'Manage app permissions'}
                  </div>
                </div>
              </div>
              <Chevron className="h-4.5 w-4.5 text-[#7A879A] dark:text-[#9BA8BA] shrink-0" />
            </button>
          </div>
        </section>

        {/* SECTION 4: Experience (Real persisted Reduced Motion switch only) */}
        <section className="space-y-2.5">
          <SectionHeading title={isUrdu ? 'تجربہ' : 'Experience'} />
          <div className="rounded-[18px] overflow-hidden border border-[#0B1424]/10 dark:border-white/12 bg-white dark:bg-[#0F1B2E] shadow-[0_2px_10px_rgba(11,20,36,0.04)] dark:shadow-none">
            <div className="min-h-[64px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <Sparkles className="h-[22px] w-[22px] text-[#C28F33] dark:text-[#D6A64B] shrink-0 stroke-[1.75]" />
                <div className="min-w-0">
                  <div className="text-[15px] font-medium text-[#0B1424] dark:text-[#F8F7F3] leading-snug">
                    {isUrdu ? 'کم اینیمیشن' : 'Reduced Motion'}
                  </div>
                  <div className="text-[12px] text-[#647082] dark:text-[#9BA8BA] truncate">
                    {isUrdu
                      ? 'اسکرینوں پر حرکات اور اینیمیشن کم کریں'
                      : 'Minimize animations across screens'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={reducedMotion}
                aria-label={isUrdu ? 'کم اینیمیشن' : 'Reduced Motion'}
                onClick={() => onToggleReducedMotion(!reducedMotion)}
                className={`relative inline-flex h-[28px] w-[50px] shrink-0 items-center rounded-full transition-colors ${
                  reducedMotion
                    ? 'bg-[#D6A64B]'
                    : 'bg-[#0B1424]/18 dark:bg-white/18'
                }`}
              >
                <span
                  className={`inline-block h-[22px] w-[22px] transform rounded-full bg-white shadow-sm transition-transform ${
                    reducedMotion
                      ? rtl
                        ? '-translate-x-[25px]'
                        : 'translate-x-[25px]'
                      : rtl
                        ? '-translate-x-[3px]'
                        : 'translate-x-[3px]'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 5: About TailorMate */}
        <section className="space-y-2.5">
          <SectionHeading title={t(lang, 'aboutTailorMate')} />
          <div className="rounded-[18px] overflow-hidden border border-[#0B1424]/10 dark:border-white/12 bg-white dark:bg-[#0F1B2E] shadow-[0_2px_10px_rgba(11,20,36,0.04)] dark:shadow-none divide-y divide-[#0B1424]/8 dark:divide-white/8">
            <button
              type="button"
              onClick={() => onNavigate('tech_stack')}
              className="w-full min-h-[64px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Code2 className="h-[22px] w-[22px] text-[#C28F33] dark:text-[#D6A64B] shrink-0 stroke-[1.75]" />
                <div className="min-w-0">
                  <div className="text-[15px] font-medium text-[#0B1424] dark:text-[#F8F7F3] leading-snug">
                    {isUrdu ? 'ٹیکنالوجی اسٹیک' : 'Built With Technology'}
                  </div>
                  <div className="text-[12px] text-[#647082] dark:text-[#9BA8BA] truncate">
                    React • Capacitor • Firebase • SQLite
                  </div>
                </div>
              </div>
              <Chevron className="h-4.5 w-4.5 text-[#7A879A] dark:text-[#9BA8BA] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('about_tailormate')}
              className="w-full min-h-[64px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Info className="h-[22px] w-[22px] text-[#C28F33] dark:text-[#D6A64B] shrink-0 stroke-[1.75]" />
                <div className="min-w-0">
                  <div className="text-[15px] font-medium text-[#0B1424] dark:text-[#F8F7F3] leading-snug">
                    {t(lang, 'aboutTailorMate')}
                  </div>
                  <div className="text-[12px] text-[#647082] dark:text-[#9BA8BA] truncate tabular-nums">
                    {isUrdu ? 'ورژن 1.0 • بلڈ 1' : 'Version 1.0 • Build 1'}
                  </div>
                </div>
              </div>
              <Chevron className="h-4.5 w-4.5 text-[#7A879A] dark:text-[#9BA8BA] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('how_to_use')}
              className="w-full min-h-[58px] px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <BookOpen className="h-[20px] w-[20px] text-[#C28F33] dark:text-[#D6A64B] shrink-0 stroke-[1.75]" />
                <div className="min-w-0">
                  <div className="text-[14.5px] font-medium text-[#0B1424] dark:text-[#F8F7F3] leading-snug">
                    {t(lang, 'howToUse')}
                  </div>
                  <div className="text-[11.5px] text-[#647082] dark:text-[#9BA8BA] truncate">
                    {isUrdu ? 'اسٹوڈیو استعمال کی مختصر رہنمائی' : 'Quick studio workflow guide'}
                  </div>
                </div>
              </div>
              <Chevron className="h-4.5 w-4.5 text-[#7A879A] dark:text-[#9BA8BA] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('about_developer')}
              className="w-full min-h-[58px] px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#0B1424]/[0.025] dark:hover:bg-white/[0.03] transition-colors text-start"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <UserRound className="h-[20px] w-[20px] text-[#C28F33] dark:text-[#D6A64B] shrink-0 stroke-[1.75]" />
                <div className="min-w-0">
                  <div className="text-[14.5px] font-medium text-[#0B1424] dark:text-[#F8F7F3] leading-snug">
                    {t(lang, 'aboutDeveloper')}
                  </div>
                  <div className="text-[11.5px] text-[#647082] dark:text-[#9BA8BA] truncate">
                    Bait Ullah Mohammadi
                  </div>
                </div>
              </div>
              <Chevron className="h-4.5 w-4.5 text-[#7A879A] dark:text-[#9BA8BA] shrink-0" />
            </button>
          </div>
        </section>

        {/* Bottom Brand Tagline */}
        <footer className="pt-2 pb-1 flex items-center justify-center gap-3">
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

      <ConfirmDialog
        open={confirmSignOut}
        title={t(lang, 'signOutConfirmTitle')}
        message={t(lang, 'signOutConfirmBody')}
        confirmLabel={t(lang, 'signOutBtn')}
        cancelLabel={t(lang, 'cancel')}
        onConfirm={() => {
          setConfirmSignOut(false);
          void onSignOut();
        }}
        onCancel={() => setConfirmSignOut(false)}
      />
    </div>
  );
};
