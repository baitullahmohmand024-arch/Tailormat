import { SmsMetrics } from '../types/models';

// Standard GSM 7-bit basic character set + extension chars (counted as 2 septets)
const GSM7_BASIC =
  '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞ\x1BÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà';
const GSM7_EXTENDED = '^{}\\[~]|€';

export function analyzeSmsMessage(text: string): SmsMetrics {
  if (!text) {
    return {
      charCount: 0,
      encoding: 'gsm7',
      segments: 0,
      perSegmentLimit: 160,
      remainingInSegment: 160,
      currentSegmentMax: 160,
    };
  }

  let isUnicode = false;
  let gsmSeptets = 0;

  for (const ch of text) {
    if (GSM7_BASIC.includes(ch)) {
      gsmSeptets += 1;
    } else if (GSM7_EXTENDED.includes(ch)) {
      gsmSeptets += 2;
    } else {
      isUnicode = true;
      break;
    }
  }

  if (isUnicode) {
    const len = text.length;
    if (len <= 70) {
      return {
        charCount: len,
        encoding: 'unicode',
        segments: 1,
        perSegmentLimit: 70,
        remainingInSegment: 70 - len,
        currentSegmentMax: 70,
      };
    }
    const segments = Math.ceil(len / 67);
    const currentSegmentMax = segments * 67;
    return {
      charCount: len,
      encoding: 'unicode',
      segments,
      perSegmentLimit: 67,
      remainingInSegment: currentSegmentMax - len,
      currentSegmentMax,
    };
  }

  if (gsmSeptets <= 160) {
    return {
      charCount: gsmSeptets,
      encoding: 'gsm7',
      segments: 1,
      perSegmentLimit: 160,
      remainingInSegment: 160 - gsmSeptets,
      currentSegmentMax: 160,
    };
  }

  const segments = Math.ceil(gsmSeptets / 153);
  const currentSegmentMax = segments * 153;
  return {
    charCount: gsmSeptets,
    encoding: 'gsm7',
    segments,
    perSegmentLimit: 153,
    remainingInSegment: currentSegmentMax - gsmSeptets,
    currentSegmentMax,
  };
}

export function sanitizePhoneForSms(raw: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  let out = '';
  for (const ch of trimmed) {
    if (ch >= '0' && ch <= '9') {
      out += ch;
    } else if (ch === '+' && out.length === 0) {
      out += ch;
    }
  }
  return out;
}

export function validateCustomerPhone(raw: string): {
  valid: boolean;
  sanitized: string;
  reason: 'missing' | 'invalid' | 'ok';
} {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return { valid: false, sanitized: '', reason: 'missing' };
  }
  const sanitized = sanitizePhoneForSms(trimmed);
  const digits = sanitized.startsWith('+') ? sanitized.slice(1) : sanitized;
  if (digits.length < 7 || digits.length > 15) {
    return { valid: false, sanitized, reason: 'invalid' };
  }
  return { valid: true, sanitized, reason: 'ok' };
}
