import { DEFAULT_GARMENT_TEMPLATES } from '../constants/templates';
import {
  BackupPayload,
  Customer,
  DashboardStats,
  GarmentTemplate,
  Gender,
  Language,
  MeasurementItem,
  MeasurementRecord,
  MeasurementUnit,
  PdfDocumentRecord,
  ShopProfile,
  TemplateField,
  ThemeMode,
} from '../types/models';
import {
  deletePdfBlobLocal,
  getDatabase,
  loadPdfBlobLocal,
  persistDatabase,
  savePdfBlobLocal,
} from './sqliteEngine';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function queryAll<T>(db: Awaited<ReturnType<typeof getDatabase>>, sql: string, params: unknown[] = []): T[] {
  const stmt = db.prepare(sql);
  try {
    if (params.length > 0) {
      stmt.bind(params as (string | number | Uint8Array | null)[]);
    }
    const rows: T[] = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject() as unknown as T);
    }
    return rows;
  } finally {
    stmt.free();
  }
}

export async function ensureTemplatesSeeded(): Promise<void> {
  const db = await getDatabase();
  const existing = queryAll<{ cnt: number }>(db, 'SELECT COUNT(*) as cnt FROM garment_templates');
  if ((existing[0]?.cnt ?? 0) === 0) {
    db.run('BEGIN TRANSACTION;');
    try {
      for (const tpl of DEFAULT_GARMENT_TEMPLATES) {
        db.run(
          `INSERT OR IGNORE INTO garment_templates (id, category, name_en, name_ur, image_key, fields_json, is_built_in, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            tpl.id,
            tpl.category,
            tpl.nameEn,
            tpl.nameUr,
            tpl.imageKey,
            JSON.stringify(tpl.fields),
            tpl.isBuiltIn ? 1 : 0,
            tpl.updatedAt,
          ]
        );
      }
      db.run('COMMIT;');
      await persistDatabase();
    } catch (err) {
      db.run('ROLLBACK;');
      throw err;
    }
  }
}

export async function getShopProfile(): Promise<ShopProfile> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM shop_profile WHERE id = 1');
  const row = rows[0];
  if (!row) {
    const now = new Date().toISOString();
    return {
      id: 1,
      shopName: '',
      ownerName: '',
      phone: '',
      address: '',
      logoDataUrl: null,
      pdfTagline: 'Premium Tailoring Service',
      language: 'en',
      defaultUnit: 'in',
      theme: 'light',
      setupCompleted: false,
      createdAt: now,
      updatedAt: now,
    };
  }
  return {
    id: 1,
    shopName: String(row.shop_name ?? ''),
    ownerName: String(row.owner_name ?? ''),
    phone: String(row.phone ?? ''),
    address: String(row.address ?? ''),
    logoDataUrl: row.logo_data_url ? String(row.logo_data_url) : null,
    pdfTagline: String(row.pdf_tagline ?? 'Premium Tailoring Service'),
    language: (row.language === 'ur' ? 'ur' : 'en') as Language,
    defaultUnit: (row.default_unit === 'cm' ? 'cm' : 'in') as MeasurementUnit,
    theme: (row.theme === 'dark' ? 'dark' : 'light') as ThemeMode,
    setupCompleted: Number(row.setup_completed) === 1,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function saveShopProfile(patch: Partial<ShopProfile>): Promise<ShopProfile> {
  const db = await getDatabase();
  const current = await getShopProfile();
  const updated: ShopProfile = {
    ...current,
    ...patch,
    id: 1,
    updatedAt: new Date().toISOString(),
  };

  db.run(
    `UPDATE shop_profile
     SET shop_name = ?, owner_name = ?, phone = ?, address = ?, logo_data_url = ?,
         pdf_tagline = ?, language = ?, default_unit = ?, theme = ?, setup_completed = ?, updated_at = ?
     WHERE id = 1`,
    [
      updated.shopName.trim(),
      updated.ownerName.trim(),
      updated.phone.trim(),
      updated.address.trim(),
      updated.logoDataUrl,
      updated.pdfTagline.trim() || 'Premium Tailoring Service',
      updated.language,
      updated.defaultUnit,
      updated.theme,
      updated.setupCompleted ? 1 : 0,
      updated.updatedAt,
    ]
  );
  await persistDatabase();
  return updated;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const db = await getDatabase();
  const cust = queryAll<{ cnt: number }>(db, 'SELECT COUNT(*) as cnt FROM customers');
  const meas = queryAll<{ cnt: number }>(db, 'SELECT COUNT(*) as cnt FROM measurement_records');
  const pdfs = queryAll<{ cnt: number }>(db, 'SELECT COUNT(*) as cnt FROM pdf_documents');
  return {
    totalCustomers: Number(cust[0]?.cnt ?? 0),
    totalMeasurements: Number(meas[0]?.cnt ?? 0),
    totalPdfs: Number(pdfs[0]?.cnt ?? 0),
  };
}

export async function listCustomers(search = '', genderFilter: 'all' | Gender = 'all'): Promise<Customer[]> {
  const db = await getDatabase();
  const cleanSearch = search.trim();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (cleanSearch.length > 0) {
    conditions.push('(LOWER(c.full_name) LIKE LOWER(?) OR LOWER(c.phone) LIKE LOWER(?))');
    const pattern = `%${cleanSearch}%`;
    params.push(pattern, pattern);
  }
  if (genderFilter !== 'all') {
    conditions.push('c.gender = ?');
    params.push(genderFilter);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = queryAll<Record<string, unknown>>(
    db,
    `SELECT c.*, COUNT(m.id) as measurement_count
     FROM customers c
     LEFT JOIN measurement_records m ON m.customer_id = c.id
     ${whereClause}
     GROUP BY c.id
     ORDER BY c.updated_at DESC, c.full_name ASC`,
    params
  );

  return rows.map((r) => ({
    id: String(r.id),
    fullName: String(r.full_name),
    phone: String(r.phone ?? ''),
    gender: (r.gender === 'female' ? 'female' : 'male') as Gender,
    notes: String(r.notes ?? ''),
    avatarDataUrl: r.avatar_data_url ? String(r.avatar_data_url) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    measurementCount: Number(r.measurement_count ?? 0),
  }));
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    `SELECT c.*, COUNT(m.id) as measurement_count
     FROM customers c
     LEFT JOIN measurement_records m ON m.customer_id = c.id
     WHERE c.id = ?
     GROUP BY c.id`,
    [id]
  );
  const r = rows[0];
  if (!r) return null;
  return {
    id: String(r.id),
    fullName: String(r.full_name),
    phone: String(r.phone ?? ''),
    gender: (r.gender === 'female' ? 'female' : 'male') as Gender,
    notes: String(r.notes ?? ''),
    avatarDataUrl: r.avatar_data_url ? String(r.avatar_data_url) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    measurementCount: Number(r.measurement_count ?? 0),
  };
}

export async function findPotentialDuplicateCustomer(fullName: string, phone: string, excludeId?: string): Promise<Customer | null> {
  const db = await getDatabase();
  const cleanName = fullName.trim().toLowerCase();
  const cleanPhone = phone.trim().replace(/\s+/g, '');
  const rows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM customers');

  for (const r of rows) {
    const id = String(r.id);
    if (excludeId && id === excludeId) continue;
    const rowName = String(r.full_name).trim().toLowerCase();
    const rowPhone = String(r.phone ?? '').trim().replace(/\s+/g, '');
    const phoneMatch = cleanPhone.length >= 6 && rowPhone.length >= 6 && cleanPhone === rowPhone;
    const exactNameMatch = cleanName.length > 0 && rowName === cleanName;
    if (phoneMatch || exactNameMatch) {
      return {
        id,
        fullName: String(r.full_name),
        phone: String(r.phone ?? ''),
        gender: (r.gender === 'female' ? 'female' : 'male') as Gender,
        notes: String(r.notes ?? ''),
        avatarDataUrl: r.avatar_data_url ? String(r.avatar_data_url) : null,
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      };
    }
  }
  return null;
}

export async function createCustomer(input: {
  fullName: string;
  phone: string;
  gender: Gender;
  notes: string;
  avatarDataUrl: string | null;
}): Promise<Customer> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const customer: Customer = {
    id: createId('cust'),
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    gender: input.gender,
    notes: input.notes.trim(),
    avatarDataUrl: input.avatarDataUrl,
    createdAt: now,
    updatedAt: now,
    measurementCount: 0,
  };

  db.run(
    `INSERT INTO customers (id, full_name, phone, gender, notes, avatar_data_url, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      customer.id,
      customer.fullName,
      customer.phone,
      customer.gender,
      customer.notes,
      customer.avatarDataUrl,
      customer.createdAt,
      customer.updatedAt,
    ]
  );
  await persistDatabase();
  return customer;
}

export async function updateCustomer(
  id: string,
  input: {
    fullName: string;
    phone: string;
    gender: Gender;
    notes: string;
    avatarDataUrl: string | null;
  }
): Promise<Customer | null> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  db.run(
    `UPDATE customers
     SET full_name = ?, phone = ?, gender = ?, notes = ?, avatar_data_url = ?, updated_at = ?
     WHERE id = ?`,
    [
      input.fullName.trim(),
      input.phone.trim(),
      input.gender,
      input.notes.trim(),
      input.avatarDataUrl,
      now,
      id,
    ]
  );
  db.run('UPDATE pdf_documents SET customer_name = ?, customer_phone = ? WHERE customer_id = ?', [
    input.fullName.trim(),
    input.phone.trim(),
    id,
  ]);
  await persistDatabase();
  return getCustomerById(id);
}

export async function deleteCustomer(id: string): Promise<void> {
  const db = await getDatabase();
  const pdfRows = queryAll<{ id: string }>(db, 'SELECT id FROM pdf_documents WHERE customer_id = ?', [id]);
  db.run('DELETE FROM customers WHERE id = ?', [id]);
  await persistDatabase();
  for (const row of pdfRows) {
    await deletePdfBlobLocal(row.id).catch(() => undefined);
  }
}

export async function listTemplates(): Promise<GarmentTemplate[]> {
  await ensureTemplatesSeeded();
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM garment_templates');
  return rows.map((r) => ({
    id: String(r.id),
    category: (r.category === 'women' ? 'women' : 'men') as 'men' | 'women',
    nameEn: String(r.name_en),
    nameUr: String(r.name_ur),
    imageKey: String(r.image_key) as GarmentTemplate['imageKey'],
    fields: JSON.parse(String(r.fields_json)) as TemplateField[],
    isBuiltIn: Number(r.is_built_in) === 1,
    updatedAt: String(r.updated_at),
  }));
}

export async function updateTemplateFields(templateId: string, fields: TemplateField[]): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  db.run('UPDATE garment_templates SET fields_json = ?, updated_at = ? WHERE id = ?', [
    JSON.stringify(fields),
    now,
    templateId,
  ]);
  await persistDatabase();
}

function mapMeasurementRow(r: Record<string, unknown>): MeasurementRecord {
  return {
    id: String(r.id),
    groupId: String(r.group_id),
    version: Number(r.version),
    customerId: String(r.customer_id),
    templateId: String(r.template_id),
    garmentNameEn: String(r.garment_name_en),
    garmentNameUr: String(r.garment_name_ur),
    imageKey: String(r.image_key) as GarmentTemplate['imageKey'],
    entryUnit: (r.entry_unit === 'cm' ? 'cm' : 'in') as MeasurementUnit,
    items: JSON.parse(String(r.items_json)) as MeasurementItem[],
    notes: String(r.notes ?? ''),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export async function listMeasurementsForCustomer(customerId: string): Promise<MeasurementRecord[]> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    'SELECT * FROM measurement_records WHERE customer_id = ? ORDER BY created_at DESC, version DESC',
    [customerId]
  );
  return rows.map(mapMeasurementRow);
}

export async function listAllRecentMeasurements(limit = 30): Promise<Array<MeasurementRecord & { customerName: string; customerPhone: string }>> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    `SELECT m.*, c.full_name as customer_name, c.phone as customer_phone
     FROM measurement_records m
     JOIN customers c ON c.id = m.customer_id
     ORDER BY m.created_at DESC
     LIMIT ?`,
    [limit]
  );
  return rows.map((r) => ({
    ...mapMeasurementRow(r),
    customerName: String(r.customer_name),
    customerPhone: String(r.customer_phone ?? ''),
  }));
}

export async function getMeasurementById(id: string): Promise<MeasurementRecord | null> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM measurement_records WHERE id = ?', [id]);
  if (!rows[0]) return null;
  return mapMeasurementRow(rows[0]);
}

export async function getMeasurementHistoryByGroup(groupId: string): Promise<MeasurementRecord[]> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    'SELECT * FROM measurement_records WHERE group_id = ? ORDER BY version DESC, created_at DESC',
    [groupId]
  );
  return rows.map(mapMeasurementRow);
}

/**
 * Creates a brand-new measurement record (v1) OR a new historical revision (vN+1) when editing,
 * ensuring prior historical records are NEVER silently overwritten.
 */
export async function saveMeasurementVersion(input: {
  customerId: string;
  templateId: string;
  garmentNameEn: string;
  garmentNameUr: string;
  imageKey: GarmentTemplate['imageKey'];
  entryUnit: MeasurementUnit;
  items: MeasurementItem[];
  notes: string;
  existingGroupId?: string;
}): Promise<MeasurementRecord> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const groupId = input.existingGroupId || createId('mgrp');

  let nextVersion = 1;
  if (input.existingGroupId) {
    const vRows = queryAll<{ max_v: number | null }>(
      db,
      'SELECT MAX(version) as max_v FROM measurement_records WHERE group_id = ?',
      [groupId]
    );
    nextVersion = Number(vRows[0]?.max_v ?? 0) + 1;
  }

  const record: MeasurementRecord = {
    id: createId('meas'),
    groupId,
    version: nextVersion,
    customerId: input.customerId,
    templateId: input.templateId,
    garmentNameEn: input.garmentNameEn,
    garmentNameUr: input.garmentNameUr,
    imageKey: input.imageKey,
    entryUnit: input.entryUnit,
    items: input.items,
    notes: input.notes.trim(),
    createdAt: now,
    updatedAt: now,
  };

  db.run('BEGIN TRANSACTION;');
  try {
    db.run(
      `INSERT INTO measurement_records
       (id, group_id, version, customer_id, template_id, garment_name_en, garment_name_ur, image_key, entry_unit, items_json, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        record.id,
        record.groupId,
        record.version,
        record.customerId,
        record.templateId,
        record.garmentNameEn,
        record.garmentNameUr,
        record.imageKey,
        record.entryUnit,
        JSON.stringify(record.items),
        record.notes,
        record.createdAt,
        record.updatedAt,
      ]
    );
    db.run('UPDATE customers SET updated_at = ? WHERE id = ?', [now, record.customerId]);
    db.run('COMMIT;');
  } catch (err) {
    db.run('ROLLBACK;');
    throw err;
  }

  await persistDatabase();
  return record;
}

export async function deleteMeasurementRecord(id: string): Promise<void> {
  const db = await getDatabase();
  db.run('DELETE FROM measurement_records WHERE id = ?', [id]);
  await persistDatabase();
}

export async function savePdfDocumentRecord(
  meta: Omit<PdfDocumentRecord, 'hasLocalBinary'>,
  pdfBytes: Uint8Array
): Promise<PdfDocumentRecord> {
  const db = await getDatabase();
  db.run(
    `INSERT OR REPLACE INTO pdf_documents
     (id, customer_id, customer_name, customer_phone, measurement_id, garment_name, file_name, file_size_bytes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      meta.id,
      meta.customerId,
      meta.customerName,
      meta.customerPhone,
      meta.measurementId,
      meta.garmentName,
      meta.fileName,
      meta.fileSizeBytes,
      meta.createdAt,
    ]
  );
  await savePdfBlobLocal(meta.id, pdfBytes);
  await persistDatabase();
  return { ...meta, hasLocalBinary: true };
}

export async function listPdfDocuments(search = ''): Promise<PdfDocumentRecord[]> {
  const db = await getDatabase();
  const cleanSearch = search.trim();
  const rows = cleanSearch
    ? queryAll<Record<string, unknown>>(
        db,
        `SELECT * FROM pdf_documents
         WHERE LOWER(customer_name) LIKE LOWER(?) OR LOWER(garment_name) LIKE LOWER(?)
         ORDER BY created_at DESC`,
        [`%${cleanSearch}%`, `%${cleanSearch}%`]
      )
    : queryAll<Record<string, unknown>>(db, 'SELECT * FROM pdf_documents ORDER BY created_at DESC');

  const results: PdfDocumentRecord[] = [];
  for (const r of rows) {
    const id = String(r.id);
    const blob = await loadPdfBlobLocal(id).catch(() => null);
    results.push({
      id,
      customerId: String(r.customer_id),
      customerName: String(r.customer_name),
      customerPhone: String(r.customer_phone ?? ''),
      measurementId: String(r.measurement_id),
      garmentName: String(r.garment_name),
      fileName: String(r.file_name),
      fileSizeBytes: Number(r.file_size_bytes ?? 0),
      createdAt: String(r.created_at),
      hasLocalBinary: blob !== null && blob.byteLength > 0,
    });
  }
  return results;
}

export async function deletePdfDocument(id: string): Promise<void> {
  const db = await getDatabase();
  db.run('DELETE FROM pdf_documents WHERE id = ?', [id]);
  await persistDatabase();
  await deletePdfBlobLocal(id).catch(() => undefined);
}

export async function exportFullBackup(): Promise<BackupPayload> {
  const shopProfile = await getShopProfile();
  const customers = await listCustomers();
  const templates = await listTemplates();
  const db = await getDatabase();
  const measRows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM measurement_records ORDER BY created_at ASC');
  const pdfDocs = await listPdfDocuments();

  return {
    app: 'TailorMate',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    shopProfile,
    customers,
    templates,
    measurements: measRows.map(mapMeasurementRow),
    pdfDocuments: pdfDocs.map(({ hasLocalBinary: _omit, ...rest }) => rest),
  };
}

export function validateBackupPayload(raw: unknown): { valid: true; payload: BackupPayload } | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Backup file is empty or invalid JSON.' };
  }
  const obj = raw as Partial<BackupPayload>;
  if (obj.app !== 'TailorMate' || typeof obj.schemaVersion !== 'number') {
    return { valid: false, error: 'Not a valid TailorMate backup file.' };
  }
  if (!obj.shopProfile || !Array.isArray(obj.customers) || !Array.isArray(obj.measurements)) {
    return { valid: false, error: 'Backup file is missing required customer or measurement tables.' };
  }
  return { valid: true, payload: obj as BackupPayload };
}

export async function restoreFromBackup(payload: BackupPayload): Promise<void> {
  const db = await getDatabase();
  db.run('BEGIN TRANSACTION;');
  try {
    db.run('DELETE FROM pdf_documents;');
    db.run('DELETE FROM measurement_records;');
    db.run('DELETE FROM customers;');
    db.run('DELETE FROM garment_templates;');

    const sp = payload.shopProfile;
    db.run(
      `UPDATE shop_profile
       SET shop_name = ?, owner_name = ?, phone = ?, address = ?, logo_data_url = ?,
           pdf_tagline = ?, language = ?, default_unit = ?, theme = ?, setup_completed = ?, created_at = ?, updated_at = ?
       WHERE id = 1`,
      [
        sp.shopName || '',
        sp.ownerName || '',
        sp.phone || '',
        sp.address || '',
        sp.logoDataUrl ?? null,
        sp.pdfTagline || 'Premium Tailoring Service',
        sp.language === 'ur' ? 'ur' : 'en',
        sp.defaultUnit === 'cm' ? 'cm' : 'in',
        sp.theme === 'dark' ? 'dark' : 'light',
        sp.setupCompleted ? 1 : 0,
        sp.createdAt || new Date().toISOString(),
        new Date().toISOString(),
      ]
    );

    const templates = Array.isArray(payload.templates) && payload.templates.length > 0 ? payload.templates : DEFAULT_GARMENT_TEMPLATES;
    for (const tpl of templates) {
      db.run(
        `INSERT INTO garment_templates (id, category, name_en, name_ur, image_key, fields_json, is_built_in, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tpl.id,
          tpl.category,
          tpl.nameEn,
          tpl.nameUr,
          tpl.imageKey,
          JSON.stringify(tpl.fields),
          tpl.isBuiltIn ? 1 : 0,
          tpl.updatedAt || new Date().toISOString(),
        ]
      );
    }

    for (const c of payload.customers) {
      db.run(
        `INSERT INTO customers (id, full_name, phone, gender, notes, avatar_data_url, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [c.id, c.fullName, c.phone || '', c.gender || 'male', c.notes || '', c.avatarDataUrl ?? null, c.createdAt, c.updatedAt]
      );
    }

    for (const m of payload.measurements) {
      db.run(
        `INSERT INTO measurement_records
         (id, group_id, version, customer_id, template_id, garment_name_en, garment_name_ur, image_key, entry_unit, items_json, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          m.id,
          m.groupId,
          m.version,
          m.customerId,
          m.templateId,
          m.garmentNameEn,
          m.garmentNameUr,
          m.imageKey,
          m.entryUnit,
          JSON.stringify(m.items),
          m.notes || '',
          m.createdAt,
          m.updatedAt,
        ]
      );
    }

    for (const p of payload.pdfDocuments || []) {
      db.run(
        `INSERT INTO pdf_documents
         (id, customer_id, customer_name, customer_phone, measurement_id, garment_name, file_name, file_size_bytes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.customerId,
          p.customerName,
          p.customerPhone || '',
          p.measurementId,
          p.garmentName,
          p.fileName,
          p.fileSizeBytes || 0,
          p.createdAt,
        ]
      );
    }

    db.run('COMMIT;');
  } catch (err) {
    db.run('ROLLBACK;');
    throw err;
  }

  await persistDatabase();
}

export async function seedSampleWorkshopData(): Promise<void> {
  await ensureTemplatesSeeded();
  const existing = await listCustomers();
  if (existing.length > 0) return;

  await saveShopProfile({
    shopName: 'SK Tailors',
    ownerName: 'Bait Ullah',
    phone: '0317-9833937',
    address: 'Islamia College Peshawar',
    pdfTagline: 'Premium Tailoring Service',
    setupCompleted: true,
  });

  const c1 = await createCustomer({
    fullName: 'Bait Ullah',
    phone: '0300-1234567',
    gender: 'male',
    notes: 'Prefers relaxed shoulder and crisp band collar.',
    avatarDataUrl: null,
  });
  const c2 = await createCustomer({
    fullName: 'Ahmad Khan',
    phone: '0312-7654321',
    gender: 'male',
    notes: 'Slim fit Shalwar Kameez.',
    avatarDataUrl: null,
  });
  const c3 = await createCustomer({
    fullName: 'Sajjad Ali',
    phone: '0345-9876543',
    gender: 'male',
    notes: 'Double cuff dress shirts.',
    avatarDataUrl: null,
  });

  await saveMeasurementVersion({
    customerId: c1.id,
    templateId: 'men_shalwar_kameez',
    garmentNameEn: 'Shalwar Kameez',
    garmentNameUr: 'شلوار قمیض',
    imageKey: 'shalwar_kameez',
    entryUnit: 'in',
    notes: 'Standard winter cotton kameez',
    items: [
      { key: 'length', labelEn: 'Length', labelUr: 'لمبائی', valueInInches: 42, zone: 'length' },
      { key: 'chest', labelEn: 'Chest', labelUr: 'سینہ', valueInInches: 42, zone: 'chest' },
      { key: 'waist', labelEn: 'Waist', labelUr: 'کمر', valueInInches: 38, zone: 'waist' },
      { key: 'hip', labelEn: 'Hip / Daman', labelUr: 'ہپ / دامن', valueInInches: 40, zone: 'hip' },
      { key: 'shoulder', labelEn: 'Shoulder', labelUr: 'تیرا / کندھا', valueInInches: 17, zone: 'shoulder' },
      { key: 'sleeve', labelEn: 'Sleeve', labelUr: 'بازو', valueInInches: 24, zone: 'sleeve' },
      { key: 'neck', labelEn: 'Neck / Collar', labelUr: 'گلا / کالر', valueInInches: 16, zone: 'neck' },
      { key: 'shalwar_length', labelEn: 'Shalwar Length', labelUr: 'شلوار لمبائی', valueInInches: 40, zone: 'shalwar_length' },
      { key: 'bottom', labelEn: 'Bottom / Pancha', labelUr: 'پائنچہ', valueInInches: 8, zone: 'bottom' },
    ],
  });

  await saveMeasurementVersion({
    customerId: c2.id,
    templateId: 'men_shirt',
    garmentNameEn: 'Shirt',
    garmentNameUr: 'شرٹ / قمیض',
    imageKey: 'shirt',
    entryUnit: 'in',
    notes: 'Office formal cut',
    items: [
      { key: 'length', labelEn: 'Shirt Length', labelUr: 'لمبائی', valueInInches: 29.5, zone: 'length' },
      { key: 'chest', labelEn: 'Chest', labelUr: 'سینہ', valueInInches: 40, zone: 'chest' },
      { key: 'waist', labelEn: 'Waist', labelUr: 'کمر', valueInInches: 35, zone: 'waist' },
      { key: 'shoulder', labelEn: 'Shoulder', labelUr: 'تیرا', valueInInches: 17.5, zone: 'shoulder' },
      { key: 'sleeve', labelEn: 'Sleeve Length', labelUr: 'بازو', valueInInches: 24.5, zone: 'sleeve' },
      { key: 'neck', labelEn: 'Collar / Neck', labelUr: 'کالر', valueInInches: 15.5, zone: 'neck' },
    ],
  });

  await saveMeasurementVersion({
    customerId: c3.id,
    templateId: 'men_waistcoat',
    garmentNameEn: 'Waistcoat',
    garmentNameUr: 'واسکٹ',
    imageKey: 'waistcoat',
    entryUnit: 'in',
    notes: 'Five-button formal waistcoat',
    items: [
      { key: 'length', labelEn: 'Length', labelUr: 'لمبائی', valueInInches: 26, zone: 'length' },
      { key: 'chest', labelEn: 'Chest', labelUr: 'سینہ', valueInInches: 41, zone: 'chest' },
      { key: 'waist', labelEn: 'Waist / Belly', labelUr: 'کمر', valueInInches: 37, zone: 'waist' },
      { key: 'shoulder', labelEn: 'Shoulder', labelUr: 'تیرا', valueInInches: 17, zone: 'shoulder' },
    ],
  });
}
