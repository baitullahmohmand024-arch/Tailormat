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
import { BrandMark } from '../components/BrandMark';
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
      {/* Luxury Tailoring Hero Banner Card matching Reference Image */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0B1424] text-[#F8F7F3] min-h-[156px] sm:min-h-[188px] flex items-center shadow-lg">
        <img
          src={BUNDLED_IMAGES.heroSuit}
          alt="Bespoke tailored suit"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-85"
        />
        <div
          className={`absolute inset-0 ${
            rtl
              ? 'bg-gradient-to-l from-[#0B1424] via-[#0B1424]/85 to-transparent'
              : 'bg-gradient-to-r from-[#0B1424] via-[#0B1424]/85 to-transparent'
          }`}
        />
        <div className="relative z-10 p-6 sm:p-8 max-w-md">
          <div className="mb-2 flex items-center gap-2">
            <BrandMark size={28} className="shrink-0" />
            <span className="font-display text-sm font-bold tracking-wide">
              <span className="text-[#F8F7F3]">Tailor</span>
              <span className="text-[#F4C65E]">Mate</span>
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold leading-snug text-white [text-wrap:balance]">
            {t(lang, 'dashboardHeroTitle')}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#CBD2DC]">
            {shop.address ? `${shop.shopName} · ${shop.address}` : t(lang, 'dashboardHeroSub')}
          </p>
        </div>
      </section>

      {/* Main Responsive Grid: Quick Actions + Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 2x2 Quick Action Cards */}
        <section className="lg:col-span-8 grid grid-cols-2 gap-3.5 sm:gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.screen}
                type="button"
                onClick={() => onNavigate(action.screen)}
                className="group min-h-[112px] rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-4 sm:p-5 flex flex-col items-center justify-center text-center shadow-sm hover:border-[#D6A64B] transition-all active:scale-[0.99]"
              >
                <div className="h-11 w-11 rounded-xl bg-[#0B1424] dark:bg-[#D6A64B]/15 text-[#D6A64B] flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-sm sm:text-base font-bold text-[#0B1424] dark:text-[#F8F7F3] leading-tight">
                  {action.title}
                </span>
                <span className="mt-1 text-[11px] text-[#8C96A5] leading-tight hidden sm:block">
                  {action.subtitle}
                </span>
              </button>
            );
          })}

          {/* Highlighted Gold-Bordered SMS Center Card matching reference mockup */}
          <button
            type="button"
            onClick={() => onNavigate('sms_center')}
            className="col-span-2 group min-h-[84px] rounded-2xl bg-[#0B1424] dark:bg-[#101C30] border-2 border-[#D6A64B] p-4 sm:px-5 flex items-center justify-between gap-4 text-start shadow-md hover:bg-[#101C30] dark:hover:bg-[#15233B] transition-all active:scale-[0.99]"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="h-12 w-12 rounded-xl bg-[#D6A64B] text-[#0B1424] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <MessageSquare className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-bold text-[#F8F7F3] leading-tight">
                  {t(lang, 'smsCenter')}
                </div>
                <div className="mt-0.5 text-xs text-[#CBD2DC] leading-tight truncate">
                  {t(lang, 'smsCenterSub')}
                </div>
              </div>
            </div>
            <Chevron className="h-5 w-5 text-[#D6A64B] shrink-0" />
          </button>
        </section>

        {/* Quick Stats + Settings Shortcut */}
        <section className="lg:col-span-4 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#0B1424] dark:text-[#F8F7F3] mb-3">
              {t(lang, 'quickStats')}
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
              <div className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-4 flex items-center gap-3.5 shadow-sm">
                <div className="h-10 w-10 rounded-xl bg-[#0B1424]/5 dark:bg-white/10 flex items-center justify-center text-[#0B1424] dark:text-[#D6A64B] shrink-0">
                  <Users className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-[#8C96A5] truncate">
                    {t(lang, 'totalCustomers')}
                  </div>
                  <div className="text-2xl font-bold text-[#0B1424] dark:text-white tabular-nums leading-tight">
                    {stats.totalCustomers}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-4 flex items-center gap-3.5 shadow-sm">
                <div className="h-10 w-10 rounded-xl bg-[#0B1424]/5 dark:bg-white/10 flex items-center justify-center text-[#0B1424] dark:text-[#D6A64B] shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-[#8C96A5] truncate">
                    {t(lang, 'totalRecords')}
                  </div>
                  <div className="text-2xl font-bold text-[#0B1424] dark:text-white tabular-nums leading-tight">
                    {stats.totalMeasurements}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="w-full min-h-[48px] rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 px-4 py-3 flex items-center justify-between text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3] hover:border-[#D6A64B] transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Settings className="h-4 w-4 text-[#D6A64B]" />
              <span>{t(lang, 'navSettings')}</span>
            </span>
            <Chevron className="h-4 w-4 text-[#8C96A5]" />
          </button>
        </section>
      </div>

      {/* Recent Customers Strip */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#0B1424] dark:text-[#F8F7F3]">
            {t(lang, 'recentCustomers')}
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('customer_list')}
            className="text-xs font-semibold text-[#B8872E] dark:text-[#D6A64B] hover:underline"
          >
            {t(lang, 'customerList')}
          </button>
        </div>

        {recentCustomers.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-6 text-center">
            <p className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
              {t(lang, 'noCustomersTitle')}
            </p>
            <p className="mt-1 text-xs text-[#8C96A5]">{t(lang, 'noCustomersSub')}</p>
            <button
              type="button"
              onClick={() => onNavigate('add_customer')}
              className="mt-4 min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#D6A64B] text-[#0B1424] px-4 py-2 text-xs font-bold hover:bg-[#E7C170] transition-colors"
            >
              <UserPlus className="h-4 w-4" />
              <span>{t(lang, 'addCustomer')}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentCustomers.slice(0, 6).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onOpenCustomer(c.id)}
                className="min-h-[64px] rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 px-4 py-3 flex items-center justify-between gap-3 text-start hover:border-[#D6A64B] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {c.avatarDataUrl ? (
                    <img
                      src={c.avatarDataUrl}
                      alt={c.fullName}
                      className="h-10 w-10 rounded-full object-cover shrink-0 border border-[#D6A64B]/40"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-[#0B1424] text-[#D6A64B] flex items-center justify-center font-bold text-sm shrink-0">
                      {c.fullName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0B1424] dark:text-[#F8F7F3] truncate">
                      {c.fullName}
                    </div>
                    <div className="text-xs text-[#8C96A5] truncate tabular-nums">
                      {c.phone || (c.gender === 'male' ? t(lang, 'male') : t(lang, 'female'))}
                    </div>
                  </div>
                </div>
                <Chevron className="h-4 w-4 text-[#8C96A5] shrink-0" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
