import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  MessageSquare,
  Ruler,
  Settings,
  UserPlus,
  Users,
} from 'lucide-react';
import { BUNDLED_IMAGES } from '../constants/assets';
import { isRtl, t } from '../i18n/translations';
import { Customer, DashboardStats, ScreenName, ShopProfile } from '../types/models';

interface DashboardScreenProps {
  shop: ShopProfile;
  stats: DashboardStats;
  recentCustomers: Customer[];
  onNavigate: (screen: ScreenName) => void;
  onOpenCustomer: (customerId: string) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  shop,
  stats,
  recentCustomers,
  onNavigate,
  onOpenCustomer,
}) => {
  const lang = shop.language;
  const rtl = isRtl(lang);
  const Chevron = rtl ? ChevronLeft : ChevronRight;

  const quickActions: Array<{
    title: string;
    subtitle: string;
    screen: ScreenName;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      title: t(lang, 'addCustomer'),
      subtitle: lang === 'ur' ? 'نیا گاہک درج کریں' : 'Register new profile',
      screen: 'add_customer',
      icon: UserPlus,
    },
    {
      title: t(lang, 'customerList'),
      subtitle: lang === 'ur' ? 'فوری تلاش کریں' : 'Search & open records',
      screen: 'customer_list',
      icon: Users,
    },
    {
      title: t(lang, 'measurements'),
      subtitle: lang === 'ur' ? 'لباس کی پیمائش لیں' : 'Digital tailoring pad',
      screen: 'garment_selection',
      icon: Ruler,
    },
    {
      title: t(lang, 'pdfGallery'),
      subtitle: lang === 'ur' ? 'محفوظ شدہ رپورٹس' : 'Saved print reports',
      screen: 'pdf_gallery',
      icon: FileText,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Architectural Studio Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0B1424] border border-white/10 text-[#F8F7F3] min-h-[148px] sm:min-h-[172px] flex items-center">
        <img
          src={BUNDLED_IMAGES.heroSuit}
          alt={lang === 'ur' ? 'ٹیلر میٹ اسٹوڈیو' : 'Bespoke tailored suit'}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-55"
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${
            rtl
              ? 'bg-gradient-to-l from-[#0B1424] via-[#0B1424]/88 to-[#0B1424]/25'
              : 'bg-gradient-to-r from-[#0B1424] via-[#0B1424]/88 to-[#0B1424]/25'
          }`}
        />
        <div className="relative z-10 p-5 sm:p-7 max-w-lg space-y-1.5">
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#D6A64B]">
            <span className="h-px w-5 bg-[#D6A64B]" aria-hidden="true" />
            <span>{shop.shopName || t(lang, 'appName')}</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold leading-snug text-[#F8F7F3] tracking-tight">
            {t(lang, 'dashboardHeroTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-[#9BA8BA] leading-relaxed">
            {shop.address ? shop.address : t(lang, 'dashboardHeroSub')}
          </p>
        </div>
      </section>

      {/* Main Responsive Grid: Actions + Studio Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 2x2 Action Grid + SMS Center */}
        <section className="lg:col-span-8 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.screen}
                  type="button"
                  onClick={() => onNavigate(action.screen)}
                  className="group tm-card min-h-[104px] p-4 sm:p-5 flex flex-col items-start justify-between text-start hover:border-[#D6A64B]/55 transition-colors active:scale-[0.985]"
                >
                  <div className="w-full flex items-center justify-between gap-2">
                    <div className="h-9 w-9 rounded-lg bg-[#0B1424] dark:bg-[#17263B] border border-transparent dark:border-white/10 text-[#D6A64B] flex items-center justify-center shrink-0">
                      <Icon className="h-4.5 w-4.5 stroke-[1.85]" />
                    </div>
                    <Chevron className="h-4 w-4 text-[#9BA8BA] group-hover:text-[#D6A64B] transition-colors shrink-0" />
                  </div>
                  <div className="mt-3.5 min-w-0">
                    <div className="text-sm sm:text-[15px] font-semibold text-[#0B1424] dark:text-[#F8F7F3] leading-snug">
                      {action.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#647082] dark:text-[#9BA8BA] leading-snug hidden sm:block">
                      {action.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* SMS Center Feature Card */}
          <button
            type="button"
            onClick={() => onNavigate('sms_center')}
            className="w-full group min-h-[72px] rounded-2xl bg-[#101C30] hover:bg-[#17263B] border border-[#D6A64B]/35 hover:border-[#D6A64B]/65 px-4 py-3.5 sm:px-5 flex items-center justify-between gap-4 text-start transition-colors active:scale-[0.985]"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="h-10 w-10 rounded-xl bg-[#D6A64B]/14 border border-[#D6A64B]/30 text-[#D6A64B] flex items-center justify-center shrink-0">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm sm:text-[15px] font-semibold text-[#F8F7F3] leading-snug">
                  {t(lang, 'smsCenter')}
                </div>
                <div className="mt-0.5 text-xs text-[#9BA8BA] leading-snug truncate">
                  {t(lang, 'smsCenterSub')}
                </div>
              </div>
            </div>
            <Chevron className="h-4.5 w-4.5 text-[#D6A64B] shrink-0" />
          </button>
        </section>

        {/* Studio Metrics + Settings Shortcut */}
        <section className="lg:col-span-4 space-y-3">
          <div className="tm-card overflow-hidden">
            <div className="px-4 py-3 border-b border-[#0B1424]/8 dark:border-white/8 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5B6678] dark:text-[#9BA8BA]">
                {t(lang, 'quickStats')}
              </h3>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-1 divide-x lg:divide-x-0 lg:divide-y divide-[#0B1424]/8 dark:divide-white/8 rtl:divide-x-reverse">
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs text-[#647082] dark:text-[#9BA8BA] truncate">
                    {t(lang, 'totalCustomers')}
                  </div>
                  <div className="mt-1 text-2xl font-semibold text-[#0B1424] dark:text-[#F8F7F3] tabular-nums tracking-tight">
                    {stats.totalCustomers}
                  </div>
                </div>
                <Users className="h-4.5 w-4.5 text-[#D6A64B] shrink-0" />
              </div>

              <div className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs text-[#647082] dark:text-[#9BA8BA] truncate">
                    {t(lang, 'totalRecords')}
                  </div>
                  <div className="mt-1 text-2xl font-semibold text-[#0B1424] dark:text-[#F8F7F3] tabular-nums tracking-tight">
                    {stats.totalMeasurements}
                  </div>
                </div>
                <Ruler className="h-4.5 w-4.5 text-[#D6A64B] shrink-0" />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="w-full tm-card min-h-[48px] px-4 py-3 flex items-center justify-between text-sm font-medium text-[#0B1424] dark:text-[#F8F7F3] hover:border-[#D6A64B]/50 transition-colors active:scale-[0.985]"
          >
            <span className="flex items-center gap-2.5">
              <Settings className="h-4 w-4 text-[#D6A64B]" />
              <span>{t(lang, 'navSettings')}</span>
            </span>
            <Chevron className="h-4 w-4 text-[#9BA8BA]" />
          </button>
        </section>
      </div>

      {/* Recent Customers */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5B6678] dark:text-[#9BA8BA]">
            {t(lang, 'recentCustomers')}
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('customer_list')}
            className="text-xs font-semibold text-[#9F7422] dark:text-[#D6A64B] hover:underline"
          >
            {t(lang, 'customerList')}
          </button>
        </div>

        {recentCustomers.length === 0 ? (
          <div className="tm-card p-7 text-center">
            <p className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
              {t(lang, 'noCustomersTitle')}
            </p>
            <p className="mt-1 text-xs text-[#647082] dark:text-[#9BA8BA]">
              {t(lang, 'noCustomersSub')}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('add_customer')}
              className="tm-btn-primary mt-4 min-h-[42px] px-4 text-xs"
            >
              <UserPlus className="h-4 w-4" />
              <span>{t(lang, 'addCustomer')}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {recentCustomers.slice(0, 6).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onOpenCustomer(c.id)}
                className="tm-card min-h-[64px] px-4 py-3 flex items-center justify-between gap-3 text-start hover:border-[#D6A64B]/55 transition-colors active:scale-[0.985]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {c.avatarDataUrl ? (
                    <img
                      src={c.avatarDataUrl}
                      alt={c.fullName}
                      className="h-10 w-10 rounded-full object-cover shrink-0 border border-[#D6A64B]/35"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-[#0B1424] dark:bg-[#17263B] border border-transparent dark:border-white/10 text-[#D6A64B] flex items-center justify-center font-semibold text-sm shrink-0">
                      {c.fullName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3] truncate">
                      {c.fullName}
                    </div>
                    <div className="text-xs text-[#647082] dark:text-[#9BA8BA] truncate tabular-nums">
                      {c.phone || (c.gender === 'male' ? t(lang, 'male') : t(lang, 'female'))}
                    </div>
                  </div>
                </div>
                <Chevron className="h-4 w-4 text-[#9BA8BA] shrink-0" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
