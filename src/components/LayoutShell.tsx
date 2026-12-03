import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Home,
  MessageSquare,
  Ruler,
  Settings,
  Users,
} from 'lucide-react';
import { isRtl, t } from '../i18n/translations';
import { Language, ScreenName, ShopProfile } from '../types/models';
import { BrandMark } from './BrandMark';

interface LayoutShellProps {
  shop: ShopProfile;
  currentScreen: ScreenName;
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  onNavigate: (screen: ScreenName) => void;
  rightAction?: React.ReactNode;
  syncBadge?: React.ReactNode;
  hideNav?: boolean;
  children: React.ReactNode;
}

export const LayoutShell: React.FC<LayoutShellProps> = ({
  shop,
  currentScreen,
  title,
  subtitle,
  showBack = false,
  onBack,
  onNavigate,
  rightAction,
  syncBadge,
  hideNav = false,
  children,
}) => {
  const lang: Language = shop.language;
  const rtl = isRtl(lang);

  const navItems: Array<{
    key: 'home' | 'customers' | 'measurements' | 'pdfs' | 'sms' | 'settings';
    label: string;
    screen: ScreenName;
    icon: React.ComponentType<{ className?: string }>;
    matchScreens: ScreenName[];
  }> = [
    {
      key: 'home',
      label: t(lang, 'navHome'),
      screen: 'dashboard',
      icon: Home,
      matchScreens: ['dashboard'],
    },
    {
      key: 'customers',
      label: t(lang, 'navCustomers'),
      screen: 'customer_list',
      icon: Users,
      matchScreens: ['customer_list', 'add_customer', 'customer_profile', 'edit_customer'],
    },
    {
      key: 'measurements',
      label: t(lang, 'navMeasurements'),
      screen: 'garment_selection',
      icon: Ruler,
      matchScreens: [
        'garment_selection',
        'measurement_entry',
        'measurement_preview',
        'measurement_history',
      ],
    },
    {
      key: 'pdfs',
      label: t(lang, 'navPdfs'),
      screen: 'pdf_gallery',
      icon: FileText,
      matchScreens: ['pdf_gallery', 'pdf_preview'],
    },
    {
      key: 'sms',
      label: t(lang, 'smsCenter'),
      screen: 'sms_center',
      icon: MessageSquare,
      matchScreens: ['sms_center', 'sms_schedule', 'sms_history'],
    },
    {
      key: 'settings',
      label: t(lang, 'navSettings'),
      screen: 'settings',
      icon: Settings,
      matchScreens: [
        'settings',
        'account_sync',
        'shop_profile',
        'language_selection',
        'unit_selection',
        'backup_restore',
      ],
    },
  ];

  const desktopNavItems = navItems;
  const mobileNavItems = navItems.filter((item) => item.key !== 'sms');

  const BackIcon = rtl ? ArrowRight : ArrowLeft;

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col lg:flex-row bg-[#F8F7F3] dark:bg-[#0B1424] text-[#0B1424] dark:text-[#F8F7F3] transition-colors"
    >
      {/* Desktop Sidebar Rail */}
      {!hideNav && (
        <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col bg-[#061329] text-[#F8F7F3] border-e border-white/10">
          <div className="px-5 py-5 flex items-center gap-3 border-b border-white/10">
            <BrandMark size={44} className="shrink-0" />
            <div className="min-w-0">
              {shop.shopName ? (
                <div className="font-display text-lg font-bold tracking-tight text-[#F4C65E] truncate">
                  {shop.shopName}
                </div>
              ) : (
                <div className="font-display text-lg font-bold tracking-tight truncate">
                  <span className="text-[#F8F7F3]">Tailor</span>
                  <span className="text-[#F4C65E]">Mate</span>
                </div>
              )}
              <div className="text-xs text-[#C7CBD4] truncate">
                {shop.ownerName || t(lang, 'tagline')}
              </div>
            </div>
          </div>

          <nav className="flex-1 px-3 py-5 space-y-1.5" aria-label="Primary navigation">
            {desktopNavItems.map((item) => {
              const active = item.matchScreens.includes(currentScreen);
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.screen)}
                  className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#D6A64B] text-[#0B1424] font-semibold shadow-sm'
                      : 'text-[#CBD2DC] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-white/10 text-xs text-[#8C96A5]">
            <p className="font-medium text-[#D6A64B]">TailorMate</p>
            <p className="mt-0.5">{t(lang, 'offlineBadge')}</p>
          </div>
        </aside>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 bg-[#0B1424] text-[#F8F7F3] border-b border-white/10 pt-safe">
          <div className="max-w-6xl mx-auto h-14 px-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {showBack && onBack ? (
                <button
                  type="button"
                  onClick={onBack}
                  className="min-h-[44px] min-w-[44px] -ms-2 flex items-center justify-center rounded-xl text-[#F8F7F3] hover:bg-white/10 transition-colors shrink-0"
                  aria-label={t(lang, 'back')}
                >
                  <BackIcon className="h-5 w-5" />
                </button>
              ) : (
                <div className="lg:hidden shrink-0">
                  <BrandMark size={30} />
                </div>
              )}

              <div className="min-w-0">
                <h1 className="font-display text-base sm:text-lg font-bold text-[#D6A64B] truncate leading-tight">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-[11px] text-[#CBD2DC] truncate leading-tight">{subtitle}</p>
                )}
              </div>
            </div>

            {(syncBadge || rightAction) ? (
              <div className="shrink-0 flex items-center gap-2">
                {syncBadge}
                {rightAction}
              </div>
            ) : null}
          </div>
        </header>

        {/* Scrollable Content */}
        <main className={`flex-1 w-full max-w-6xl mx-auto px-4 py-5 sm:px-6 ${!hideNav ? 'pb-24 lg:pb-8' : 'pb-8'}`}>
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (5 Tabs) */}
      {!hideNav && (
        <nav
          aria-label="Mobile bottom navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B1424] border-t border-white/12 pb-safe shadow-[0_-4px_16px_rgba(0,0,0,0.25)]"
        >
          <div className="grid grid-cols-5 items-center h-16 max-w-lg mx-auto px-1">
            {mobileNavItems.map((item) => {
              const active = item.matchScreens.includes(currentScreen);
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.screen)}
                  className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                    active ? 'text-[#D6A64B]' : 'text-[#8C96A5] hover:text-[#F8F7F3]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-[10px] font-medium tracking-tight truncate max-w-full px-1">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
