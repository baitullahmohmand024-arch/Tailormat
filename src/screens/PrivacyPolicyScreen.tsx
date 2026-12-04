import React, { useState } from 'react';
import {
  Cloud,
  Database,
  Globe,
  Info,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import { isRtl } from '../i18n/translations';
import { Language } from '../types/models';

export type PrivacyTab = 'policy' | 'data' | 'permissions';

interface PrivacyPolicyScreenProps {
  language: Language;
  initialTab?: PrivacyTab;
}

export const PrivacyPolicyScreen: React.FC<PrivacyPolicyScreenProps> = ({
  language,
  initialTab = 'policy',
}) => {
  const rtl = isRtl(language);
  const ur = language === 'ur';
  const [activeTab, setActiveTab] = useState<PrivacyTab>(initialTab);

  const policySections = ur
    ? [
        {
          icon: Database,
          title: '1. مقامی ڈیٹا اسٹوریج (آف لائن پہلے)',
          body: 'آپ کی دکان کی تفصیلات، گاہکوں کے نام، فون نمبر، پتے، لباس کے سانچے اور تمام پیمائش کے ریکارڈز بنیادی طور پر آپ کے اپنے موبائل میں مقامی SQLite (sql.js) ڈیٹا بیس میں محفوظ ہوتے ہیں، جو IndexedDB کے ذریعے برقرار رہتا ہے۔ اکاؤنٹ کے بغیر بھی تمام بنیادی خصوصیات آف لائن کام کرتی ہیں۔',
        },
        {
          icon: KeyRound,
          title: '2. گوگل اور ای میل تصدیق (اختیاری)',
          body: 'اگر آپ کلاؤڈ بیک اپ فعال کرنا چاہیں تو Firebase Authentication کے ذریعے گوگل اکاؤنٹ سے سائن ان کر سکتے ہیں۔ گوگل سائن ان کے بعد آپ اختیاری طور پر اسی ای میل کے ساتھ ایپ پاسورڈ منسلک کر سکتے ہیں تاکہ ای میل اور پاسورڈ سے بھی سائن ان ممکن ہو۔ ہم آپ کے اکاؤنٹ کی شناخت کے لیے صرف Firebase UID، نام، ای میل اور پروفائل تصویر (اگر گوگل فراہم کرے) استعمال کرتے ہیں۔',
        },
        {
          icon: Cloud,
          title: '3. کلاؤڈ بیک اپ اور سنک (Firebase Cloud Firestore)',
          body: 'جب آپ کا اکاؤنٹ منسلک ہو اور کلاؤڈ سنک کی اجازت ہو، تو آپ کی دکان کی پروفائل، گاہکوں کے ریکارڈز اور پیمائش کی تاریخ خودکار طریقے سے پسِ منظر میں آپ کے نجی Firebase Cloud Firestore اکاؤنٹ میں سنک ہوتی ہے۔ ہر ریکارڈ صرف آپ کی تصدیق شدہ Firebase UID کے تحت محفوظ ہوتا ہے۔',
        },
        {
          icon: WifiOff,
          title: '4. صرف مقامی رہنے والا ڈیٹا',
          body: 'تیار کردہ پی ڈی ایف فائلیں، آپ کی ڈیوائس پر تھیم (سسٹم/لائٹ/ڈارک) اور کم اینیمیشن کی ترجیحات، اور شیڈول/بھیجے گئے سم SMS کا مقامی ریکارڈ آپ کے فون تک محدود رہتا ہے۔',
        },
        {
          icon: LogOut,
          title: '5. سائن آؤٹ کرنے پر کیا ہوتا ہے؟',
          body: 'سائن آؤٹ کرنے سے صرف کلاؤڈ سنک رکتا ہے۔ آپ کے فون پر موجود مقامی گاہک، پیمائشیں، پی ڈی ایف اور دکان کا ڈیٹا حذف نہیں ہوتا۔',
        },
        {
          icon: ShieldCheck,
          title: '6. ڈیٹا شیئرنگ اور فروخت',
          body: 'TailorMate آپ کے گاہکوں یا پیمائشوں کا ڈیٹا تیسرے فریق کو فروخت یا اشتہارات کے لیے شیئر نہیں کرتا۔',
        },
      ]
    : [
        {
          icon: Database,
          title: '1. Local Customer & Measurement Storage',
          body: 'Your shop profile, customer contacts, notes, custom garment templates, and versioned measurement records are stored directly on your device in an offline SQLite (sql.js) database persisted through IndexedDB. Core studio features work without an internet connection or an account.',
        },
        {
          icon: KeyRound,
          title: '2. Optional Google & Email Authentication',
          body: 'If you choose to enable cloud backup, TailorMate uses Firebase Authentication with Google Sign-In. After connecting Google, you may optionally link an app password to sign in with that same email address and reset it via email. Only your Firebase UID, display name, email address, and Google profile photo URL are read to identify your account.',
        },
        {
          icon: Cloud,
          title: '3. Automatic Cloud Synchronization',
          body: 'When you sign in and cloud sync is active, changes to your shop details, customers, garment templates, and measurements are automatically queued locally and synced in the background to Firebase Cloud Firestore whenever internet is available. Records are scoped strictly to your verified Firebase UID under Firestore security rules.',
        },
        {
          icon: WifiOff,
          title: '4. Local-Only Data & Offline Mode',
          body: 'Generated PDF documents cached on the device, SIM SMS dispatch logs/schedules, app appearance preference (System Default), and Reduced Motion preference remain local to your device. When offline, TailorMate continues saving all changes locally and syncs pending updates automatically once connectivity returns.',
        },
        {
          icon: LogOut,
          title: '5. Signing Out & Backups',
          body: 'Signing out only pauses cloud synchronization on this device. Your local customers, measurements, shop information, and PDFs remain safely stored on your phone. Uninstalling the app or clearing browser/app storage removes local-only data unless backed up to your connected cloud account or exported.',
        },
        {
          icon: ShieldCheck,
          title: '6. No Data Selling or Advertising',
          body: 'TailorMate does not sell, rent, or share your customer records or measurements with advertisers or data brokers.',
        },
      ];

  const permissions = [
    {
      name: 'INTERNET',
      label: ur ? 'انٹرنیٹ رسائی' : 'Internet Access',
      required: ur ? 'صرف کلاؤڈ سنک کے لیے' : 'Optional · Cloud Sync',
      desc: ur
        ? 'گوگل/ای میل سائن ان، پاسورڈ ری سیٹ اور Firebase Cloud Firestore بیک اپ کے لیے۔ آف لائن موڈ کے لیے ضروری نہیں۔'
        : 'Used only for optional Google/Email sign-in, password reset emails, and Firebase Cloud Firestore sync. Not required for offline studio mode.',
      icon: Globe,
    },
    {
      name: 'SEND_SMS',
      label: ur ? 'براہِ راست سم SMS بھیجنا' : 'Send Direct SIM SMS',
      required: ur ? 'اختیاری · SMS سینٹر' : 'Optional · SMS Center',
      desc: ur
        ? 'جب آپ SMS سینٹر سے گاہک کو آرڈر یا پیمائش کا پیغام بھیجتے ہیں تو آپ کے فون کی سم استعمال کرتا ہے۔'
        : 'Used only when you explicitly send a customer message from the SMS Center using your Android device SIM card.',
      icon: MessageSquare,
    },
    {
      name: 'READ_PHONE_STATE',
      label: ur ? 'فون / سم کی حالت' : 'SIM & Phone State',
      required: ur ? 'اختیاری · ڈوئل سم سپورٹ' : 'Optional · Dual-SIM',
      desc: ur
        ? 'ڈوئل سم اینڈرائیڈ فونز پر درست سم منتخب کرنے اور پیغام بھیجنے کی حیثیت چیک کرنے کے لیے۔'
        : 'Allows Android dual-SIM selection and SMS delivery status checks inside the SMS Center.',
      icon: Smartphone,
    },
    {
      name: 'SCHEDULE_EXACT_ALARM / RECEIVE_BOOT_COMPLETED / WAKE_LOCK',
      label: ur ? 'شیڈول شدہ SMS الارم' : 'Scheduled SMS Alarms',
      required: ur ? 'اختیاری · شیڈول SMS' : 'Optional · Scheduled SMS',
      desc: ur
        ? 'اگر آپ مستقبل کے وقت کے لیے SMS شیڈول کریں، تو مقررہ وقت پر یا فون ری اسٹارٹ ہونے کے بعد شیڈول برقرار رکھنے کے لیے۔'
        : 'Keeps user-scheduled SMS reminders aligned on time and restores pending schedules after a device restart.',
      icon: Lock,
    },
  ];

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="max-w-2xl mx-auto space-y-5">
      {/* Segmented Section Switcher */}
      <div
        role="tablist"
        aria-label={ur ? 'رازداری اور سیکیورٹی' : 'Privacy and security sections'}
        className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#0B1424]/[0.06] dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/10"
      >
        {(
          [
            { id: 'policy', label: ur ? 'پرائیویسی پالیسی' : 'Privacy Policy' },
            { id: 'data', label: ur ? 'ڈیٹا کی رازداری' : 'Data Privacy' },
            { id: 'permissions', label: ur ? 'اجازتیں' : 'Permissions' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[38px] px-2 rounded-lg text-xs font-medium transition-colors truncate ${
              activeTab === tab.id
                ? 'bg-[#0B1424] text-[#F8F7F3] dark:bg-[#17263B] dark:text-[#E0B55E] border border-transparent dark:border-[#D6A64B]/35'
                : 'text-[#515C6E] dark:text-[#9BA8BA] hover:text-[#0B1424] dark:hover:text-[#F8F7F3] border border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Header Banner */}
      <section className="rounded-2xl bg-[#0B1424] border border-white/12 p-5 text-[#F8F7F3] space-y-2">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-xl bg-[#17263B] border border-[#D6A64B]/30 flex items-center justify-center text-[#E0B55E] shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold leading-tight">
              {activeTab === 'policy'
                ? ur
                  ? 'TailorMate پرائیویسی پالیسی'
                  : 'TailorMate Privacy Policy'
                : activeTab === 'data'
                  ? ur
                    ? 'آپ کا ڈیٹا اور حقوق'
                    : 'Your Data & Privacy Controls'
                  : ur
                    ? 'اینڈرائیڈ ایپ اجازتیں'
                    : 'Android App Permissions'}
            </h2>
            <p className="text-[11px] text-[#9BA8BA]">
              {ur ? 'آخری اپ ڈیٹ: دسمبر 2026' : 'Last updated: December 2026'}
            </p>
          </div>
        </div>
      </section>

      {activeTab === 'policy' && (
        <div className="space-y-3">
          {policySections.map(({ icon: Icon, title, body }) => (
            <section key={title} className="tm-card p-4 sm:p-5 space-y-2">
              <div className="flex items-center gap-2.5">
                <Icon className="h-4.5 w-4.5 text-[#D6A64B] shrink-0" />
                <h3 className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
                  {title}
                </h3>
              </div>
              <p className="text-xs sm:text-[13px] leading-relaxed text-[#4B5565] dark:text-[#9BA8BA]">
                {body}
              </p>
            </section>
          ))}

          <div className="rounded-xl bg-[#0B1424]/[0.04] dark:bg-[#101C30] border border-[#D6A64B]/25 p-4 flex items-start gap-2.5 text-xs text-[#515C6E] dark:text-[#9BA8BA]">
            <Info className="h-4 w-4 text-[#D6A64B] shrink-0 mt-0.5" />
            <span className="leading-relaxed">
              {ur
                ? 'نوٹ: یہ ایپ کے اندر موجود پرائیویسی پالیسی ہے۔ گوگل پلے اسٹور یا عوامی اشاعت کے لیے ایک عوامی ویب لنک (URL) ترتیب دینا ہوگا۔'
                : 'Note: This is an in-app privacy policy reflecting actual TailorMate behavior. Before public app store distribution, host this policy at a public HTTPS URL.'}
            </span>
          </div>
        </div>
      )}

      {activeTab === 'data' && (
        <div className="space-y-3">
          <section className="tm-card p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
              {ur ? 'ڈیٹا کہاں محفوظ ہوتا ہے؟' : 'Where Your Data Lives'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="tm-card-subtle p-3.5 space-y-1.5">
                <div className="font-semibold text-[#0B1424] dark:text-[#F8F7F3] flex items-center gap-1.5">
                  <Database className="h-3.5 w-3.5 text-[#D6A64B]" />
                  <span>{ur ? 'اس ڈیوائس پر (ہمیشہ)' : 'On This Device (Always)'}</span>
                </div>
                <ul className="space-y-1 text-[#515C6E] dark:text-[#9BA8BA] list-disc list-inside">
                  <li>{ur ? 'دکان کی تفصیلات اور لوگو' : 'Shop profile, logo & signature'}</li>
                  <li>{ur ? 'گاہکوں کا ریکارڈ اور نوٹس' : 'Customer directory & notes'}</li>
                  <li>{ur ? 'پیمائش کے تمام ورژنز' : 'Measurement records & history'}</li>
                  <li>{ur ? 'پی ڈی ایف رپورٹس اور SMS لاگ' : 'Saved PDFs & SMS logs'}</li>
                </ul>
              </div>
              <div className="tm-card-subtle p-3.5 space-y-1.5">
                <div className="font-semibold text-[#0B1424] dark:text-[#F8F7F3] flex items-center gap-1.5">
                  <Cloud className="h-3.5 w-3.5 text-[#D6A64B]" />
                  <span>{ur ? 'کلاؤڈ بیک اپ (سائن ان پر)' : 'Cloud Backup (When Signed In)'}</span>
                </div>
                <ul className="space-y-1 text-[#515C6E] dark:text-[#9BA8BA] list-disc list-inside">
                  <li>{ur ? 'دکان کی پروفائل' : 'Shop profile details'}</li>
                  <li>{ur ? 'گاہکوں کی فہرست' : 'Customer profiles'}</li>
                  <li>{ur ? 'پیمائش کے ریکارڈز' : 'Versioned measurements'}</li>
                  <li>{ur ? 'صرف آپ کی Firebase UID تک محدود' : 'Isolated to your Firebase UID'}</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="tm-card p-5 space-y-2">
            <h3 className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
              {ur ? 'خودکار محفوظ کاری اور آپ کا اختیار' : 'Automatic Saving & User Control'}
            </h3>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#4B5565] dark:text-[#9BA8BA]">
              {ur
                ? 'ہر تبدیلی فوری طور پر آپ کے فون میں محفوظ ہوتی ہے۔ اگر آپ نے گوگل اکاؤنٹ منسلک کیا ہے تو انٹرنیٹ دستیاب ہونے پر تبدیلیاں خودکار طور پر سنک ہو جاتی ہیں۔ آپ کسی بھی وقت اکاؤنٹ کے بغیر آف لائن استعمال کر سکتے ہیں یا ترتیبات سے سائن آؤٹ کر سکتے ہیں۔'
                : 'Every save writes immediately to your local SQLite database. If you have connected a Google account with cloud sync enabled, updates sync automatically in the background whenever internet is available. You can sign out anytime without losing local records, and you can continue using TailorMate offline without an account.'}
            </p>
          </section>
        </div>
      )}

      {activeTab === 'permissions' && (
        <div className="space-y-3">
          {permissions.map(({ name, label, required, desc, icon: Icon }) => (
            <section key={name} className="tm-card p-4 sm:p-5 space-y-1.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4.5 w-4.5 text-[#D6A64B] shrink-0" />
                  <h3 className="text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
                    {label}
                  </h3>
                </div>
                <span className="text-[11px] font-medium text-[#9F7422] dark:text-[#E0B55E] shrink-0">
                  {required}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#4B5565] dark:text-[#9BA8BA]">{desc}</p>
              <p className="font-mono text-[10.5px] text-[#7A8699] dark:text-[#9BA8BA]/75 pt-0.5">
                {name}
              </p>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
