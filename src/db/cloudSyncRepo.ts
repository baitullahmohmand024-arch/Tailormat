import {
  CloudAccountState,
  Customer,
  GarmentTemplate,
  Language,
  MeasurementItem,
  MeasurementRecord,
  MeasurementUnit,
  RecordSyncStatus,
  ShopProfile,
  SyncConflict,
  SyncOutboxItem,
  TemplateField,
  ThemeMode,
} from '../types/models';
import { getDatabase, persistDatabase } from './sqliteEngine';

function queryAll<T>(
  db: Awaited<ReturnType<typeof getDatabase>>,
  sql: string,
  params: unknown[] = []
): T[] {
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

function makeDeviceFallbackId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `dev_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `dev_${Date.now().toString(36)}`;
}

export async function getCloudAccountState(): Promise<CloudAccountState> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    'SELECT * FROM cloud_account_state WHERE id = 1'
  );
  const r = rows[0];
  if (!r) {
    const devId = makeDeviceFallbackId();
    const label =
      typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent)
        ? 'Android Device'
        : 'Web Browser';
    db.run(
      `INSERT OR IGNORE INTO cloud_account_state
       (id, uid, email, display_name, photo_url, cloud_sync_enabled, initial_backup_authorized, device_id, device_label, last_sync_at, last_backup_at, last_error)
       VALUES (1, NULL, NULL, NULL, NULL, 0, 0, ?, ?, NULL, NULL, NULL)`,
      [devId, label]
    );
    await persistDatabase();
    return {
      uid: null,
      email: null,
      displayName: null,
      photoUrl: null,
      cloudSyncEnabled: false,
      initialBackupAuthorized: false,
      deviceId: devId,
      deviceLabel: label,
      lastSyncAt: null,
      lastBackupAt: null,
      lastError: null,
    };
  }

  return {
    uid: r.uid ? String(r.uid) : null,
    email: r.email ? String(r.email) : null,
    displayName: r.display_name ? String(r.display_name) : null,
    photoUrl: r.photo_url ? String(r.photo_url) : null,
    cloudSyncEnabled: Number(r.cloud_sync_enabled ?? 0) === 1,
    initialBackupAuthorized: Number(r.initial_backup_authorized ?? 0) === 1,
    deviceId: String(r.device_id || makeDeviceFallbackId()),
    deviceLabel: String(r.device_label || 'TailorMate Device'),
    lastSyncAt: r.last_sync_at ? String(r.last_sync_at) : null,
    lastBackupAt: r.last_backup_at ? String(r.last_backup_at) : null,
    lastError: r.last_error ? String(r.last_error) : null,
  };
}

export async function saveCloudAccountState(
  patch: Partial<CloudAccountState>
): Promise<CloudAccountState> {
  const db = await getDatabase();
  const current = await getCloudAccountState();
  const next: CloudAccountState = {
    ...current,
    ...patch,
  };
  db.run(
    `UPDATE cloud_account_state
     SET uid = ?, email = ?, display_name = ?, photo_url = ?, cloud_sync_enabled = ?,
         initial_backup_authorized = ?, device_id = ?, device_label = ?, last_sync_at = ?,
         last_backup_at = ?, last_error = ?
     WHERE id = 1`,
    [
      next.uid,
      next.email,
      next.displayName,
      next.photoUrl,
      next.cloudSyncEnabled ? 1 : 0,
      next.initialBackupAuthorized ? 1 : 0,
      next.deviceId,
      next.deviceLabel,
      next.lastSyncAt,
      next.lastBackupAt,
      next.lastError,
    ]
  );
  await persistDatabase();
  return next;
}

export async function enqueueSyncChange(
  entityType: SyncOutboxItem['entityType'],
  entityId: string,
  operation: SyncOutboxItem['operation'],
  ownerUid: string
): Promise<void> {
  if (!ownerUid) return;
  const db = await getDatabase();
  const now = new Date().toISOString();
  const existing = queryAll<{ id: string }>(
    db,
    'SELECT id FROM sync_outbox WHERE entity_type = ? AND entity_id = ? AND owner_uid = ?',
    [entityType, entityId, ownerUid]
  );

  if (existing.length > 0) {
    db.run(
      'UPDATE sync_outbox SET operation = ?, last_error = ?, updated_at = ? WHERE id = ?',
      [operation, '', now, existing[0].id]
    );
  } else {
    const id = `out_${entityType}_${entityId}_${Date.now().toString(36)}`;
    db.run(
      `INSERT INTO sync_outbox (id, entity_type, entity_id, operation, owner_uid, attempts, last_error, queued_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 0, '', ?, ?)`,
      [id, entityType, entityId, operation, ownerUid, now, now]
    );
  }
  await persistDatabase();
}

export async function listPendingOutbox(ownerUid: string): Promise<SyncOutboxItem[]> {
  if (!ownerUid) return [];
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    'SELECT * FROM sync_outbox WHERE owner_uid = ? ORDER BY queued_at ASC',
    [ownerUid]
  );
  return rows.map((r) => ({
    id: String(r.id),
    entityType: String(r.entity_type) as SyncOutboxItem['entityType'],
    entityId: String(r.entity_id),
    operation: (r.operation === 'delete' ? 'delete' : 'upsert') as SyncOutboxItem['operation'],
    ownerUid: String(r.owner_uid),
    attempts: Number(r.attempts ?? 0),
    lastError: String(r.last_error ?? ''),
    queuedAt: String(r.queued_at),
    updatedAt: String(r.updated_at),
  }));
}

export async function markOutboxAttemptError(id: string, errMsg: string): Promise<void> {
  const db = await getDatabase();
  db.run(
    'UPDATE sync_outbox SET attempts = attempts + 1, last_error = ?, updated_at = ? WHERE id = ?',
    [errMsg.slice(0, 400), new Date().toISOString(), id]
  );
  await persistDatabase();
}

export async function removeOutboxItems(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDatabase();
  db.run('BEGIN TRANSACTION;');
  try {
    for (const id of ids) {
      db.run('DELETE FROM sync_outbox WHERE id = ?', [id]);
    }
    db.run('COMMIT;');
  } catch (err) {
    db.run('ROLLBACK;');
    throw err;
  }
  await persistDatabase();
}

export async function clearOutboxForUser(ownerUid: string): Promise<void> {
  const db = await getDatabase();
  db.run('DELETE FROM sync_outbox WHERE owner_uid = ?', [ownerUid]);
  await persistDatabase();
}

export async function queueAllActiveLocalRecordsForUpload(ownerUid: string): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const custRows = queryAll<{ id: string }>(
    db,
    'SELECT id FROM customers WHERE COALESCE(deleted, 0) = 0'
  );
  const measRows = queryAll<{ id: string }>(
    db,
    'SELECT id FROM measurement_records WHERE COALESCE(deleted, 0) = 0'
  );
  const tplRows = queryAll<{ id: string }>(
    db,
    'SELECT id FROM garment_templates WHERE COALESCE(deleted, 0) = 0 AND is_built_in = 0'
  );

  db.run('BEGIN TRANSACTION;');
  try {
    db.run(
      `INSERT OR REPLACE INTO sync_outbox (id, entity_type, entity_id, operation, owner_uid, attempts, last_error, queued_at, updated_at)
       VALUES ('out_shop_default', 'shop', 'default_shop', 'upsert', ?, 0, '', ?, ?)`,
      [ownerUid, now, now]
    );
    db.run("UPDATE shop_profile SET sync_status = 'pending_upload' WHERE id = 1");

    for (const c of custRows) {
      db.run(
        `INSERT OR REPLACE INTO sync_outbox (id, entity_type, entity_id, operation, owner_uid, attempts, last_error, queued_at, updated_at)
         VALUES (?, 'customer', ?, 'upsert', ?, 0, '', ?, ?)`,
        [`out_cust_${c.id}`, c.id, ownerUid, now, now]
      );
    }
    db.run(
      "UPDATE customers SET sync_status = 'pending_upload' WHERE COALESCE(deleted, 0) = 0"
    );

    for (const m of measRows) {
      db.run(
        `INSERT OR REPLACE INTO sync_outbox (id, entity_type, entity_id, operation, owner_uid, attempts, last_error, queued_at, updated_at)
         VALUES (?, 'measurement', ?, 'upsert', ?, 0, '', ?, ?)`,
        [`out_meas_${m.id}`, m.id, ownerUid, now, now]
      );
    }
    db.run(
      "UPDATE measurement_records SET sync_status = 'pending_upload' WHERE COALESCE(deleted, 0) = 0"
    );

    for (const t of tplRows) {
      db.run(
        `INSERT OR REPLACE INTO sync_outbox (id, entity_type, entity_id, operation, owner_uid, attempts, last_error, queued_at, updated_at)
         VALUES (?, 'preference', ?, 'upsert', ?, 0, '', ?, ?)`,
        [`out_pref_${t.id}`, t.id, ownerUid, now, now]
      );
    }
    db.run('COMMIT;');
  } catch (err) {
    db.run('ROLLBACK;');
    throw err;
  }
  await persistDatabase();
}

export async function listSyncConflicts(includeResolved = false): Promise<SyncConflict[]> {
  const db = await getDatabase();
  const rows = queryAll<Record<string, unknown>>(
    db,
    includeResolved
      ? 'SELECT * FROM sync_conflicts ORDER BY created_at DESC'
      : 'SELECT * FROM sync_conflicts WHERE resolved = 0 ORDER BY created_at DESC'
  );
  return rows.map((r) => ({
    id: String(r.id),
    entityType: String(r.entity_type) as SyncConflict['entityType'],
    entityId: String(r.entity_id),
    title: String(r.title),
    localJson: String(r.local_json),
    cloudJson: String(r.cloud_json),
    localUpdatedAt: String(r.local_updated_at),
    cloudUpdatedAt: String(r.cloud_updated_at),
    resolved: Number(r.resolved ?? 0) === 1,
    createdAt: String(r.created_at),
  }));
}

export async function saveSyncConflict(conflict: Omit<SyncConflict, 'id' | 'resolved' | 'createdAt'>): Promise<void> {
  const db = await getDatabase();
  const existing = queryAll<{ id: string }>(
    db,
    'SELECT id FROM sync_conflicts WHERE entity_type = ? AND entity_id = ? AND resolved = 0',
    [conflict.entityType, conflict.entityId]
  );
  const now = new Date().toISOString();
  if (existing.length > 0) {
    db.run(
      `UPDATE sync_conflicts
       SET title = ?, local_json = ?, cloud_json = ?, local_updated_at = ?, cloud_updated_at = ?
       WHERE id = ?`,
      [
        conflict.title,
        conflict.localJson,
        conflict.cloudJson,
        conflict.localUpdatedAt,
        conflict.cloudUpdatedAt,
        existing[0].id,
      ]
    );
  } else {
    const id = `conf_${conflict.entityType}_${conflict.entityId}_${Date.now().toString(36)}`;
    db.run(
      `INSERT INTO sync_conflicts
       (id, entity_type, entity_id, title, local_json, cloud_json, local_updated_at, cloud_updated_at, resolved, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
      [
        id,
        conflict.entityType,
        conflict.entityId,
        conflict.title,
        conflict.localJson,
        conflict.cloudJson,
        conflict.localUpdatedAt,
        conflict.cloudUpdatedAt,
        now,
      ]
    );
  }
  await persistDatabase();
}

export async function markConflictResolved(conflictId: string): Promise<void> {
  const db = await getDatabase();
  db.run('UPDATE sync_conflicts SET resolved = 1 WHERE id = ?', [conflictId]);
  await persistDatabase();
}

export async function getLocalSyncSnapshot(): Promise<{
  shop: ShopProfile;
  customers: Customer[];
  measurements: MeasurementRecord[];
  templates: GarmentTemplate[];
}> {
  const db = await getDatabase();
  const sRow = queryAll<Record<string, unknown>>(db, 'SELECT * FROM shop_profile WHERE id = 1')[0];
  const now = new Date().toISOString();

  const shop: ShopProfile = sRow
    ? {
        id: 1,
        shopName: String(sRow.shop_name ?? ''),
        ownerName: String(sRow.owner_name ?? ''),
        phone: String(sRow.phone ?? ''),
        address: String(sRow.address ?? ''),
        logoDataUrl: sRow.logo_data_url ? String(sRow.logo_data_url) : null,
        signatureDataUrl: sRow.signature_data_url ? String(sRow.signature_data_url) : null,
        pdfTagline: String(sRow.pdf_tagline ?? 'Premium Tailoring Service'),
        language: (sRow.language === 'ur' ? 'ur' : 'en') as Language,
        defaultUnit: (sRow.default_unit === 'cm' ? 'cm' : 'in') as MeasurementUnit,
        theme: (sRow.theme === 'dark' || sRow.theme === 'system' ? sRow.theme : 'light') as ThemeMode,
        setupCompleted: Number(sRow.setup_completed) === 1,
        createdAt: String(sRow.created_at),
        updatedAt: String(sRow.updated_at),
        cloudShopId: String(sRow.cloud_shop_id ?? 'default_shop'),
        syncVersion: Number(sRow.sync_version ?? 1),
        syncStatus: String(sRow.sync_status ?? 'local_only') as RecordSyncStatus,
        updatedByDevice: String(sRow.updated_by_device ?? ''),
      }
    : {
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
        cloudShopId: 'default_shop',
        syncVersion: 1,
        syncStatus: 'local_only',
        updatedByDevice: '',
      };

  const cRows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM customers');
  const customers: Customer[] = cRows.map((r) => ({
    id: String(r.id),
    fullName: String(r.full_name),
    phone: String(r.phone ?? ''),
    address: String(r.address ?? ''),
    gender: (r.gender === 'female' ? 'female' : 'male') as Customer['gender'],
    notes: String(r.notes ?? ''),
    avatarDataUrl: r.avatar_data_url ? String(r.avatar_data_url) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    syncVersion: Number(r.sync_version ?? 1),
    syncStatus: String(r.sync_status ?? 'local_only') as RecordSyncStatus,
    updatedByDevice: String(r.updated_by_device ?? ''),
    deleted: Number(r.deleted ?? 0) === 1,
    deletedAt: r.deleted_at ? String(r.deleted_at) : null,
  }));

  const mRows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM measurement_records');
  const measurements: MeasurementRecord[] = mRows.map((r) => ({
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
    syncStatus: String(r.sync_status ?? 'local_only') as RecordSyncStatus,
    updatedByDevice: String(r.updated_by_device ?? ''),
    deleted: Number(r.deleted ?? 0) === 1,
    deletedAt: r.deleted_at ? String(r.deleted_at) : null,
  }));

  const tRows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM garment_templates');
  const templates: GarmentTemplate[] = tRows.map((r) => ({
    id: String(r.id),
    category: (r.category === 'women' ? 'women' : 'men') as 'men' | 'women',
    nameEn: String(r.name_en),
    nameUr: String(r.name_ur),
    imageKey: String(r.image_key) as GarmentTemplate['imageKey'],
    fields: JSON.parse(String(r.fields_json)) as TemplateField[],
    isBuiltIn: Number(r.is_built_in) === 1,
    updatedAt: String(r.updated_at),
    syncVersion: Number(r.sync_version ?? 1),
    syncStatus: String(r.sync_status ?? 'local_only') as RecordSyncStatus,
    deleted: Number(r.deleted ?? 0) === 1,
  }));

  return { shop, customers, measurements, templates };
}

export async function applyCloudShopToLocal(cloudShop: ShopProfile): Promise<void> {
  const db = await getDatabase();
  db.run(
    `UPDATE shop_profile
     SET shop_name = ?, owner_name = ?, phone = ?, address = ?, logo_data_url = ?, signature_data_url = ?,
         pdf_tagline = ?, language = ?, default_unit = ?, theme = ?, setup_completed = ?,
         cloud_shop_id = ?, sync_version = ?, sync_status = 'synced', updated_by_device = ?, updated_at = ?
     WHERE id = 1`,
    [
      cloudShop.shopName || '',
      cloudShop.ownerName || '',
      cloudShop.phone || '',
      cloudShop.address || '',
      cloudShop.logoDataUrl ?? null,
      cloudShop.signatureDataUrl ?? null,
      cloudShop.pdfTagline || 'Premium Tailoring Service',
      cloudShop.language === 'ur' ? 'ur' : 'en',
      cloudShop.defaultUnit === 'cm' ? 'cm' : 'in',
      cloudShop.theme === 'dark' || cloudShop.theme === 'system' ? cloudShop.theme : 'light',
      cloudShop.setupCompleted ? 1 : 0,
      cloudShop.cloudShopId || 'default_shop',
      cloudShop.syncVersion ?? 1,
      cloudShop.updatedByDevice ?? '',
      cloudShop.updatedAt || new Date().toISOString(),
    ]
  );
  await persistDatabase();
}

export async function applyCloudCustomerToLocal(c: Customer): Promise<void> {
  const db = await getDatabase();
  db.run(
    `INSERT OR REPLACE INTO customers
     (id, full_name, phone, address, gender, notes, avatar_data_url, created_at, updated_at, sync_version, sync_status, updated_by_device, deleted, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', ?, ?, ?)`,
    [
      c.id,
      c.fullName,
      c.phone || '',
      c.address || '',
      c.gender === 'female' ? 'female' : 'male',
      c.notes || '',
      c.avatarDataUrl ?? null,
      c.createdAt,
      c.updatedAt,
      c.syncVersion ?? 1,
      c.updatedByDevice ?? '',
      c.deleted ? 1 : 0,
      c.deletedAt ?? null,
    ]
  );
  await persistDatabase();
}

export async function applyCloudMeasurementToLocal(m: MeasurementRecord): Promise<void> {
  const db = await getDatabase();
  db.run(
    `INSERT OR REPLACE INTO measurement_records
     (id, group_id, version, customer_id, template_id, garment_name_en, garment_name_ur, image_key, entry_unit, items_json, notes, created_at, updated_at, sync_version, sync_status, updated_by_device, deleted, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', ?, ?, ?)`,
    [
      m.id,
      m.groupId,
      m.version,
      m.customerId,
      m.templateId,
      m.garmentNameEn,
      m.garmentNameUr,
      m.imageKey,
      m.entryUnit === 'cm' ? 'cm' : 'in',
      JSON.stringify(m.items),
      m.notes || '',
      m.createdAt,
      m.updatedAt,
      m.syncVersion ?? 1,
      m.updatedByDevice ?? '',
      m.deleted ? 1 : 0,
      m.deletedAt ?? null,
    ]
  );
  await persistDatabase();
}

export async function applyCloudTemplateToLocal(tpl: GarmentTemplate): Promise<void> {
  const db = await getDatabase();
  db.run(
    `INSERT OR REPLACE INTO garment_templates
     (id, category, name_en, name_ur, image_key, fields_json, is_built_in, updated_at, sync_version, sync_status, deleted)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', ?)`,
    [
      tpl.id,
      tpl.category === 'women' ? 'women' : 'men',
      tpl.nameEn,
      tpl.nameUr,
      tpl.imageKey,
      JSON.stringify(tpl.fields),
      tpl.isBuiltIn ? 1 : 0,
      tpl.updatedAt || new Date().toISOString(),
      tpl.syncVersion ?? 1,
      tpl.deleted ? 1 : 0,
    ]
  );
  await persistDatabase();
}

export async function markEntitySyncStatus(
  entityType: 'shop' | 'customer' | 'measurement' | 'preference',
  entityId: string,
  status: RecordSyncStatus
): Promise<void> {
  const db = await getDatabase();
  if (entityType === 'shop') {
    db.run('UPDATE shop_profile SET sync_status = ? WHERE id = 1', [status]);
  } else if (entityType === 'customer') {
    db.run('UPDATE customers SET sync_status = ? WHERE id = ?', [status, entityId]);
  } else if (entityType === 'measurement') {
    db.run('UPDATE measurement_records SET sync_status = ? WHERE id = ?', [status, entityId]);
  } else if (entityType === 'preference') {
    db.run('UPDATE garment_templates SET sync_status = ? WHERE id = ?', [status, entityId]);
  }
  await persistDatabase();
}
