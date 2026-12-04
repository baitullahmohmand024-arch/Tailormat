import React from 'react';
import {
  Atom,
  Code2,
  Cloud,
  Database,
  FileText,
  Flame,
  Layers,
  Smartphone,
  Zap,
} from 'lucide-react';
import { isRtl } from '../i18n/translations';
import { Language } from '../types/models';

interface TechStackScreenProps {
  language: Language;
}

interface TechItem {
  name: string;
  version: string;
  category: string;
  roleEn: string;
  roleUr: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
}

const VERIFIED_STACK: TechItem[] = [
  {
    name: 'React',
    version: '19',
    category: 'UI Architecture',
    roleEn: 'Powers TailorMate’s responsive screens, modular studio workflows, and instant state updates.',
    roleUr: 'ایپ کے تمام جدید اسکرینز، ماڈیولر ڈیزائن اور تیز رفتار یوزر انٹرفیس کی بنیاد۔',
    icon: Atom,
    accentClass: 'text-sky-500 dark:text-sky-400',
  },
  {
    name: 'TypeScript',
    version: '7',
    category: 'Language',
    roleEn: 'Provides strict static typing across customer profiles, measurement versions, and sync logic.',
    roleUr: 'گاہکوں، پیمائش کے ورژنز اور سنک لاجک میں مکمل ٹائپ سیفٹی اور مضبوطی۔',
    icon: Code2,
    accentClass: 'text-blue-600 dark:text-blue-400',
  },
  {
    name: 'Vite',
    version: '8',
    category: 'Build Engine',
    roleEn: 'Bundles production assets, offline fonts, and WebAssembly cleanly for fast app startup.',
    roleUr: 'فوری ایپ لوڈنگ کے لیے آف لائن فونٹس، تصاویر اور پروڈکشن کوڈ کی تیز بنڈلنگ۔',
    icon: Zap,
    accentClass: 'text-amber-600 dark:text-amber-400',
  },
  {
    name: 'Tailwind CSS',
    version: '4',
    category: 'Design System',
    roleEn: 'Delivers the navy-and-gold theme system, Light/Dark/System modes, and native Urdu RTL layouts.',
    roleUr: 'نیوی اور گولڈ ڈیزائن سسٹم، لائٹ/ڈارک/سسٹم تھیم اور مکمل اردو RTL لے آؤٹ۔',
    icon: Layers,
    accentClass: 'text-teal-600 dark:text-teal-400',
  },
  {
    name: 'Capacitor',
    version: '8',
    category: 'Android Runtime',
    roleEn: 'Bridges TailorMate to native Android features including filesystem storage, sharing, and SIM SMS.',
    roleUr: 'اینڈرائیڈ ایپ پیکجنگ، فائل اسٹوریج، شیئرنگ اور مقامی سم SMS سروس کا ربط۔',
    icon: Smartphone,
    accentClass: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    name: 'SQLite (sql.js)',
    version: '1.17',
    category: 'Offline Database',
    roleEn: 'Stores all customers, measurements, and shop records locally on-device with IndexedDB persistence.',
    roleUr: 'تمام گاہکوں اور پیمائشوں کا ڈیٹا مکمل طور پر آف لائن فون میں محفوظ رکھتا ہے۔',
    icon: Database,
    accentClass: 'text-[#B8872E] dark:text-[#E0B55E]',
  },
  {
    name: 'Firebase Auth',
    version: '12',
    category: 'Authentication',
    roleEn: 'Handles verified Google Sign-In, linked email/app-password sign-in, and password reset flows.',
    roleUr: 'محفوظ گوگل سائن ان، منسلک ای میل پاسورڈ لاگ ان اور پاسورڈ ری سیٹ کی سہولت۔',
    icon: Flame,
    accentClass: 'text-orange-600 dark:text-orange-400',
  },
  {
    name: 'Cloud Firestore',
    version: '12',
    category: 'Cloud Sync',
    roleEn: 'Provides optional automatic background cloud backup and multi-device record synchronization.',
    roleUr: 'اختیاری خودکار کلاؤڈ بیک اپ اور ملٹی ڈیوائس ڈیٹا سنک کی محفوظ سہولت۔',
    icon: Cloud,
    accentClass: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    name: 'jsPDF',
    version: '4',
    category: 'Document Export',
    roleEn: 'Generates printable A4 tailoring measurement sheets and customer PDF reports completely offline.',
    roleUr: 'آف لائن پرنٹ ایبل A4 پیمائش شیٹس اور پروفیشنل پی ڈی ایف رپورٹس بناتا ہے۔',
    icon: FileText,
    accentClass: 'text-rose-600 dark:text-rose-400',
  },
];

export const TechStackScreen: React.FC<TechStackScreenProps> = ({ language }) => {
  const rtl = isRtl(language);
  const ur = language === 'ur';

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="max-w-2xl mx-auto space-y-5">
      <section className="rounded-2xl bg-[#0B1424] border border-white/12 p-5 text-[#F8F7F3] space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E0B55E]">
          {ur ? 'جدید انجینئرنگ' : 'BUILT WITH TECHNOLOGY'}
        </div>
        <h2 className="font-display text-xl font-semibold leading-snug">
          {ur ? 'TailorMate کی تصدیق شدہ ٹیکنالوجیز' : 'Engineered for Offline Precision'}
        </h2>
        <p className="text-xs sm:text-sm text-[#9BA8BA] leading-relaxed">
          {ur
            ? 'یہ وہ حقیقی ٹیکنالوجیز ہیں جن پر TailorMate کی اینڈرائیڈ اور ویب ایپلیکیشن تعمیر کی گئی ہے۔'
            : 'Every technology listed below is actively used inside this TailorMate application build.'}
        </p>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {VERIFIED_STACK.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.name} className="tm-card p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-10 w-10 rounded-xl bg-[#0B1424]/[0.05] dark:bg-[#17263B] border border-[#0B1424]/8 dark:border-white/10 flex items-center justify-center shrink-0">
                    <Icon className={`h-5 w-5 ${item.accentClass}`} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3] truncate">
                      {item.name}
                    </h3>
                    <div className="text-[11px] text-[#647082] dark:text-[#9BA8BA] truncate">
                      {item.category}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[11px] font-medium text-[#9F7422] dark:text-[#E0B55E] shrink-0">
                  v{item.version}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#4B5565] dark:text-[#9BA8BA]">
                {ur ? item.roleUr : item.roleEn}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
};
