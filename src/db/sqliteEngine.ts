import initSqlJs, { Database, SqlJsStatic } from 'sql.js';

const IDB_NAME = 'tailormate_offline_store';
const IDB_VERSION = 1;
const STORE_SQLITE = 'sqlite_binaries';
const STORE_PDF_BLOBS = 'pdf_blobs';
const SQLITE_KEY = 'tailormate_main_db';

let sqlModule: SqlJsStatic | null = null;
let dbInstance: Database | null = null;
let initPromise: Promise<Database> | null = null;
let idbPromise: Promise<IDBDatabase> | null = null;

function openIndexedDb(): Promise<IDBDatabase> {
  if (idbPromise) return idbPromise;

  idbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_SQLITE)) {
        db.createObjectStore(STORE_SQLITE);
      }
      if (!db.objectStoreNames.contains(STORE_PDF_BLOBS)) {
        db.createObjectStore(STORE_PDF_BLOBS);
      }
    };
    request.onsuccess = () => {
      const idb = request.result;
      idb.onclose = () => {
        idbPromise = null;
      };
      idb.onversionchange = () => {
        idb.close();
        idbPromise = null;
      };
      resolve(idb);
    };
    request.onerror = () => {
      idbPromise = null;
      reject(request.error ?? new Error('Failed to open local IndexedDB'));
    };
  });

  return idbPromise;
}

async function readBinaryFromIdb(storeName: string, key: string): Promise<Uint8Array | null> {
  const idb = await openIndexedDb();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onsuccess = () => {
      const val = req.result;
      if (val instanceof Uint8Array) {
        resolve(val);
      } else if (val instanceof ArrayBuffer) {
        resolve(new Uint8Array(val));
      } else {
        resolve(null);
      }
    };
    req.onerror = () => reject(req.error ?? new Error('IndexedDB read failed'));
  });
}

async function writeBinaryToIdb(storeName: string, key: string, data: Uint8Array): Promise<void> {
  const idb = await openIndexedDb();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.put(data, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('IndexedDB write failed'));
  });
}

async function deleteFromIdb(storeName: string, key: string): Promise<void> {
  const idb = await openIndexedDb();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('IndexedDB delete failed'));
  });
}

export async function savePdfBlobLocal(pdfId: string, bytes: Uint8Array): Promise<void> {
  await writeBinaryToIdb(STORE_PDF_BLOBS, pdfId, bytes);
}

export async function loadPdfBlobLocal(pdfId: string): Promise<Uint8Array | null> {
  return readBinaryFromIdb(STORE_PDF_BLOBS, pdfId);
}

export async function deletePdfBlobLocal(pdfId: string): Promise<void> {
  await deleteFromIdb(STORE_PDF_BLOBS, pdfId);
}

function runMigrations(db: Database): void {
  db.run(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);

  const res = db.exec('SELECT MAX(version) as v FROM schema_migrations;');
  const currentVersion = res.length > 0 && res[0].values[0][0] !== null ? Number(res[0].values[0][0]) : 0;

  if (currentVersion < 1) {
    db.run(`
      CREATE TABLE IF NOT EXISTS shop_profile (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        shop_name TEXT NOT NULL DEFAULT '',
        owner_name TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL DEFAULT '',
        logo_data_url TEXT,
        pdf_tagline TEXT NOT NULL DEFAULT 'Premium Tailoring Service',
        language TEXT NOT NULL DEFAULT 'en',
        default_unit TEXT NOT NULL DEFAULT 'in',
        theme TEXT NOT NULL DEFAULT 'light',
        setup_completed INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        phone TEXT NOT NULL DEFAULT '',
        gender TEXT NOT NULL DEFAULT 'male',
        notes TEXT NOT NULL DEFAULT '',
        avatar_data_url TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(full_name);
      CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);

      CREATE TABLE IF NOT EXISTS garment_templates (
        id TEXT PRIMARY KEY,
        category TEXT NOT NULL,
        name_en TEXT NOT NULL,
        name_ur TEXT NOT NULL,
        image_key TEXT NOT NULL,
        fields_json TEXT NOT NULL,
        is_built_in INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS measurement_records (
        id TEXT PRIMARY KEY,
        group_id TEXT NOT NULL,
        version INTEGER NOT NULL DEFAULT 1,
        customer_id TEXT NOT NULL,
        template_id TEXT NOT NULL,
        garment_name_en TEXT NOT NULL,
        garment_name_ur TEXT NOT NULL,
        image_key TEXT NOT NULL,
        entry_unit TEXT NOT NULL DEFAULT 'in',
        items_json TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_measurements_customer ON measurement_records(customer_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_measurements_group ON measurement_records(group_id, version DESC);

      CREATE TABLE IF NOT EXISTS pdf_documents (
        id TEXT PRIMARY KEY,
        customer_id TEXT NOT NULL,
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL DEFAULT '',
        measurement_id TEXT NOT NULL,
        garment_name TEXT NOT NULL,
        file_name TEXT NOT NULL,
        file_size_bytes INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_pdfs_customer ON pdf_documents(customer_id, created_at DESC);
    `);

    const now = new Date().toISOString();
    db.run(
      `INSERT OR IGNORE INTO shop_profile (id, shop_name, owner_name, phone, address, pdf_tagline, language, default_unit, theme, setup_completed, created_at, updated_at)
       VALUES (1, '', '', '', '', 'Premium Tailoring Service', 'en', 'in', 'light', 0, ?, ?);`,
      [now, now]
    );
    db.run('INSERT INTO schema_migrations (version, applied_at) VALUES (1, ?);', [now]);
  }

  if (currentVersion < 2) {
    db.run(`
      CREATE TABLE IF NOT EXISTS sms_templates (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        is_built_in INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sms_batches (
        id TEXT PRIMARY KEY,
        mode TEXT NOT NULL DEFAULT 'immediate',
        message TEXT NOT NULL,
        encoding TEXT NOT NULL DEFAULT 'gsm7',
        segments INTEGER NOT NULL DEFAULT 1,
        subscription_id INTEGER NOT NULL DEFAULT -1,
        sim_label TEXT NOT NULL DEFAULT 'Default SIM',
        scheduled_at TEXT,
        exact_alarm_used INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'sending',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sms_batches_status ON sms_batches(status, scheduled_at);

      CREATE TABLE IF NOT EXISTS sms_recipients (
        id TEXT PRIMARY KEY,
        batch_id TEXT NOT NULL,
        customer_id TEXT NOT NULL,
        customer_name TEXT NOT NULL,
        phone_number TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        error_code TEXT NOT NULL DEFAULT '',
        error_message TEXT NOT NULL DEFAULT '',
        attempt_count INTEGER NOT NULL DEFAULT 0,
        sent_at TEXT,
        delivered_at TEXT,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (batch_id) REFERENCES sms_batches(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_sms_recipients_batch ON sms_recipients(batch_id, updated_at DESC);
      CREATE INDEX IF NOT EXISTS idx_sms_recipients_status ON sms_recipients(status, updated_at DESC);
    `);
    const nowV2 = new Date().toISOString();
    db.run('INSERT INTO schema_migrations (version, applied_at) VALUES (2, ?);', [nowV2]);
  }

  if (currentVersion < 3) {
    const shopColsRes = db.exec('PRAGMA table_info(shop_profile);');
    const shopColNames = new Set(
      (shopColsRes[0]?.values ?? []).map((row) => String(row[1] ?? ''))
    );
    if (!shopColNames.has('signature_data_url')) {
      db.run('ALTER TABLE shop_profile ADD COLUMN signature_data_url TEXT;');
    }

    const custColsRes = db.exec('PRAGMA table_info(customers);');
    const custColNames = new Set(
      (custColsRes[0]?.values ?? []).map((row) => String(row[1] ?? ''))
    );
    if (!custColNames.has('address')) {
      db.run("ALTER TABLE customers ADD COLUMN address TEXT NOT NULL DEFAULT '';");
    }

    const nowV3 = new Date().toISOString();
    db.run('INSERT INTO schema_migrations (version, applied_at) VALUES (3, ?);', [nowV3]);
  }

  if (currentVersion < 4) {
    const ensureColumn = (table: string, colName: string, definition: string) => {
      const cols = db.exec(`PRAGMA table_info(${table});`);
      const existingCols = new Set((cols[0]?.values ?? []).map((row) => String(row[1] ?? '')));
      if (!existingCols.has(colName)) {
        db.run(`ALTER TABLE ${table} ADD COLUMN ${colName} ${definition};`);
      }
    };

    ensureColumn('shop_profile', 'cloud_shop_id', "TEXT NOT NULL DEFAULT 'default_shop'");
    ensureColumn('shop_profile', 'sync_version', 'INTEGER NOT NULL DEFAULT 1');
    ensureColumn('shop_profile', 'sync_status', "TEXT NOT NULL DEFAULT 'local_only'");
    ensureColumn('shop_profile', 'updated_by_device', "TEXT NOT NULL DEFAULT ''");

    ensureColumn('customers', 'sync_version', 'INTEGER NOT NULL DEFAULT 1');
    ensureColumn('customers', 'sync_status', "TEXT NOT NULL DEFAULT 'local_only'");
    ensureColumn('customers', 'updated_by_device', "TEXT NOT NULL DEFAULT ''");
    ensureColumn('customers', 'deleted', 'INTEGER NOT NULL DEFAULT 0');
    ensureColumn('customers', 'deleted_at', 'TEXT');

    ensureColumn('measurement_records', 'sync_version', 'INTEGER NOT NULL DEFAULT 1');
    ensureColumn('measurement_records', 'sync_status', "TEXT NOT NULL DEFAULT 'local_only'");
    ensureColumn('measurement_records', 'updated_by_device', "TEXT NOT NULL DEFAULT ''");
    ensureColumn('measurement_records', 'deleted', 'INTEGER NOT NULL DEFAULT 0');
    ensureColumn('measurement_records', 'deleted_at', 'TEXT');

    ensureColumn('garment_templates', 'sync_version', 'INTEGER NOT NULL DEFAULT 1');
    ensureColumn('garment_templates', 'sync_status', "TEXT NOT NULL DEFAULT 'local_only'");
    ensureColumn('garment_templates', 'deleted', 'INTEGER NOT NULL DEFAULT 0');

    db.run(`
      CREATE TABLE IF NOT EXISTS cloud_account_state (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        uid TEXT,
        email TEXT,
        display_name TEXT,
        photo_url TEXT,
        cloud_sync_enabled INTEGER NOT NULL DEFAULT 0,
        initial_backup_authorized INTEGER NOT NULL DEFAULT 0,
        device_id TEXT NOT NULL,
        device_label TEXT NOT NULL,
        last_sync_at TEXT,
        last_backup_at TEXT,
        last_error TEXT
      );

      CREATE TABLE IF NOT EXISTS sync_outbox (
        id TEXT PRIMARY KEY,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        operation TEXT NOT NULL DEFAULT 'upsert',
        owner_uid TEXT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        last_error TEXT NOT NULL DEFAULT '',
        queued_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sync_outbox_owner ON sync_outbox(owner_uid, queued_at ASC);

      CREATE TABLE IF NOT EXISTS sync_conflicts (
        id TEXT PRIMARY KEY,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        title TEXT NOT NULL,
        local_json TEXT NOT NULL,
        cloud_json TEXT NOT NULL,
        local_updated_at TEXT NOT NULL,
        cloud_updated_at TEXT NOT NULL,
        resolved INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sync_conflicts_resolved ON sync_conflicts(resolved, created_at DESC);
    `);

    const randomDeviceId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `dev_${crypto.randomUUID().slice(0, 12)}`
        : `dev_${Date.now().toString(36)}`;
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const defaultDeviceLabel = /android/i.test(ua) ? 'Android Device' : 'Web Browser';

    db.run(
      `INSERT OR IGNORE INTO cloud_account_state
       (id, uid, email, display_name, photo_url, cloud_sync_enabled, initial_backup_authorized, device_id, device_label, last_sync_at, last_backup_at, last_error)
       VALUES (1, NULL, NULL, NULL, NULL, 0, 0, ?, ?, NULL, NULL, NULL);`,
      [randomDeviceId, defaultDeviceLabel]
    );

    const nowV4 = new Date().toISOString();
    db.run('INSERT INTO schema_migrations (version, applied_at) VALUES (4, ?);', [nowV4]);
  }

  if (currentVersion < 5) {
    db.run(`
      CREATE TABLE IF NOT EXISTS welcome_sms_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        enabled INTEGER NOT NULL DEFAULT 0,
        default_language TEXT NOT NULL DEFAULT 'en',
        template_en TEXT NOT NULL,
        template_ur TEXT NOT NULL,
        last_sent_at TEXT,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS welcome_sms_log (
        customer_id TEXT PRIMARY KEY,
        phone_number TEXT NOT NULL,
        language TEXT NOT NULL DEFAULT 'en',
        status TEXT NOT NULL,
        batch_id TEXT,
        recipient_id TEXT,
        error_code TEXT NOT NULL DEFAULT '',
        error_message TEXT NOT NULL DEFAULT '',
        consent_given INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_welcome_sms_log_status ON welcome_sms_log(status, updated_at DESC);

      CREATE TABLE IF NOT EXISTS bilingual_template_overrides (
        template_key TEXT PRIMARY KEY,
        body_en TEXT NOT NULL,
        body_ur TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);

    const nowV5 = new Date().toISOString();
    db.run('INSERT INTO schema_migrations (version, applied_at) VALUES (5, ?);', [nowV5]);
  }
}

export async function getDatabase(): Promise<Database> {
  if (dbInstance) return dbInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (!sqlModule) {
      sqlModule = await initSqlJs({
        locateFile: () => '/sql-wasm.wasm',
      });
    }

    let savedBytes: Uint8Array | null = null;
    try {
      savedBytes = await readBinaryFromIdb(STORE_SQLITE, SQLITE_KEY);
    } catch {
      savedBytes = null;
    }

    const db = savedBytes ? new sqlModule.Database(savedBytes) : new sqlModule.Database();
    runMigrations(db);
    dbInstance = db;
    await persistDatabase();
    return db;
  })();

  return initPromise;
}

let persistInFlight: Promise<void> | null = null;
let persistPending = false;

export async function persistDatabase(): Promise<void> {
  if (!dbInstance) return;
  if (persistInFlight) {
    persistPending = true;
    return persistInFlight;
  }

  persistInFlight = (async () => {
    do {
      persistPending = false;
      if (!dbInstance) break;
      const binary = dbInstance.export();
      await writeBinaryToIdb(STORE_SQLITE, SQLITE_KEY, binary);
    } while (persistPending);
  })().finally(() => {
    persistInFlight = null;
  });

  return persistInFlight;
}

export async function exportSqliteBytes(): Promise<Uint8Array> {
  const db = await getDatabase();
  return db.export();
}

const SAFETY_SNAPSHOT_KEY = 'tailormate_pre_sync_safety_json';

export async function saveSafetySnapshotJson(jsonText: string): Promise<void> {
  const bytes = new TextEncoder().encode(jsonText);
  await writeBinaryToIdb(STORE_SQLITE, SAFETY_SNAPSHOT_KEY, bytes);
}

export async function loadSafetySnapshotJson(): Promise<string | null> {
  const bytes = await readBinaryFromIdb(STORE_SQLITE, SAFETY_SNAPSHOT_KEY);
  if (!bytes) return null;
  return new TextDecoder().decode(bytes);
}

