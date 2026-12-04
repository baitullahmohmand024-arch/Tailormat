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
  hideTopBar?: boolean;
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
  hideTopBar = false,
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
        'privacy_policy',
        'tech_stack',
        'about_tailormate',
        'about_developer',
        'how_to_use',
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
        <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col bg-[#0B1424] text-[#F8F7F3] border-e border-white/10">
          <div className="px-5 h-16 flex items-center gap-3 border-b border-white/8">
            <BrandMark size={34} className="shrink-0" />
            <div className="min-w-0">
              {shop.shopName ? (
                <div className="font-display text-base font-semibold tracking-tight text-[#F8F7F3] truncate">
                  {shop.shopName}
                </div>
              ) : (
                <div className="font-display text-base font-semibold tracking-tight truncate">
                  <span className="text-[#F8F7F3]">Tailor</span>
                  <span className="text-[#D6A64B]">Mate</span>
                </div>
              )}
              <div className="text-[11px] text-[#9BA8BA] truncate">
                {shop.ownerName || t(lang, 'tagline')}
              </div>
            </div>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Primary navigation">
            {desktopNavItems.map((item) => {
              const active = item.matchScreens.includes(currentScreen);
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.screen)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#17263B] text-[#F8F7F3] font-semibold border border-[#D6A64B]/30'
                      : 'text-[#9BA8BA] hover:bg-white/[0.04] hover:text-[#F8F7F3] font-medium border border-transparent'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute start-0 top-2.5 bottom-2.5 w-[3px] rounded-full bg-[#D6A64B]"
                    />
                  )}
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 ${
                      active ? 'text-[#D6A64B]' : 'text-[#9BA8BA]'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="px-5 py-4 border-t border-white/8 text-[11px] text-[#9BA8BA]">
            <p className="font-semibold text-[#F8F7F3]">
              Tailor<span className="text-[#D6A64B]">Mate</span>
            </p>
            <p className="mt-0.5 text-[#9BA8BA]">{t(lang, 'offlineBadge')}</p>
          </div>
        </aside>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top App Bar */}
        {!hideTopBar && (
          <header className="sticky top-0 z-30 bg-[#0B1424] text-[#F8F7F3] border-b border-white/10 pt-safe">
            <div className="max-w-6xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {showBack && onBack ? (
                  <button
                    type="button"
                    onClick={onBack}
                    className="min-h-[40px] min-w-[40px] -ms-1.5 flex items-center justify-center rounded-lg text-[#F8F7F3] hover:bg-white/8 transition-colors shrink-0"
                    aria-label={t(lang, 'back')}
                  >
                    <BackIcon className="h-5 w-5" />
                  </button>
                ) : (
                  <div className="lg:hidden shrink-0">
                    <BrandMark size={28} />
                  </div>
                )}

                <div className="min-w-0">
                  <h1 className="font-display text-base sm:text-lg font-semibold text-[#F8F7F3] truncate leading-tight tracking-tight">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="text-[11px] text-[#9BA8BA] truncate leading-tight">{subtitle}</p>
                  )}
                </div>
              </div>

              {syncBadge || rightAction ? (
                <div className="shrink-0 flex items-center gap-2">
                  {syncBadge}
                  {rightAction}
                </div>
              ) : null}
            </div>
          </header>
        )}

        {/* Scrollable Content */}
        <main
          className={
            hideTopBar
              ? `flex-1 w-full ${!hideNav ? 'pb-20 lg:pb-8' : 'pb-8'}`
              : `flex-1 w-full max-w-6xl mx-auto px-4 py-5 sm:px-6 sm:py-6 ${
                  !hideNav ? 'pb-24 lg:pb-10' : 'pb-10'
                }`
          }
        >
          <div key={currentScreen} className="tm-screen-enter">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (5 Tabs) */}
      {!hideNav && (
        <nav
          aria-label="Mobile bottom navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B1424] border-t border-white/10 pb-safe"
        >
          <div className="grid grid-cols-5 items-center h-[60px] max-w-lg mx-auto px-1">
            {mobileNavItems.map((item) => {
              const active = item.matchScreens.includes(currentScreen);
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.screen)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative h-full flex flex-col items-center justify-center gap-1 transition-colors ${
                    active ? 'text-[#D6A64B]' : 'text-[#9BA8BA] hover:text-[#F8F7F3]'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 inset-x-4 h-[2px] rounded-b-full bg-[#D6A64B]"
                    />
                  )}
                  <Icon className={`h-[19px] w-[19px] ${active ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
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
