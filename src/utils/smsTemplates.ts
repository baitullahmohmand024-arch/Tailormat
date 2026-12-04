import { BilingualSmsTemplate, Language } from '../types/models';

export const SMS_VARIABLES = [
  { token: '[Customer Name]', labelEn: 'Customer Name', labelUr: 'گاہک کا نام' },
  { token: '[Shop Name]', labelEn: 'Shop Name', labelUr: 'دکان کا نام' },
  { token: '[Owner Name]', labelEn: 'Owner Name', labelUr: 'مالک کا نام' },
  { token: '[Shop Phone]', labelEn: 'Shop Phone', labelUr: 'دکان کا فون' },
] as const;

export const DEFAULT_WELCOME_TEMPLATE_EN = `Dear [Customer Name],

Thank you for choosing [Shop Name].

We truly appreciate your trust and look forward to serving you with quality, precision and care.

Best regards,
[Shop Name]
[Shop Phone]`;

export const DEFAULT_WELCOME_TEMPLATE_UR = `محترم [Customer Name]،

[Shop Name] پر اعتماد کرنے اور ہمیں منتخب کرنے کا تہہ دل سے شکریہ۔

ہم آپ کی قدر کرتے ہیں اور معیاری سلائی، نفاست اور بہترین خدمت کے ساتھ آپ کی توقعات پر پورا اترنے کے لیے پُرعزم ہیں۔

والسلام،
[Shop Name]
رابطہ: [Shop Phone]`;

export const BUILT_IN_BILINGUAL_TEMPLATES: BilingualSmsTemplate[] = [
  {
    key: 'customer_welcome',
    icon: 'handshake',
    isNew: true,
    isEditable: true,
    titleEn: 'Customer Welcome',
    titleUr: 'خوش آمدید پیغام',
    subtitleEn: 'Welcome new customers',
    subtitleUr: 'نئے گاہکوں کو خوش آمدید کہیں',
    bodyEn: DEFAULT_WELCOME_TEMPLATE_EN,
    bodyUr: DEFAULT_WELCOME_TEMPLATE_UR,
  },
  {
    key: 'thank_you',
    icon: 'gift',
    isEditable: true,
    titleEn: 'Thank You for Choosing Us',
    titleUr: 'انتخاب کا شکریہ',
    subtitleEn: 'Express your gratitude',
    subtitleUr: 'اعتماد اور تشریف آوری کا شکریہ',
    bodyEn: `Dear [Customer Name],

Thank you for visiting [Shop Name]. It was a pleasure serving you.

If you need any adjustments or future tailoring, please feel free to reach out anytime.

Warm regards,
[Owner Name]
[Shop Name]
Phone: [Shop Phone]`,
    bodyUr: `محترم [Customer Name]،

[Shop Name] تشریف لانے اور ہماری خدمات حاصل کرنے کا بہت شکریہ۔ آپ کی خدمت کر کے ہمیں دلی خوشی ہوئی۔

آئندہ کسی بھی سلائی یا تبدیلی کے لیے بلا جھجک ہم سے رابطہ فرمائیں۔

نیک تمناؤں کے ساتھ،
[Owner Name]
[Shop Name]
رابطہ: [Shop Phone]`,
  },
  {
    key: 'measurement_confirmation',
    icon: 'ruler',
    isEditable: true,
    titleEn: 'Measurement Confirmation',
    titleUr: 'پیمائش کی تصدیق',
    subtitleEn: 'Confirm measurements',
    subtitleUr: 'ریکارڈ شدہ پیمائش کی تصدیق کریں',
    bodyEn: `Dear [Customer Name],

This is a quick confirmation that your tailoring measurements have been recorded at [Shop Name].

Our team will craft your outfit with care and accuracy. Contact us if you would like any style updates before stitching begins.

Regards,
[Shop Name]
Phone: [Shop Phone]`,
    bodyUr: `محترم [Customer Name]،

آپ کو اطلاع دی جاتی ہے کہ آپ کی پیمائش [Shop Name] میں بحفاظت درج کر لی گئی ہے۔

ہمارا عملہ آپ کا لباس نہایت توجہ اور نفاست سے تیار کرے گا۔ اگر سلائی شروع ہونے سے پہلے کوئی تبدیلی کروانا چاہیں تو براہِ کرم رابطہ کریں۔

شکریہ،
[Shop Name]
رابطہ: [Shop Phone]`,
  },
  {
    key: 'customer_appreciation',
    icon: 'star',
    isEditable: true,
    titleEn: 'Customer Appreciation',
    titleUr: 'گاہک کی قدر دانی',
    subtitleEn: 'Value your customers',
    subtitleUr: 'معزز گاہکوں کے اعتماد کو سراہیں',
    bodyEn: `Dear [Customer Name],

Thank you for being a valued customer of [Shop Name]. Your continued trust means a great deal to us.

We remain committed to offering you refined craftsmanship and personal attention every time you visit.

With appreciation,
[Owner Name]
[Shop Name]
[Shop Phone]`,
    bodyUr: `محترم [Customer Name]،

[Shop Name] کے ساتھ آپ کا مسلسل اعتماد ہمارے لیے باعثِ فخر ہے۔ ہم آپ جیسے معزز گاہک کی دل سے قدر کرتے ہیں۔

ہم آئندہ بھی آپ کو بہترین معیار، عمدہ فٹنگ اور خاص توجہ فراہم کرتے رہیں گے۔

مخلص،
[Owner Name]
[Shop Name]
رابطہ: [Shop Phone]`,
  },
  {
    key: 'new_measurement_saved',
    icon: 'check',
    isEditable: true,
    titleEn: 'New Measurement Saved',
    titleUr: 'نئی پیمائش محفوظ',
    subtitleEn: 'Updated sizing saved',
    subtitleUr: 'تازہ ترین ناپ محفوظ ہونے کی اطلاع',
    bodyEn: `Dear [Customer Name],

Your updated measurement profile has been safely saved at [Shop Name] for faster future orders and consistent fit.

Thank you for trusting us with your wardrobe.

Best regards,
[Shop Name]
Phone: [Shop Phone]`,
    bodyUr: `محترم [Customer Name]،

آپ کی نئی پیمائش [Shop Name] میں محفوظ کر لی گئی ہے تاکہ آئندہ آرڈرز زیادہ سہولت اور درست فٹنگ کے ساتھ تیار کیے جا سکیں۔

آپ کے اعتماد کا بہت شکریہ۔

والسلام،
[Shop Name]
رابطہ: [Shop Phone]`,
  },
  {
    key: 'shop_introduction',
    icon: 'shirt',
    isEditable: true,
    titleEn: 'Shop Introduction',
    titleUr: 'دکان کا تعارف',
    subtitleEn: 'Introduce your shop',
    subtitleUr: 'اپنے اسٹوڈیو کی خدمات متعارف کروائیں',
    bodyEn: `Assalam-o-Alaikum [Customer Name],

Welcome to [Shop Name]. We specialize in bespoke tailoring, accurate digital measurement records, and timely delivery.

Led by [Owner Name], we are always happy to assist with your formal and everyday stitching needs.

Call us: [Shop Phone]`,
    bodyUr: `السلام علیکم [Customer Name]،

[Shop Name] میں خوش آمدید۔ ہم معیاری سلائی، درست ڈیجیٹل پیمائش کے ریکارڈ اور بروقت تیاری کی سہولت فراہم کرتے ہیں۔

[Owner Name] کی نگرانی میں ہم آپ کے روزمرہ اور خاص تقریبات کے ملبوسات کی تیاری کے لیے ہر وقت حاضر ہیں۔

رابطہ: [Shop Phone]`,
  },
  {
    key: 'custom_message',
    icon: 'message',
    isEditable: true,
    titleEn: 'Custom Message',
    titleUr: 'حسبِ منشاء پیغام',
    subtitleEn: 'Write your own message',
    subtitleUr: 'اپنا ذاتی پیغام تحریر کریں',
    bodyEn: `Dear [Customer Name],

`,
    bodyUr: `محترم [Customer Name]،

`,
  },
];

export interface SmsPersonalizationVars {
  customerName?: string | null;
  shopName?: string | null;
  ownerName?: string | null;
  shopPhone?: string | null;
  languageHint?: Language;
}

/**
 * Replaces supported personalization variables using ONLY values that actually exist.
 * Removes orphan label lines (e.g. "Phone: [Shop Phone]") when a value is missing,
 * and guarantees ZERO unresolved placeholders remain in the returned message.
 */
export function renderPersonalizedSms(
  template: string,
  vars: SmsPersonalizationVars
): string {
  if (!template) return '';

  const customerName = (vars.customerName || '').trim();
  const shopName = (vars.shopName || '').trim();
  const ownerName = (vars.ownerName || '').trim();
  const shopPhone = (vars.shopPhone || '').trim();
  const looksUrdu =
    vars.languageHint === 'ur' || /[\u0600-\u06FF]/.test(template);

  const lines = template.replace(/\r\n/g, '\n').split('\n');
  const processedLines: string[] = [];

  for (let rawLine of lines) {
    const hadShopPhone = /\[Shop Phone\]/i.test(rawLine);
    const hadOwnerName = /\[Owner Name\]/i.test(rawLine);
    const hadShopName = /\[Shop Name\]/i.test(rawLine);

    // Handle [Customer Name]
    if (/\[Customer Name\]/i.test(rawLine)) {
      if (customerName) {
        rawLine = rawLine.replace(/\[Customer Name\]/gi, customerName);
      } else {
        rawLine = rawLine.replace(
          /\bDear\s+\[Customer Name\]/gi,
          'Dear Valued Customer'
        );
        rawLine = rawLine.replace(
          /Assalam-o-Alaikum\s+\[Customer Name\]/gi,
          'Assalam-o-Alaikum'
        );
        rawLine = rawLine.replace(
          /محترم\s+\[Customer Name\]/g,
          'محترم کسٹمر'
        );
        rawLine = rawLine.replace(
          /السلام علیکم\s+\[Customer Name\]/g,
          'السلام علیکم'
        );
        rawLine = rawLine.replace(/\[Customer Name\]/gi, '');
      }
    }

    // Handle [Shop Phone] — drop line if it only labels/displays missing phone
    if (hadShopPhone) {
      if (shopPhone) {
        rawLine = rawLine.replace(/\[Shop Phone\]/gi, shopPhone);
      } else {
        const stripped = rawLine
          .replace(
            /^(phone|tel|call us|contact|mobile|فون|رابطہ|موبائل)\s*[:：-]?\s*\[Shop Phone\]\s*[.۔!]*$/i,
            ''
          )
          .replace(/\[Shop Phone\]/gi, '')
          .trim();
        if (!stripped) {
          continue;
        }
        rawLine = stripped;
      }
    }

    // Handle [Owner Name] — drop standalone/signature owner line if missing
    if (hadOwnerName) {
      if (ownerName) {
        rawLine = rawLine.replace(/\[Owner Name\]/gi, ownerName);
      } else {
        const onlyToken = rawLine
          .replace(/^(owner|by|مالک)\s*[:：-]?\s*/i, '')
          .replace(/\[Owner Name\]/gi, '')
          .trim();
        if (!onlyToken) {
          continue;
        }
        rawLine = rawLine
          .replace(/Led by\s+\[Owner Name\],?\s*/gi, '')
          .replace(/\[Owner Name\]\s*کی نگرانی میں\s*/g, '')
          .replace(/\[Owner Name\]/gi, '');
      }
    }

    // Handle [Shop Name] — drop standalone line or use natural phrase when missing
    if (hadShopName) {
      if (shopName) {
        rawLine = rawLine.replace(/\[Shop Name\]/gi, shopName);
      } else {
        const onlyToken = rawLine.replace(/\[Shop Name\]/gi, '').trim();
        if (!onlyToken) {
          continue;
        }
        rawLine = rawLine.replace(
          /\[Shop Name\]/gi,
          looksUrdu ? 'ہمارے اسٹوڈیو' : 'our tailoring studio'
        );
      }
    }

    // Final safety cleanup: remove double spaces and stray space before punctuation
    const cleaned = rawLine
      .replace(/ {2,}/g, ' ')
      .replace(/ +([,.;:!?،۔])/g, '$1')
      .trimEnd();

    processedLines.push(cleaned);
  }

  return processedLines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function hasPersonalizationVariables(text: string): boolean {
  return /\[(Customer Name|Shop Name|Owner Name|Shop Phone)\]/i.test(text);
}

export function formatFriendlySmsTimestamp(iso: string | null, lang: Language): string {
  if (!iso) {
    return lang === 'ur' ? 'ابھی نہیں بھیجا گیا' : 'Not sent yet';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return lang === 'ur' ? 'ابھی نہیں بھیجا گیا' : 'Not sent yet';
  }
  const now = new Date();
  const sameDay =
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

  if (sameDay) return lang === 'ur' ? `آج، ${timeStr}` : `Today, ${timeStr}`;
  if (isYesterday) return lang === 'ur' ? `کل، ${timeStr}` : `Yesterday, ${timeStr}`;
  const dateStr = date.toLocaleDateString(lang === 'ur' ? 'ur-PK' : undefined, {
    month: 'short',
    day: 'numeric',
  });
  return `${dateStr}, ${timeStr}`;
}
