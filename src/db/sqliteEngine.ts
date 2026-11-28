import initSqlJs, { Database, SqlJsStatic } from 'sql.js';

const IDB_NAME = 'tailormate_offline_store';
const IDB_VERSION = 1;
const STORE_SQLITE = 'sqlite_binaries';
const STORE_PDF_BLOBS = 'pdf_blobs';
const SQLITE_KEY = 'tailormate_main_db';

let sqlModule: SqlJsStatic | null = null;
let dbInstance: Database | null = null;
let initPromise: Promise<Database> | null = null;

function openIndexedDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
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
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open local IndexedDB'));
  });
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

export async function persistDatabase(): Promise<void> {
  if (!dbInstance) return;
  const binary = dbInstance.export();
  await writeBinaryToIdb(STORE_SQLITE, SQLITE_KEY, binary);
}

export async function exportSqliteBytes(): Promise<Uint8Array> {
  const db = await getDatabase();
  return db.export();
}
