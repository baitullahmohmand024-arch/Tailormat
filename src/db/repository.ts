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
  SmsBatchRecord,
  SmsBatchStatus,
  SmsEncoding,
  SmsRecipientRecord,
  SmsRecipientStatus,
  SmsTemplate,
  TemplateField,
  ThemeMode,
} from '../types/models';
import type { NativeUpdateSyncResponse } from '../services/tailorSmsPlugin';
import {
  deletePdfBlobLocal,
  getDatabase,
  loadPdfBlobLocal,
  persistDatabase,
  savePdfBlobLocal,
} from './sqliteEngine';
import { enqueueSyncChange, getCloudAccountState } from './cloudSyncRepo';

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
  } else {
    const suitTpl = DEFAULT_GARMENT_TEMPLATES.find((t) => t.id === 'men_suit');
    if (suitTpl) {
      const hasSuit = queryAll<{ cnt: number }>(
        db,
        'SELECT COUNT(*) as cnt FROM garment_templates WHERE id = ?',
        ['men_suit']
      );
      if ((hasSuit[0]?.cnt ?? 0) === 0) {
        db.run(
          `INSERT OR IGNORE INTO garment_templates (id, category, name_en, name_ur, image_key, fields_json, is_built_in, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            suitTpl.id,
            suitTpl.category,
            suitTpl.nameEn,
            suitTpl.nameUr,
            suitTpl.imageKey,
            JSON.stringify(suitTpl.fields),
            suitTpl.isBuiltIn ? 1 : 0,
            suitTpl.updatedAt,
          ]
        );
        await persistDatabase();
      }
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
      signatureDataUrl: null,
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
    signatureDataUrl: row.signature_data_url ? String(row.signature_data_url) : null,
    pdfTagline: String(row.pdf_tagline ?? 'Premium Tailoring Service'),
    language: (row.language === 'ur' ? 'ur' : 'en') as Language,
    defaultUnit: (row.default_unit === 'cm' ? 'cm' : 'in') as MeasurementUnit,
    theme: (row.theme === 'dark' || row.theme === 'system' ? row.theme : 'light') as ThemeMode,
    setupCompleted: Number(row.setup_completed) === 1,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    cloudShopId: String(row.cloud_shop_id ?? 'default_shop'),
    syncVersion: Number(row.sync_version ?? 1),
    syncStatus: String(row.sync_status ?? 'local_only') as ShopProfile['syncStatus'],
    updatedByDevice: String(row.updated_by_device ?? ''),
  };
}

export async function saveShopProfile(patch: Partial<ShopProfile>): Promise<ShopProfile> {
  const db = await getDatabase();
  const current = await getShopProfile();
  const acct = await getCloudAccountState();
  const shouldQueue = Boolean(acct.uid && acct.cloudSyncEnabled && acct.initialBackupAuthorized);
  const nextSyncStatus = shouldQueue ? 'pending_upload' : 'local_only';
  const nextSyncVersion = Number(current.syncVersion ?? 1) + 1;

  const updated: ShopProfile = {
    ...current,
    ...patch,
    id: 1,
    cloudShopId: current.cloudShopId || 'default_shop',
    syncVersion: nextSyncVersion,
    syncStatus: nextSyncStatus,
    updatedByDevice: acct.deviceId,
    updatedAt: new Date().toISOString(),
  };

  db.run(
    `UPDATE shop_profile
     SET shop_name = ?, owner_name = ?, phone = ?, address = ?, logo_data_url = ?, signature_data_url = ?,
         pdf_tagline = ?, language = ?, default_unit = ?, theme = ?, setup_completed = ?,
         sync_version = ?, sync_status = ?, updated_by_device = ?, updated_at = ?
     WHERE id = 1`,
    [
      updated.shopName.trim(),
      updated.ownerName.trim(),
      updated.phone.trim(),
      updated.address.trim(),
      updated.logoDataUrl,
      updated.signatureDataUrl ?? null,
      updated.pdfTagline.trim() || 'Premium Tailoring Service',
      updated.language,
      updated.defaultUnit,
      updated.theme,
      updated.setupCompleted ? 1 : 0,
      updated.syncVersion ?? nextSyncVersion,
      updated.syncStatus ?? nextSyncStatus,
      updated.updatedByDevice ?? acct.deviceId,
      updated.updatedAt,
    ]
  );
  await persistDatabase();
  if (shouldQueue && acct.uid) {
    await enqueueSyncChange('shop', updated.cloudShopId || 'default_shop', 'upsert', acct.uid);
  }
  return updated;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const db = await getDatabase();
  const cust = queryAll<{ cnt: number }>(
    db,
    'SELECT COUNT(*) as cnt FROM customers WHERE COALESCE(deleted, 0) = 0'
  );
  const meas = queryAll<{ cnt: number }>(
    db,
    'SELECT COUNT(*) as cnt FROM measurement_records WHERE COALESCE(deleted, 0) = 0'
  );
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
  const conditions: string[] = ['COALESCE(c.deleted, 0) = 0'];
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

  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const rows = queryAll<Record<string, unknown>>(
    db,
    `SELECT c.*, COUNT(CASE WHEN COALESCE(m.deleted, 0) = 0 THEN m.id END) as measurement_count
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
    address: String(r.address ?? ''),
    gender: (r.gender === 'female' ? 'female' : 'male') as Gender,
    notes: String(r.notes ?? ''),
    avatarDataUrl: r.avatar_data_url ? String(r.avatar_data_url) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    measurementCount: Number(r.measurement_count ?? 0),
    syncVersion: Number(r.sync_version ?? 1),
    syncStatus: String(r.sync_status ?? 'local_only') as Customer['syncStatus'],
    updatedByDevice: String(r.updated_by_device ?? ''),
    deleted: Number(r.deleted ?? 0) === 1,
    deletedAt: r.deleted_at ? String(r.deleted_at) : null,
  }));
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    `SELECT c.*, COUNT(CASE WHEN COALESCE(m.deleted, 0) = 0 THEN m.id END) as measurement_count
     FROM customers c
     LEFT JOIN measurement_records m ON m.customer_id = c.id
     WHERE c.id = ? AND COALESCE(c.deleted, 0) = 0
     GROUP BY c.id`,
    [id]
  );
  const r = rows[0];
  if (!r) return null;
  return {
    id: String(r.id),
    fullName: String(r.full_name),
    phone: String(r.phone ?? ''),
    address: String(r.address ?? ''),
    gender: (r.gender === 'female' ? 'female' : 'male') as Gender,
    notes: String(r.notes ?? ''),
    avatarDataUrl: r.avatar_data_url ? String(r.avatar_data_url) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    measurementCount: Number(r.measurement_count ?? 0),
    syncVersion: Number(r.sync_version ?? 1),
    syncStatus: String(r.sync_status ?? 'local_only') as Customer['syncStatus'],
    updatedByDevice: String(r.updated_by_device ?? ''),
    deleted: Number(r.deleted ?? 0) === 1,
    deletedAt: r.deleted_at ? String(r.deleted_at) : null,
  };
}

export async function findPotentialDuplicateCustomer(fullName: string, phone: string, excludeId?: string): Promise<Customer | null> {
  const db = await getDatabase();
  const cleanName = fullName.trim().toLowerCase();
  const cleanPhone = phone.trim().replace(/\s+/g, '');
  const rows = queryAll<Record<string, unknown>>(
    db,
    'SELECT * FROM customers WHERE COALESCE(deleted, 0) = 0'
  );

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
        address: String(r.address ?? ''),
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
  address?: string;
  gender: Gender;
  notes: string;
  avatarDataUrl: string | null;
}): Promise<Customer> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const acct = await getCloudAccountState();
  const shouldQueue = Boolean(acct.uid && acct.cloudSyncEnabled && acct.initialBackupAuthorized);
  const syncStatus = shouldQueue ? 'pending_upload' : 'local_only';

  const customer: Customer = {
    id: createId('cust'),
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    address: (input.address ?? '').trim(),
    gender: input.gender,
    notes: input.notes.trim(),
    avatarDataUrl: input.avatarDataUrl,
    createdAt: now,
    updatedAt: now,
    measurementCount: 0,
    syncVersion: 1,
    syncStatus,
    updatedByDevice: acct.deviceId,
    deleted: false,
    deletedAt: null,
  };

  db.run(
    `INSERT INTO customers
     (id, full_name, phone, address, gender, notes, avatar_data_url, created_at, updated_at, sync_version, sync_status, updated_by_device, deleted, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 0, NULL)`,
    [
      customer.id,
      customer.fullName,
      customer.phone,
      customer.address ?? '',
      customer.gender,
      customer.notes,
      customer.avatarDataUrl,
      customer.createdAt,
      customer.updatedAt,
      syncStatus,
      acct.deviceId,
    ]
  );
  await persistDatabase();
  if (shouldQueue && acct.uid) {
    await enqueueSyncChange('customer', customer.id, 'upsert', acct.uid);
  }
  return customer;
}

export async function updateCustomer(
  id: string,
  input: {
    fullName: string;
    phone: string;
    address?: string;
    gender: Gender;
    notes: string;
    avatarDataUrl: string | null;
  }
): Promise<Customer | null> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const acct = await getCloudAccountState();
  const shouldQueue = Boolean(acct.uid && acct.cloudSyncEnabled && acct.initialBackupAuthorized);
  const syncStatus = shouldQueue ? 'pending_upload' : 'local_only';

  db.run(
    `UPDATE customers
     SET full_name = ?, phone = ?, address = ?, gender = ?, notes = ?, avatar_data_url = ?,
         sync_version = COALESCE(sync_version, 1) + 1, sync_status = ?, updated_by_device = ?, updated_at = ?
     WHERE id = ?`,
    [
      input.fullName.trim(),
      input.phone.trim(),
      (input.address ?? '').trim(),
      input.gender,
      input.notes.trim(),
      input.avatarDataUrl,
      syncStatus,
      acct.deviceId,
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
  if (shouldQueue && acct.uid) {
    await enqueueSyncChange('customer', id, 'upsert', acct.uid);
  }
  return getCustomerById(id);
}

export async function deleteCustomer(id: string): Promise<void> {
  const db = await getDatabase();
  const acct = await getCloudAccountState();
  const shouldQueue = Boolean(acct.uid && acct.cloudSyncEnabled && acct.initialBackupAuthorized);
  const pdfRows = queryAll<{ id: string }>(db, 'SELECT id FROM pdf_documents WHERE customer_id = ?', [id]);

  if (shouldQueue && acct.uid) {
    const now = new Date().toISOString();
    const measRows = queryAll<{ id: string }>(
      db,
      'SELECT id FROM measurement_records WHERE customer_id = ? AND COALESCE(deleted, 0) = 0',
      [id]
    );
    db.run('BEGIN TRANSACTION;');
    try {
      db.run(
        `UPDATE customers
         SET deleted = 1, deleted_at = ?, updated_at = ?, sync_version = COALESCE(sync_version, 1) + 1, sync_status = 'pending_delete', updated_by_device = ?
         WHERE id = ?`,
        [now, now, acct.deviceId, id]
      );
      db.run(
        `UPDATE measurement_records
         SET deleted = 1, deleted_at = ?, updated_at = ?, sync_version = COALESCE(sync_version, 1) + 1, sync_status = 'pending_delete', updated_by_device = ?
         WHERE customer_id = ? AND COALESCE(deleted, 0) = 0`,
        [now, now, acct.deviceId, id]
      );
      db.run('DELETE FROM pdf_documents WHERE customer_id = ?', [id]);
      db.run('COMMIT;');
    } catch (err) {
      db.run('ROLLBACK;');
      throw err;
    }
    await persistDatabase();
    await enqueueSyncChange('customer', id, 'delete', acct.uid);
    for (const m of measRows) {
      await enqueueSyncChange('measurement', m.id, 'delete', acct.uid);
    }
  } else {
    db.run('DELETE FROM customers WHERE id = ?', [id]);
    await persistDatabase();
  }

  for (const row of pdfRows) {
    await deletePdfBlobLocal(row.id).catch(() => undefined);
  }
}

export async function listTemplates(): Promise<GarmentTemplate[]> {
  await ensureTemplatesSeeded();
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    'SELECT * FROM garment_templates WHERE COALESCE(deleted, 0) = 0'
  );
  return rows.map((r) => ({
    id: String(r.id),
    category: (r.category === 'women' ? 'women' : 'men') as 'men' | 'women',
    nameEn: String(r.name_en),
    nameUr: String(r.name_ur),
    imageKey: String(r.image_key) as GarmentTemplate['imageKey'],
    fields: JSON.parse(String(r.fields_json)) as TemplateField[],
    isBuiltIn: Number(r.is_built_in) === 1,
    updatedAt: String(r.updated_at),
    syncVersion: Number(r.sync_version ?? 1),
    syncStatus: String(r.sync_status ?? 'local_only') as GarmentTemplate['syncStatus'],
    deleted: Number(r.deleted ?? 0) === 1,
  }));
}

export async function updateTemplateFields(templateId: string, fields: TemplateField[]): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const acct = await getCloudAccountState();
  const shouldQueue = Boolean(acct.uid && acct.cloudSyncEnabled && acct.initialBackupAuthorized);
  const syncStatus = shouldQueue ? 'pending_upload' : 'local_only';

  db.run(
    'UPDATE garment_templates SET fields_json = ?, sync_version = COALESCE(sync_version, 1) + 1, sync_status = ?, updated_at = ? WHERE id = ?',
    [JSON.stringify(fields), syncStatus, now, templateId]
  );
  await persistDatabase();
  if (shouldQueue && acct.uid) {
    await enqueueSyncChange('preference', templateId, 'upsert', acct.uid);
  }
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
    syncVersion: Number(r.sync_version ?? 1),
    syncStatus: String(r.sync_status ?? 'local_only') as MeasurementRecord['syncStatus'],
    updatedByDevice: String(r.updated_by_device ?? ''),
    deleted: Number(r.deleted ?? 0) === 1,
    deletedAt: r.deleted_at ? String(r.deleted_at) : null,
  };
}

export async function listMeasurementsForCustomer(customerId: string): Promise<MeasurementRecord[]> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    'SELECT * FROM measurement_records WHERE customer_id = ? AND COALESCE(deleted, 0) = 0 ORDER BY created_at DESC, version DESC',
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
     WHERE COALESCE(m.deleted, 0) = 0 AND COALESCE(c.deleted, 0) = 0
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
  const rows = queryAll<Record<string, unknown>>(
    db,
    'SELECT * FROM measurement_records WHERE id = ? AND COALESCE(deleted, 0) = 0',
    [id]
  );
  if (!rows[0]) return null;
  return mapMeasurementRow(rows[0]);
}

export async function getMeasurementHistoryByGroup(groupId: string): Promise<MeasurementRecord[]> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    'SELECT * FROM measurement_records WHERE group_id = ? AND COALESCE(deleted, 0) = 0 ORDER BY version DESC, created_at DESC',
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
  const acct = await getCloudAccountState();
  const shouldQueue = Boolean(acct.uid && acct.cloudSyncEnabled && acct.initialBackupAuthorized);
  const syncStatus = shouldQueue ? 'pending_upload' : 'local_only';

  let nextVersion = 1;
  if (input.existingGroupId) {
    const vRows = queryAll<{ max_v: number | null }>(
      db,
      'SELECT MAX(version) as max_v FROM measurement_records WHERE group_id = ? AND COALESCE(deleted, 0) = 0',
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
    syncVersion: 1,
    syncStatus,
    updatedByDevice: acct.deviceId,
    deleted: false,
    deletedAt: null,
  };

  db.run('BEGIN TRANSACTION;');
  try {
    db.run(
      `INSERT INTO measurement_records
       (id, group_id, version, customer_id, template_id, garment_name_en, garment_name_ur, image_key, entry_unit, items_json, notes, created_at, updated_at, sync_version, sync_status, updated_by_device, deleted, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 0, NULL)`,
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
        syncStatus,
        acct.deviceId,
      ]
    );
    db.run(
      'UPDATE customers SET updated_at = ?, sync_version = COALESCE(sync_version, 1) + 1, sync_status = ?, updated_by_device = ? WHERE id = ?',
      [now, syncStatus, acct.deviceId, record.customerId]
    );
    db.run('COMMIT;');
  } catch (err) {
    db.run('ROLLBACK;');
    throw err;
  }

  await persistDatabase();
  if (shouldQueue && acct.uid) {
    await enqueueSyncChange('customer', record.customerId, 'upsert', acct.uid);
    await enqueueSyncChange('measurement', record.id, 'upsert', acct.uid);
  }
  return record;
}

export async function deleteMeasurementRecord(id: string): Promise<void> {
  const db = await getDatabase();
  const acct = await getCloudAccountState();
  const shouldQueue = Boolean(acct.uid && acct.cloudSyncEnabled && acct.initialBackupAuthorized);

  if (shouldQueue && acct.uid) {
    const now = new Date().toISOString();
    db.run(
      `UPDATE measurement_records
       SET deleted = 1, deleted_at = ?, updated_at = ?, sync_version = COALESCE(sync_version, 1) + 1, sync_status = 'pending_delete', updated_by_device = ?
       WHERE id = ?`,
      [now, now, acct.deviceId, id]
    );
    await persistDatabase();
    await enqueueSyncChange('measurement', id, 'delete', acct.uid);
  } else {
    db.run('DELETE FROM measurement_records WHERE id = ?', [id]);
    await persistDatabase();
  }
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
  const measRows = queryAll<Record<string, unknown>>(
    db,
    'SELECT * FROM measurement_records WHERE COALESCE(deleted, 0) = 0 ORDER BY created_at ASC'
  );
  const pdfDocs = await listPdfDocuments();

  const smsTemplates = await listSmsTemplates();
  const smsBatchRows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM sms_batches ORDER BY created_at ASC');
  const smsRecipientRows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM sms_recipients ORDER BY updated_at ASC');

  return {
    app: 'TailorMate',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    shopProfile,
    customers,
    templates,
    measurements: measRows.map(mapMeasurementRow),
    pdfDocuments: pdfDocs.map(({ hasLocalBinary: _omit, ...rest }) => rest),
    smsTemplates,
    smsBatches: smsBatchRows.map(mapSmsBatchRow),
    smsRecipients: smsRecipientRows.map(mapSmsRecipientRow),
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
    db.run('DELETE FROM sms_recipients;');
    db.run('DELETE FROM sms_batches;');
    db.run('DELETE FROM sms_templates;');
    db.run('DELETE FROM pdf_documents;');
    db.run('DELETE FROM measurement_records;');
    db.run('DELETE FROM customers;');
    db.run('DELETE FROM garment_templates;');

    const sp = payload.shopProfile;
    db.run(
      `UPDATE shop_profile
       SET shop_name = ?, owner_name = ?, phone = ?, address = ?, logo_data_url = ?, signature_data_url = ?,
           pdf_tagline = ?, language = ?, default_unit = ?, theme = ?, setup_completed = ?, created_at = ?, updated_at = ?
       WHERE id = 1`,
      [
        sp.shopName || '',
        sp.ownerName || '',
        sp.phone || '',
        sp.address || '',
        sp.logoDataUrl ?? null,
        sp.signatureDataUrl ?? null,
        sp.pdfTagline || 'Premium Tailoring Service',
        sp.language === 'ur' ? 'ur' : 'en',
        sp.defaultUnit === 'cm' ? 'cm' : 'in',
        sp.theme === 'dark' || sp.theme === 'system' ? sp.theme : 'light',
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
        `INSERT INTO customers (id, full_name, phone, address, gender, notes, avatar_data_url, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          c.id,
          c.fullName,
          c.phone || '',
          c.address || '',
          c.gender || 'male',
          c.notes || '',
          c.avatarDataUrl ?? null,
          c.createdAt,
          c.updatedAt,
        ]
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

    const restoredSmsTemplates =
      Array.isArray(payload.smsTemplates) && payload.smsTemplates.length > 0
        ? payload.smsTemplates
        : DEFAULT_SMS_TEMPLATES;
    for (const tpl of restoredSmsTemplates) {
      db.run(
        `INSERT OR IGNORE INTO sms_templates (id, title, body, is_built_in, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          tpl.id,
          tpl.title,
          tpl.body,
          tpl.isBuiltIn ? 1 : 0,
          tpl.createdAt || new Date().toISOString(),
          tpl.updatedAt || new Date().toISOString(),
        ]
      );
    }

    for (const b of payload.smsBatches || []) {
      db.run(
        `INSERT OR IGNORE INTO sms_batches
         (id, mode, message, encoding, segments, subscription_id, sim_label, scheduled_at, exact_alarm_used, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          b.id,
          b.mode === 'scheduled' ? 'scheduled' : 'immediate',
          b.message,
          b.encoding === 'unicode' ? 'unicode' : 'gsm7',
          b.segments || 1,
          b.subscriptionId ?? -1,
          b.simLabel || 'Default SIM',
          b.scheduledAt ?? null,
          b.exactAlarmUsed ? 1 : 0,
          b.status || 'completed',
          b.createdAt,
          b.updatedAt,
        ]
      );
    }

    for (const r of payload.smsRecipients || []) {
      db.run(
        `INSERT OR IGNORE INTO sms_recipients
         (id, batch_id, customer_id, customer_name, phone_number, status, error_code, error_message, attempt_count, sent_at, delivered_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          r.id,
          r.batchId,
          r.customerId,
          r.customerName,
          r.phoneNumber,
          r.status || 'pending',
          r.errorCode || '',
          r.errorMessage || '',
          r.attemptCount || 0,
          r.sentAt ?? null,
          r.deliveredAt ?? null,
          r.updatedAt,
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

// =========================
// SMS Center Repository
// =========================

const DEFAULT_SMS_TEMPLATES: SmsTemplate[] = [
  {
    id: 'sms_tpl_ready_en',
    title: 'Clothes Ready (EN)',
    body: 'Dear Customer, your clothes are ready! Please visit our shop to collect them. Thank you for choosing us.',
    isBuiltIn: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'sms_tpl_ready_ur',
    title: 'کپڑے تیار ہیں (اردو)',
    body: 'محترم کسٹمر، آپ کے کپڑے تیار ہو چکے ہیں۔ براہ کرم دکان سے آ کر وصول کر لیں۔ شکریہ!',
    isBuiltIn: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'sms_tpl_trial_en',
    title: 'Fitting Reminder (EN)',
    body: 'Hello! Your garment is ready for trial/fitting at our tailoring shop. Please visit at your convenience.',
    isBuiltIn: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'sms_tpl_eid_en',
    title: 'Festival Booking Open (EN)',
    body: 'Season bookings are open! Visit our tailor shop early to submit your fabric and measurements before rush hours.',
    isBuiltIn: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

function mapSmsTemplateRow(r: Record<string, unknown>): SmsTemplate {
  return {
    id: String(r.id),
    title: String(r.title),
    body: String(r.body),
    isBuiltIn: Number(r.is_built_in) === 1,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function mapSmsBatchRow(r: Record<string, unknown>): SmsBatchRecord {
  return {
    id: String(r.id),
    mode: r.mode === 'scheduled' ? 'scheduled' : 'immediate',
    message: String(r.message),
    encoding: (r.encoding === 'unicode' ? 'unicode' : 'gsm7') as SmsEncoding,
    segments: Number(r.segments ?? 1),
    subscriptionId: Number(r.subscription_id ?? -1),
    simLabel: String(r.sim_label ?? 'Default SIM'),
    scheduledAt: r.scheduled_at ? String(r.scheduled_at) : null,
    exactAlarmUsed: Number(r.exact_alarm_used) === 1,
    status: String(r.status) as SmsBatchStatus,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function mapSmsRecipientRow(r: Record<string, unknown>): SmsRecipientRecord {
  return {
    id: String(r.id),
    batchId: String(r.batch_id),
    customerId: String(r.customer_id),
    customerName: String(r.customer_name),
    phoneNumber: String(r.phone_number),
    status: String(r.status) as SmsRecipientStatus,
    errorCode: String(r.error_code ?? ''),
    errorMessage: String(r.error_message ?? ''),
    attemptCount: Number(r.attempt_count ?? 0),
    sentAt: r.sent_at ? String(r.sent_at) : null,
    deliveredAt: r.delivered_at ? String(r.delivered_at) : null,
    updatedAt: String(r.updated_at),
    batchMessage: r.batch_message !== undefined ? String(r.batch_message) : undefined,
    batchMode: r.batch_mode !== undefined ? (r.batch_mode === 'scheduled' ? 'scheduled' : 'immediate') : undefined,
    batchScheduledAt: r.batch_scheduled_at ? String(r.batch_scheduled_at) : null,
    simLabel: r.sim_label !== undefined ? String(r.sim_label) : undefined,
  };
}

export async function ensureSmsTemplatesSeeded(): Promise<void> {
  const db = await getDatabase();
  const existing = queryAll<{ cnt: number }>(db, 'SELECT COUNT(*) as cnt FROM sms_templates');
  if ((existing[0]?.cnt ?? 0) === 0) {
    db.run('BEGIN TRANSACTION;');
    try {
      for (const tpl of DEFAULT_SMS_TEMPLATES) {
        db.run(
          `INSERT OR IGNORE INTO sms_templates (id, title, body, is_built_in, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [tpl.id, tpl.title, tpl.body, 1, tpl.createdAt, tpl.updatedAt]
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

export async function listSmsTemplates(): Promise<SmsTemplate[]> {
  await ensureSmsTemplatesSeeded();
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    'SELECT * FROM sms_templates ORDER BY is_built_in ASC, updated_at DESC'
  );
  return rows.map(mapSmsTemplateRow);
}

export async function saveSmsTemplate(title: string, body: string): Promise<SmsTemplate> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const tpl: SmsTemplate = {
    id: createId('smstpl'),
    title: title.trim() || 'Saved Template',
    body: body.trim(),
    isBuiltIn: false,
    createdAt: now,
    updatedAt: now,
  };
  db.run(
    `INSERT INTO sms_templates (id, title, body, is_built_in, created_at, updated_at)
     VALUES (?, ?, ?, 0, ?, ?)`,
    [tpl.id, tpl.title, tpl.body, tpl.createdAt, tpl.updatedAt]
  );
  await persistDatabase();
  return tpl;
}

export async function deleteSmsTemplate(id: string): Promise<void> {
  const db = await getDatabase();
  db.run('DELETE FROM sms_templates WHERE id = ? AND is_built_in = 0', [id]);
  await persistDatabase();
}

export async function createSmsBatchWithRecipients(input: {
  mode: 'immediate' | 'scheduled';
  message: string;
  encoding: SmsEncoding;
  segments: number;
  subscriptionId: number;
  simLabel: string;
  scheduledAt: string | null;
  exactAlarmUsed: boolean;
  recipients: Array<{
    customerId: string;
    customerName: string;
    phoneNumber: string;
  }>;
}): Promise<{ batch: SmsBatchRecord; recipients: SmsRecipientRecord[] }> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const batchId = createId('smsb');
  const initialBatchStatus: SmsBatchStatus = input.mode === 'scheduled' ? 'scheduled' : 'sending';
  const initialRecipientStatus: SmsRecipientStatus = input.mode === 'scheduled' ? 'pending' : 'sending';

  const batch: SmsBatchRecord = {
    id: batchId,
    mode: input.mode,
    message: input.message,
    encoding: input.encoding,
    segments: input.segments,
    subscriptionId: input.subscriptionId,
    simLabel: input.simLabel || 'Default SIM',
    scheduledAt: input.scheduledAt,
    exactAlarmUsed: input.exactAlarmUsed,
    status: initialBatchStatus,
    createdAt: now,
    updatedAt: now,
  };

  const recipients: SmsRecipientRecord[] = input.recipients.map((r) => ({
    id: createId('smsr'),
    batchId,
    customerId: r.customerId,
    customerName: r.customerName,
    phoneNumber: r.phoneNumber,
    status: initialRecipientStatus,
    errorCode: '',
    errorMessage: '',
    attemptCount: input.mode === 'scheduled' ? 0 : 1,
    sentAt: null,
    deliveredAt: null,
    updatedAt: now,
  }));

  db.run('BEGIN TRANSACTION;');
  try {
    db.run(
      `INSERT INTO sms_batches
       (id, mode, message, encoding, segments, subscription_id, sim_label, scheduled_at, exact_alarm_used, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        batch.id,
        batch.mode,
        batch.message,
        batch.encoding,
        batch.segments,
        batch.subscriptionId,
        batch.simLabel,
        batch.scheduledAt,
        batch.exactAlarmUsed ? 1 : 0,
        batch.status,
        batch.createdAt,
        batch.updatedAt,
      ]
    );
    for (const r of recipients) {
      db.run(
        `INSERT INTO sms_recipients
         (id, batch_id, customer_id, customer_name, phone_number, status, error_code, error_message, attempt_count, sent_at, delivered_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          r.id,
          r.batchId,
          r.customerId,
          r.customerName,
          r.phoneNumber,
          r.status,
          r.errorCode,
          r.errorMessage,
          r.attemptCount,
          r.sentAt,
          r.deliveredAt,
          r.updatedAt,
        ]
      );
    }
    db.run('COMMIT;');
  } catch (err) {
    db.run('ROLLBACK;');
    throw err;
  }

  await persistDatabase();
  return { batch, recipients };
}

function recomputeBatchStatusInternal(db: Awaited<ReturnType<typeof getDatabase>>, batchId: string): void {
  const bRows = queryAll<Record<string, unknown>>(db, 'SELECT status FROM sms_batches WHERE id = ?', [batchId]);
  if (!bRows[0]) return;
  const currentBatchStatus = String(bRows[0].status);
  if (currentBatchStatus === 'cancelled' || currentBatchStatus === 'missed') {
    return;
  }

  const rRows = queryAll<{ status: string }>(db, 'SELECT status FROM sms_recipients WHERE batch_id = ?', [batchId]);
  if (rRows.length === 0) return;

  const statuses = rRows.map((r) => r.status as SmsRecipientStatus);
  if (statuses.every((s) => s === 'pending') && currentBatchStatus === 'scheduled') {
    return;
  }
  if (statuses.some((s) => s === 'sending' || s === 'pending')) {
    db.run('UPDATE sms_batches SET status = ?, updated_at = ? WHERE id = ?', [
      'sending',
      new Date().toISOString(),
      batchId,
    ]);
    return;
  }

  const sentCount = statuses.filter((s) => s === 'sent_to_carrier' || s === 'delivered').length;
  const failedCount = statuses.filter((s) => s === 'failed').length;
  let nextStatus: SmsBatchStatus = 'completed';
  if (sentCount > 0 && failedCount > 0) {
    nextStatus = 'partial';
  } else if (sentCount === 0 && failedCount > 0) {
    nextStatus = 'failed';
  } else if (statuses.every((s) => s === 'cancelled')) {
    nextStatus = 'cancelled';
  }

  db.run('UPDATE sms_batches SET status = ?, updated_at = ? WHERE id = ?', [
    nextStatus,
    new Date().toISOString(),
    batchId,
  ]);
}

export async function updateSmsRecipientStatus(
  recipientId: string,
  status: SmsRecipientStatus,
  errorCode = '',
  errorMessage = '',
  eventTimestampIso?: string
): Promise<void> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM sms_recipients WHERE id = ?', [recipientId]);
  const existing = rows[0];
  if (!existing) return;

  const currentStatus = String(existing.status) as SmsRecipientStatus;
  // Guard: never downgrade a real delivery confirmation back to sent_to_carrier or pending
  if (currentStatus === 'delivered' && (status === 'sent_to_carrier' || status === 'sending' || status === 'pending')) {
    return;
  }

  const now = eventTimestampIso || new Date().toISOString();
  const sentAt =
    status === 'sent_to_carrier' || status === 'delivered'
      ? (existing.sent_at ? String(existing.sent_at) : now)
      : existing.sent_at
        ? String(existing.sent_at)
        : null;
  const deliveredAt =
    status === 'delivered'
      ? now
      : existing.delivered_at
        ? String(existing.delivered_at)
        : null;

  db.run(
    `UPDATE sms_recipients
     SET status = ?, error_code = ?, error_message = ?, sent_at = ?, delivered_at = ?, updated_at = ?
     WHERE id = ?`,
    [status, errorCode, errorMessage, sentAt, deliveredAt, now, recipientId]
  );
  recomputeBatchStatusInternal(db, String(existing.batch_id));
  await persistDatabase();
}

export async function listSmsRecipients(filterStatus: 'all' | 'sent' | 'failed' | 'scheduled' = 'all'): Promise<SmsRecipientRecord[]> {
  const db = await getDatabase();
  let whereClause = '';
  if (filterStatus === 'sent') {
    whereClause = "WHERE r.status IN ('sent_to_carrier', 'delivered')";
  } else if (filterStatus === 'failed') {
    whereClause = "WHERE r.status = 'failed'";
  } else if (filterStatus === 'scheduled') {
    whereClause = "WHERE b.status = 'scheduled' AND r.status = 'pending'";
  }

  const rows = queryAll<Record<string, unknown>>(
    db,
    `SELECT r.*, b.message as batch_message, b.mode as batch_mode, b.scheduled_at as batch_scheduled_at, b.sim_label as sim_label
     FROM sms_recipients r
     JOIN sms_batches b ON b.id = r.batch_id
     ${whereClause}
     ORDER BY r.updated_at DESC`
  );
  return rows.map(mapSmsRecipientRow);
}

export async function listSmsBatchRecipients(batchId: string): Promise<SmsRecipientRecord[]> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    `SELECT r.*, b.message as batch_message, b.mode as batch_mode, b.scheduled_at as batch_scheduled_at, b.sim_label as sim_label
     FROM sms_recipients r
     JOIN sms_batches b ON b.id = r.batch_id
     WHERE r.batch_id = ?
     ORDER BY r.customer_name ASC`,
    [batchId]
  );
  return rows.map(mapSmsRecipientRow);
}

export async function listScheduledSmsBatches(): Promise<
  Array<SmsBatchRecord & { recipients: SmsRecipientRecord[] }>
> {
  const db = await getDatabase();
  const batchRows = queryAll<Record<string, unknown>>(
    db,
    `SELECT * FROM sms_batches
     WHERE mode = 'scheduled'
     ORDER BY CASE WHEN status = 'scheduled' THEN 0 ELSE 1 END, scheduled_at ASC, updated_at DESC`
  );
  const batches = batchRows.map(mapSmsBatchRow);
  const results: Array<SmsBatchRecord & { recipients: SmsRecipientRecord[] }> = [];
  for (const b of batches) {
    const recRows = queryAll<Record<string, unknown>>(
      db,
      `SELECT r.*, b.message as batch_message, b.mode as batch_mode, b.scheduled_at as batch_scheduled_at, b.sim_label as sim_label
       FROM sms_recipients r
       JOIN sms_batches b ON b.id = r.batch_id
       WHERE r.batch_id = ?
       ORDER BY r.customer_name ASC`,
      [b.id]
    );
    results.push({ ...b, recipients: recRows.map(mapSmsRecipientRow) });
  }
  return results;
}

export async function updateScheduledSmsBatch(input: {
  batchId: string;
  message: string;
  encoding: SmsEncoding;
  segments: number;
  subscriptionId: number;
  simLabel: string;
  scheduledAt: string;
  exactAlarmUsed: boolean;
  recipients: Array<{
    customerId: string;
    customerName: string;
    phoneNumber: string;
  }>;
}): Promise<{ batch: SmsBatchRecord; recipients: SmsRecipientRecord[] } | null> {
  const db = await getDatabase();
  const existingRows = queryAll<Record<string, unknown>>(
    db,
    'SELECT * FROM sms_batches WHERE id = ? AND status = ?',
    [input.batchId, 'scheduled']
  );
  if (!existingRows[0]) return null;

  const now = new Date().toISOString();
  const recipients: SmsRecipientRecord[] = input.recipients.map((r) => ({
    id: createId('smsr'),
    batchId: input.batchId,
    customerId: r.customerId,
    customerName: r.customerName,
    phoneNumber: r.phoneNumber,
    status: 'pending',
    errorCode: '',
    errorMessage: '',
    attemptCount: 0,
    sentAt: null,
    deliveredAt: null,
    updatedAt: now,
  }));

  db.run('BEGIN TRANSACTION;');
  try {
    db.run(
      `UPDATE sms_batches
       SET message = ?, encoding = ?, segments = ?, subscription_id = ?, sim_label = ?, scheduled_at = ?, exact_alarm_used = ?, updated_at = ?
       WHERE id = ? AND status = 'scheduled'`,
      [
        input.message,
        input.encoding,
        input.segments,
        input.subscriptionId,
        input.simLabel,
        input.scheduledAt,
        input.exactAlarmUsed ? 1 : 0,
        now,
        input.batchId,
      ]
    );
    db.run('DELETE FROM sms_recipients WHERE batch_id = ?', [input.batchId]);
    for (const r of recipients) {
      db.run(
        `INSERT INTO sms_recipients
         (id, batch_id, customer_id, customer_name, phone_number, status, error_code, error_message, attempt_count, sent_at, delivered_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          r.id,
          r.batchId,
          r.customerId,
          r.customerName,
          r.phoneNumber,
          r.status,
          r.errorCode,
          r.errorMessage,
          r.attemptCount,
          r.sentAt,
          r.deliveredAt,
          r.updatedAt,
        ]
      );
    }
    db.run('COMMIT;');
  } catch (err) {
    db.run('ROLLBACK;');
    throw err;
  }

  await persistDatabase();
  const updatedBatchRows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM sms_batches WHERE id = ?', [
    input.batchId,
  ]);
  return {
    batch: mapSmsBatchRow(updatedBatchRows[0]),
    recipients,
  };
}

export async function cancelScheduledSmsBatchRecord(batchId: string): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  db.run('BEGIN TRANSACTION;');
  try {
    db.run(
      `UPDATE sms_batches SET status = 'cancelled', updated_at = ? WHERE id = ? AND status = 'scheduled'`,
      [now, batchId]
    );
    db.run(
      `UPDATE sms_recipients SET status = 'cancelled', updated_at = ? WHERE batch_id = ? AND status = 'pending'`,
      [now, batchId]
    );
    db.run('COMMIT;');
  } catch (err) {
    db.run('ROLLBACK;');
    throw err;
  }
  await persistDatabase();
}

/**
 * Transitions a failed recipient back to 'sending' ONLY if it is currently 'failed',
 * preventing accidental duplicate sends of already-sent or active recipients.
 */
export async function markSmsRecipientForRetry(recipientId: string): Promise<{
  recipient: SmsRecipientRecord;
  message: string;
  subscriptionId: number;
} | null> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    `SELECT r.*, b.message as batch_message, b.subscription_id as subscription_id
     FROM sms_recipients r
     JOIN sms_batches b ON b.id = r.batch_id
     WHERE r.id = ? AND r.status = 'failed'`,
    [recipientId]
  );
  const row = rows[0];
  if (!row) return null;

  const now = new Date().toISOString();
  const nextAttempts = Number(row.attempt_count ?? 0) + 1;
  db.run(
    `UPDATE sms_recipients
     SET status = 'sending', error_code = '', error_message = '', attempt_count = ?, updated_at = ?
     WHERE id = ? AND status = 'failed'`,
    [nextAttempts, now, recipientId]
  );
  db.run('UPDATE sms_batches SET status = ?, updated_at = ? WHERE id = ?', [
    'sending',
    now,
    String(row.batch_id),
  ]);
  await persistDatabase();

  const updated = mapSmsRecipientRow(row);
  updated.status = 'sending';
  updated.errorCode = '';
  updated.errorMessage = '';
  updated.attemptCount = nextAttempts;
  updated.updatedAt = now;

  return {
    recipient: updated,
    message: String(row.batch_message ?? ''),
    subscriptionId: Number(row.subscription_id ?? -1),
  };
}

export async function syncNativeSmsUpdatesToDb(syncPayload: NativeUpdateSyncResponse): Promise<boolean> {
  const updates = syncPayload?.updates ?? [];
  const batches = syncPayload?.batches ?? [];
  if (updates.length === 0 && batches.length === 0) return false;

  const db = await getDatabase();
  let changed = false;

  for (const b of batches) {
    const batchId = b.batchId;
    const nativeStatus = b.status;
    if (!batchId) continue;
    const bRows = queryAll<Record<string, unknown>>(db, 'SELECT status FROM sms_batches WHERE id = ?', [batchId]);
    if (!bRows[0]) continue;
    const dbStatus = String(bRows[0].status);

    if (nativeStatus === 'missed' && dbStatus !== 'missed') {
      const now = new Date().toISOString();
      db.run('UPDATE sms_batches SET status = ?, updated_at = ? WHERE id = ?', ['missed', now, batchId]);
      db.run(
        `UPDATE sms_recipients
         SET status = 'failed', error_code = 'SCHEDULE_MISSED', error_message = 'Scheduled window expired while phone was powered off.', updated_at = ?
         WHERE batch_id = ? AND status = 'pending'`,
        [now, batchId]
      );
      changed = true;
    } else if (nativeStatus === 'cancelled' && dbStatus === 'scheduled') {
      const now = new Date().toISOString();
      db.run('UPDATE sms_batches SET status = ?, updated_at = ? WHERE id = ?', ['cancelled', now, batchId]);
      db.run(
        `UPDATE sms_recipients SET status = 'cancelled', updated_at = ? WHERE batch_id = ? AND status = 'pending'`,
        [now, batchId]
      );
      changed = true;
    } else if ((nativeStatus === 'dispatching' || nativeStatus === 'dispatched') && dbStatus === 'scheduled') {
      const now = new Date().toISOString();
      db.run('UPDATE sms_batches SET status = ?, updated_at = ? WHERE id = ?', ['sending', now, batchId]);
      changed = true;
    }
  }

  for (const u of updates) {
    if (!u.recipientId) continue;
    const rRows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM sms_recipients WHERE id = ?', [u.recipientId]);
    const existing = rRows[0];
    if (!existing) continue;
    const currentStatus = String(existing.status) as SmsRecipientStatus;
    if (currentStatus === 'delivered' && (u.status === 'sent_to_carrier' || u.status === 'sending' || u.status === 'pending')) {
      continue;
    }
    const tsIso = u.timestamp ? new Date(u.timestamp).toISOString() : new Date().toISOString();
    const sentAt =
      u.status === 'sent_to_carrier' || u.status === 'delivered'
        ? (existing.sent_at ? String(existing.sent_at) : tsIso)
        : existing.sent_at
          ? String(existing.sent_at)
          : null;
    const deliveredAt =
      u.status === 'delivered' ? tsIso : existing.delivered_at ? String(existing.delivered_at) : null;

    db.run(
      `UPDATE sms_recipients
       SET status = ?, error_code = ?, error_message = ?, sent_at = ?, delivered_at = ?, updated_at = ?
       WHERE id = ?`,
      [u.status, u.errorCode || '', u.errorMessage || '', sentAt, deliveredAt, tsIso, u.recipientId]
    );
    recomputeBatchStatusInternal(db, String(existing.batch_id));
    changed = true;
  }

  if (changed) {
    await persistDatabase();
  }
  return changed;
}

