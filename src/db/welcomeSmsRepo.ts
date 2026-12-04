import type { Database } from 'sql.js';
import {
  BilingualSmsTemplate,
  Language,
  WelcomeSmsLogRecord,
  WelcomeSmsLogStatus,
  WelcomeSmsSettings,
} from '../types/models';
import {
  BUILT_IN_BILINGUAL_TEMPLATES,
  DEFAULT_WELCOME_TEMPLATE_EN,
  DEFAULT_WELCOME_TEMPLATE_UR,
} from '../utils/smsTemplates';
import { getDatabase, persistDatabase } from './sqliteEngine';

const inFlightCustomerIds = new Set<string>();

function queryRows<T extends Record<string, unknown>>(
  db: Database,
  sql: string,
  params: Array<string | number | null> = []
): T[] {
  const stmt = db.prepare(sql);
  try {
    if (params.length > 0) {
      stmt.bind(params);
    }
    const rows: T[] = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject() as T);
    }
    return rows;
  } finally {
    stmt.free();
  }
}

function defaultWelcomeSettings(): WelcomeSmsSettings {
  return {
    enabled: false, // STRICTLY OFF by default
    defaultLanguage: 'en',
    templateEn: DEFAULT_WELCOME_TEMPLATE_EN,
    templateUr: DEFAULT_WELCOME_TEMPLATE_UR,
    lastSentAt: null,
    updatedAt: new Date().toISOString(),
  };
}

function mapLogRow(row: Record<string, unknown>): WelcomeSmsLogRecord {
  return {
    customerId: String(row.customer_id ?? ''),
    phoneNumber: String(row.phone_number ?? ''),
    language: row.language === 'ur' ? 'ur' : 'en',
    status: (String(row.status ?? 'failed') as WelcomeSmsLogStatus),
    batchId: row.batch_id ? String(row.batch_id) : null,
    recipientId: row.recipient_id ? String(row.recipient_id) : null,
    errorCode: String(row.error_code ?? ''),
    errorMessage: String(row.error_message ?? ''),
    consentGiven: Number(row.consent_given ?? 0) === 1,
    createdAt: String(row.created_at ?? ''),
    updatedAt: String(row.updated_at ?? ''),
  };
}

export async function getWelcomeSmsSettings(): Promise<WelcomeSmsSettings> {
  const db = await getDatabase();
  const rows = queryRows<Record<string, unknown>>(
    db,
    'SELECT * FROM welcome_sms_settings WHERE id = 1 LIMIT 1'
  );
  if (rows.length === 0) {
    const defaults = defaultWelcomeSettings();
    db.run(
      `INSERT OR IGNORE INTO welcome_sms_settings
       (id, enabled, default_language, template_en, template_ur, last_sent_at, updated_at)
       VALUES (1, 0, ?, ?, ?, NULL, ?)`,
      [defaults.defaultLanguage, defaults.templateEn, defaults.templateUr, defaults.updatedAt]
    );
    await persistDatabase();
    return defaults;
  }
  const r = rows[0];
  return {
    enabled: Number(r.enabled ?? 0) === 1,
    defaultLanguage: r.default_language === 'ur' ? 'ur' : 'en',
    templateEn: String(r.template_en || DEFAULT_WELCOME_TEMPLATE_EN),
    templateUr: String(r.template_ur || DEFAULT_WELCOME_TEMPLATE_UR),
    lastSentAt: r.last_sent_at ? String(r.last_sent_at) : null,
    updatedAt: String(r.updated_at || new Date().toISOString()),
  };
}

export async function saveWelcomeSmsSettings(
  updates: Partial<Omit<WelcomeSmsSettings, 'updatedAt'>>
): Promise<WelcomeSmsSettings> {
  const current = await getWelcomeSmsSettings();
  const next: WelcomeSmsSettings = {
    enabled: updates.enabled !== undefined ? Boolean(updates.enabled) : current.enabled,
    defaultLanguage:
      updates.defaultLanguage === 'ur' || updates.defaultLanguage === 'en'
        ? updates.defaultLanguage
        : current.defaultLanguage,
    templateEn:
      updates.templateEn !== undefined ? updates.templateEn : current.templateEn,
    templateUr:
      updates.templateUr !== undefined ? updates.templateUr : current.templateUr,
    lastSentAt:
      updates.lastSentAt !== undefined ? updates.lastSentAt : current.lastSentAt,
    updatedAt: new Date().toISOString(),
  };

  const db = await getDatabase();
  db.run(
    `INSERT INTO welcome_sms_settings
     (id, enabled, default_language, template_en, template_ur, last_sent_at, updated_at)
     VALUES (1, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       enabled = excluded.enabled,
       default_language = excluded.default_language,
       template_en = excluded.template_en,
       template_ur = excluded.template_ur,
       last_sent_at = excluded.last_sent_at,
       updated_at = excluded.updated_at`,
    [
      next.enabled ? 1 : 0,
      next.defaultLanguage,
      next.templateEn,
      next.templateUr,
      next.lastSentAt,
      next.updatedAt,
    ]
  );
  await persistDatabase();
  return next;
}

/**
 * Atomic idempotency claim for automatic welcome SMS.
 * Guarantees that duplicate save events, DB retries, edits, or restores
 * NEVER trigger duplicate automatic welcome messages for the same customer.
 */
export async function claimWelcomeSmsDispatch(input: {
  customerId: string;
  phoneNumber: string;
  language: Language;
  consentGiven: boolean;
}): Promise<{ claimed: boolean; existing: WelcomeSmsLogRecord | null }> {
  if (!input.customerId) {
    return { claimed: false, existing: null };
  }
  if (inFlightCustomerIds.has(input.customerId)) {
    return { claimed: false, existing: null };
  }
  inFlightCustomerIds.add(input.customerId);

  try {
    const db = await getDatabase();
    const existingRows = queryRows<Record<string, unknown>>(
      db,
      'SELECT * FROM welcome_sms_log WHERE customer_id = ? LIMIT 1',
      [input.customerId]
    );
    if (existingRows.length > 0) {
      return { claimed: false, existing: mapLogRow(existingRows[0]) };
    }

    const now = new Date().toISOString();
    db.run(
      `INSERT OR IGNORE INTO welcome_sms_log
       (customer_id, phone_number, language, status, batch_id, recipient_id, error_code, error_message, consent_given, created_at, updated_at)
       VALUES (?, ?, ?, 'sending', NULL, NULL, '', '', ?, ?, ?)`,
      [
        input.customerId,
        input.phoneNumber,
        input.language,
        input.consentGiven ? 1 : 0,
        now,
        now,
      ]
    );
    const inserted = db.getRowsModified() === 1;
    if (!inserted) {
      const retryRows = queryRows<Record<string, unknown>>(
        db,
        'SELECT * FROM welcome_sms_log WHERE customer_id = ? LIMIT 1',
        [input.customerId]
      );
      return {
        claimed: false,
        existing: retryRows[0] ? mapLogRow(retryRows[0]) : null,
      };
    }

    await persistDatabase();
    return { claimed: true, existing: null };
  } finally {
    inFlightCustomerIds.delete(input.customerId);
  }
}

export async function updateWelcomeSmsLogStatus(input: {
  customerId: string;
  status: WelcomeSmsLogStatus;
  batchId?: string | null;
  recipientId?: string | null;
  errorCode?: string;
  errorMessage?: string;
}): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  db.run(
    `UPDATE welcome_sms_log
     SET status = ?,
         batch_id = COALESCE(?, batch_id),
         recipient_id = COALESCE(?, recipient_id),
         error_code = ?,
         error_message = ?,
         updated_at = ?
     WHERE customer_id = ?`,
    [
      input.status,
      input.batchId ?? null,
      input.recipientId ?? null,
      input.errorCode ?? '',
      input.errorMessage ?? '',
      now,
      input.customerId,
    ]
  );

  // Only record last_sent_at when carrier actually accepted or delivered the SMS
  if (input.status === 'sent_to_carrier' || input.status === 'delivered') {
    db.run(
      `UPDATE welcome_sms_settings SET last_sent_at = ?, updated_at = ? WHERE id = 1`,
      [now, now]
    );
  }

  await persistDatabase();
}

export async function syncWelcomeSmsStatusByRecipientId(
  recipientId: string,
  status: WelcomeSmsLogStatus,
  errorCode = '',
  errorMessage = ''
): Promise<boolean> {
  if (!recipientId) return false;
  const db = await getDatabase();
  const rows = queryRows<Record<string, unknown>>(
    db,
    'SELECT customer_id FROM welcome_sms_log WHERE recipient_id = ? LIMIT 1',
    [recipientId]
  );
  if (rows.length === 0) return false;
  const customerId = String(rows[0].customer_id);
  await updateWelcomeSmsLogStatus({
    customerId,
    status,
    errorCode,
    errorMessage,
  });
  return true;
}

export async function getWelcomeSmsLogForCustomer(
  customerId: string
): Promise<WelcomeSmsLogRecord | null> {
  const db = await getDatabase();
  const rows = queryRows<Record<string, unknown>>(
    db,
    'SELECT * FROM welcome_sms_log WHERE customer_id = ? LIMIT 1',
    [customerId]
  );
  return rows[0] ? mapLogRow(rows[0]) : null;
}

export async function listBilingualSmsTemplates(): Promise<BilingualSmsTemplate[]> {
  const db = await getDatabase();
  const rows = queryRows<Record<string, unknown>>(
    db,
    'SELECT template_key, body_en, body_ur FROM bilingual_template_overrides'
  );
  const overrideMap = new Map<string, { bodyEn: string; bodyUr: string }>();
  for (const r of rows) {
    overrideMap.set(String(r.template_key), {
      bodyEn: String(r.body_en ?? ''),
      bodyUr: String(r.body_ur ?? ''),
    });
  }

  return BUILT_IN_BILINGUAL_TEMPLATES.map((tpl) => {
    const ov = overrideMap.get(tpl.key);
    if (!ov) return tpl;
    return {
      ...tpl,
      bodyEn: ov.bodyEn,
      bodyUr: ov.bodyUr,
    };
  });
}

export async function saveBilingualTemplateOverride(
  templateKey: string,
  bodyEn: string,
  bodyUr: string
): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  db.run(
    `INSERT INTO bilingual_template_overrides (template_key, body_en, body_ur, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(template_key) DO UPDATE SET
       body_en = excluded.body_en,
       body_ur = excluded.body_ur,
       updated_at = excluded.updated_at`,
    [templateKey, bodyEn, bodyUr, now]
  );
  await persistDatabase();
}

export async function resetBilingualTemplateOverride(templateKey: string): Promise<void> {
  const db = await getDatabase();
  db.run('DELETE FROM bilingual_template_overrides WHERE template_key = ?', [templateKey]);
  await persistDatabase();
}
