import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  applyCloudCustomerToLocal,
  applyCloudMeasurementToLocal,
  applyCloudShopToLocal,
  applyCloudTemplateToLocal,
  clearOutboxForUser,
  getCloudAccountState,
  getLocalSyncSnapshot,
  listPendingOutbox,
  markConflictResolved,
  markEntitySyncStatus,
  markOutboxAttemptError,
  queueAllActiveLocalRecordsForUpload,
  removeOutboxItems,
  saveCloudAccountState,
  saveSyncConflict,
} from '../db/cloudSyncRepo';
import { exportFullBackup, saveMeasurementVersion } from '../db/repository';
import { saveSafetySnapshotJson } from '../db/sqliteEngine';
import {
  CloudAccountState,
  CloudInspectSummary,
  Customer,
  GarmentTemplate,
  MeasurementRecord,
  ShopProfile,
  SyncConflict,
} from '../types/models';
import { AuthUserIdentity } from './firebaseAuthService';
import { db, handleFirestoreError, OperationType } from './firebaseClient';

const DEFAULT_SHOP_ID = 'default_shop';
const MAX_DATA_URL_LEN = 340000;

const VALID_IMAGE_KEYS = new Set<GarmentTemplate['imageKey']>([
  'suit',
  'shalwar_kameez',
  'shirt',
  'trousers',
  'waistcoat',
  'women_shalwar',
  'women_shirt',
  'women_trousers',
  'custom',
]);

function clampStr(val: string | null | undefined, max: number): string {
  return String(val ?? '').slice(0, max);
}

function clampOptionalDataUrl(val: string | null | undefined): string | null {
  if (!val) return null;
  if (val.length > MAX_DATA_URL_LEN) {
    return null;
  }
  return val;
}

function clampIso(val: string | null | undefined): string {
  return clampStr(val || new Date().toISOString(), 64);
}

function positiveInt(val: number | undefined, fallback = 1): number {
  const n = Math.trunc(Number(val ?? fallback));
  return Number.isFinite(n) && n >= 1 ? n : fallback;
}

function normalizeImageKey(key: string | undefined): GarmentTemplate['imageKey'] {
  if (key && VALID_IMAGE_KEYS.has(key as GarmentTemplate['imageKey'])) {
    return key as GarmentTemplate['imageKey'];
  }
  return 'custom';
}

function isOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}

async function createLocalSafetySnapshot(): Promise<void> {
  try {
    const payload = await exportFullBackup();
    await saveSafetySnapshotJson(JSON.stringify(payload));
  } catch {
    // Non-blocking safeguard
  }
}

function userDocRef(uid: string) {
  return doc(db, 'users', uid);
}

function shopDocRef(uid: string, shopId = DEFAULT_SHOP_ID) {
  return doc(db, 'users', uid, 'shops', shopId);
}

function customerDocRef(uid: string, customerId: string, shopId = DEFAULT_SHOP_ID) {
  return doc(db, 'users', uid, 'shops', shopId, 'customers', customerId);
}

function measurementDocRef(uid: string, measurementId: string, shopId = DEFAULT_SHOP_ID) {
  return doc(db, 'users', uid, 'shops', shopId, 'measurements', measurementId);
}

function preferenceDocRef(uid: string, preferenceId: string, shopId = DEFAULT_SHOP_ID) {
  return doc(db, 'users', uid, 'shops', shopId, 'preferences', preferenceId);
}

export async function ensureCloudUserProfile(
  user: AuthUserIdentity,
  account: CloudAccountState
): Promise<void> {
  const ref = userDocRef(user.uid);
  const path = `users/${user.uid}`;
  const now = new Date().toISOString();

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: clampStr(user.displayName, 160),
        email: clampStr(user.email || `${user.uid}@tailormate.local`, 254),
        photoUrl: clampStr(user.photoUrl, 1024) || null,
        deviceId: clampStr(account.deviceId, 128),
        deviceLabel: clampStr(account.deviceLabel, 128),
        syncEnabled: Boolean(account.cloudSyncEnabled),
        lastBackupAt: account.lastBackupAt ? clampIso(account.lastBackupAt) : null,
        createdAt: now,
        updatedAt: now,
        serverCreatedAt: serverTimestamp(),
        serverUpdatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: clampStr(user.displayName, 160),
        email: clampStr(user.email || `${user.uid}@tailormate.local`, 254),
        photoUrl: clampStr(user.photoUrl, 1024) || null,
        deviceId: clampStr(account.deviceId, 128),
        deviceLabel: clampStr(account.deviceLabel, 128),
        syncEnabled: Boolean(account.cloudSyncEnabled),
        lastBackupAt: account.lastBackupAt ? clampIso(account.lastBackupAt) : null,
        updatedAt: now,
        serverUpdatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

async function upsertShopToCloud(
  user: AuthUserIdentity,
  shop: ShopProfile,
  deviceId: string
): Promise<void> {
  const shopId = shop.cloudShopId || DEFAULT_SHOP_ID;
  const ref = shopDocRef(user.uid, shopId);
  const path = `users/${user.uid}/shops/${shopId}`;
  const now = new Date().toISOString();

  try {
    const snap = await getDoc(ref);
    const updateBody = {
      shopName: clampStr(shop.shopName, 160),
      ownerName: clampStr(shop.ownerName, 160),
      phone: clampStr(shop.phone, 40),
      address: clampStr(shop.address, 300),
      logoDataUrl: clampOptionalDataUrl(shop.logoDataUrl),
      signatureDataUrl: clampOptionalDataUrl(shop.signatureDataUrl),
      pdfTagline: clampStr(shop.pdfTagline || 'Premium Tailoring Service', 200),
      language: shop.language === 'ur' ? 'ur' : 'en',
      defaultUnit: shop.defaultUnit === 'cm' ? 'cm' : 'in',
      theme:
        shop.theme === 'dark' ||
        (shop.theme === 'system' &&
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-color-scheme: dark)').matches)
          ? 'dark'
          : 'light',
      setupCompleted: Boolean(shop.setupCompleted),
      syncVersion: positiveInt(shop.syncVersion, 1),
      updatedByDevice: clampStr(shop.updatedByDevice || deviceId, 128),
      deleted: false,
      updatedAt: clampIso(shop.updatedAt || now),
      serverUpdatedAt: serverTimestamp(),
    };

    if (!snap.exists()) {
      await setDoc(ref, {
        id: shopId,
        ownerUid: user.uid,
        ...updateBody,
        createdAt: clampIso(shop.createdAt || now),
        serverCreatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, updateBody);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

async function upsertCustomerToCloud(
  user: AuthUserIdentity,
  c: Customer,
  deviceId: string,
  shopId = DEFAULT_SHOP_ID
): Promise<void> {
  const ref = customerDocRef(user.uid, c.id, shopId);
  const path = `users/${user.uid}/shops/${shopId}/customers/${c.id}`;
  const now = new Date().toISOString();

  try {
    const snap = await getDoc(ref);
    const updateBody = {
      fullName: clampStr(c.fullName.trim() || 'Tailor Customer', 160),
      phone: clampStr(c.phone, 40),
      address: clampStr(c.address, 300),
      gender: c.gender === 'female' ? 'female' : 'male',
      notes: clampStr(c.notes, 2000),
      avatarDataUrl: clampOptionalDataUrl(c.avatarDataUrl),
      syncVersion: positiveInt(c.syncVersion, 1),
      updatedByDevice: clampStr(c.updatedByDevice || deviceId, 128),
      deleted: Boolean(c.deleted),
      deletedAt: c.deletedAt ? clampIso(c.deletedAt) : null,
      updatedAt: clampIso(c.updatedAt || now),
      serverUpdatedAt: serverTimestamp(),
    };

    if (!snap.exists()) {
      await setDoc(ref, {
        id: c.id,
        ownerUid: user.uid,
        shopId,
        ...updateBody,
        createdAt: clampIso(c.createdAt || now),
        serverCreatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, updateBody);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

async function upsertMeasurementToCloud(
  user: AuthUserIdentity,
  m: MeasurementRecord,
  deviceId: string,
  shopId = DEFAULT_SHOP_ID
): Promise<void> {
  const ref = measurementDocRef(user.uid, m.id, shopId);
  const path = `users/${user.uid}/shops/${shopId}/measurements/${m.id}`;
  const now = new Date().toISOString();

  const sanitizedItems = (Array.isArray(m.items) ? m.items : []).slice(0, 80).map((it) => ({
    key: clampStr(it.key, 64),
    labelEn: clampStr(it.labelEn, 120),
    labelUr: clampStr(it.labelUr, 120),
    valueInInches: Number.isFinite(Number(it.valueInInches)) ? Number(it.valueInInches) : 0,
    ...(it.isCustom !== undefined ? { isCustom: Boolean(it.isCustom) } : {}),
    ...(it.zone ? { zone: it.zone } : {}),
  }));

  try {
    const snap = await getDoc(ref);
    const updateBody = {
      groupId: clampStr(m.groupId || m.id, 128),
      version: positiveInt(m.version, 1),
      templateId: clampStr(m.templateId || 'custom', 128),
      garmentNameEn: clampStr(m.garmentNameEn, 120),
      garmentNameUr: clampStr(m.garmentNameUr, 120),
      imageKey: normalizeImageKey(m.imageKey),
      entryUnit: m.entryUnit === 'cm' ? 'cm' : 'in',
      items: sanitizedItems,
      notes: clampStr(m.notes, 2000),
      syncVersion: positiveInt(m.syncVersion, 1),
      updatedByDevice: clampStr(m.updatedByDevice || deviceId, 128),
      deleted: Boolean(m.deleted),
      deletedAt: m.deletedAt ? clampIso(m.deletedAt) : null,
      updatedAt: clampIso(m.updatedAt || now),
      serverUpdatedAt: serverTimestamp(),
    };

    if (!snap.exists()) {
      await setDoc(ref, {
        id: m.id,
        ownerUid: user.uid,
        shopId,
        customerId: m.customerId,
        ...updateBody,
        createdAt: clampIso(m.createdAt || now),
        serverCreatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, updateBody);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

async function upsertTemplatePreferenceToCloud(
  user: AuthUserIdentity,
  tpl: GarmentTemplate,
  deviceId: string,
  shopId = DEFAULT_SHOP_ID
): Promise<void> {
  const ref = preferenceDocRef(user.uid, tpl.id, shopId);
  const path = `users/${user.uid}/shops/${shopId}/preferences/${tpl.id}`;
  const now = new Date().toISOString();

  const payload = {
    id: tpl.id,
    category: tpl.category,
    nameEn: tpl.nameEn,
    nameUr: tpl.nameUr,
    imageKey: normalizeImageKey(tpl.imageKey),
    fields: tpl.fields,
    isBuiltIn: Boolean(tpl.isBuiltIn),
  };

  try {
    const snap = await getDoc(ref);
    const updateBody = {
      kind: 'garment_template',
      payload,
      syncVersion: positiveInt(tpl.syncVersion, 1),
      updatedByDevice: clampStr(deviceId, 128),
      deleted: Boolean(tpl.deleted),
      updatedAt: clampIso(tpl.updatedAt || now),
      serverUpdatedAt: serverTimestamp(),
    };

    if (!snap.exists()) {
      await setDoc(ref, {
        id: tpl.id,
        ownerUid: user.uid,
        shopId,
        ...updateBody,
        createdAt: clampIso(tpl.updatedAt || now),
        serverCreatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, updateBody);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

async function fetchRemoteShopData(user: AuthUserIdentity): Promise<{
  cloudShop: ShopProfile | null;
  cloudCustomers: Customer[];
  cloudMeasurements: MeasurementRecord[];
  cloudTemplates: GarmentTemplate[];
}> {
  const shopSnap = await getDoc(shopDocRef(user.uid, DEFAULT_SHOP_ID));
  const cloudShop: ShopProfile | null = shopSnap.exists()
    ? (() => {
        const d = shopSnap.data();
        return {
          id: 1,
          shopName: String(d.shopName ?? ''),
          ownerName: String(d.ownerName ?? ''),
          phone: String(d.phone ?? ''),
          address: String(d.address ?? ''),
          logoDataUrl: d.logoDataUrl ? String(d.logoDataUrl) : null,
          signatureDataUrl: d.signatureDataUrl ? String(d.signatureDataUrl) : null,
          pdfTagline: String(d.pdfTagline ?? 'Premium Tailoring Service'),
          language: d.language === 'ur' ? 'ur' : 'en',
          defaultUnit: d.defaultUnit === 'cm' ? 'cm' : 'in',
          theme: d.theme === 'dark' || d.theme === 'system' ? d.theme : 'light',
          setupCompleted: Boolean(d.setupCompleted),
          createdAt: String(d.createdAt ?? new Date().toISOString()),
          updatedAt: String(d.updatedAt ?? new Date().toISOString()),
          cloudShopId: DEFAULT_SHOP_ID,
          syncVersion: Number(d.syncVersion ?? 1),
          syncStatus: 'synced',
          updatedByDevice: String(d.updatedByDevice ?? ''),
        };
      })()
    : null;

  const custQuery = query(
    collection(db, 'users', user.uid, 'shops', DEFAULT_SHOP_ID, 'customers'),
    where('ownerUid', '==', user.uid)
  );
  const custSnap = await getDocs(custQuery);
  const cloudCustomers: Customer[] = custSnap.docs.map((docSnap) => {
    const d = docSnap.data();
    return {
      id: String(d.id ?? docSnap.id),
      fullName: String(d.fullName ?? ''),
      phone: String(d.phone ?? ''),
      address: String(d.address ?? ''),
      gender: d.gender === 'female' ? 'female' : 'male',
      notes: String(d.notes ?? ''),
      avatarDataUrl: d.avatarDataUrl ? String(d.avatarDataUrl) : null,
      createdAt: String(d.createdAt ?? new Date().toISOString()),
      updatedAt: String(d.updatedAt ?? new Date().toISOString()),
      syncVersion: Number(d.syncVersion ?? 1),
      syncStatus: 'synced',
      updatedByDevice: String(d.updatedByDevice ?? ''),
      deleted: Boolean(d.deleted),
      deletedAt: d.deletedAt ? String(d.deletedAt) : null,
    };
  });

  const measQuery = query(
    collection(db, 'users', user.uid, 'shops', DEFAULT_SHOP_ID, 'measurements'),
    where('ownerUid', '==', user.uid)
  );
  const measSnap = await getDocs(measQuery);
  const cloudMeasurements: MeasurementRecord[] = measSnap.docs.map((docSnap) => {
    const d = docSnap.data();
    return {
      id: String(d.id ?? docSnap.id),
      groupId: String(d.groupId ?? docSnap.id),
      version: Number(d.version ?? 1),
      customerId: String(d.customerId ?? ''),
      templateId: String(d.templateId ?? 'custom'),
      garmentNameEn: String(d.garmentNameEn ?? ''),
      garmentNameUr: String(d.garmentNameUr ?? ''),
      imageKey: normalizeImageKey(d.imageKey),
      entryUnit: d.entryUnit === 'cm' ? 'cm' : 'in',
      items: Array.isArray(d.items) ? d.items : [],
      notes: String(d.notes ?? ''),
      createdAt: String(d.createdAt ?? new Date().toISOString()),
      updatedAt: String(d.updatedAt ?? new Date().toISOString()),
      syncVersion: Number(d.syncVersion ?? 1),
      syncStatus: 'synced',
      updatedByDevice: String(d.updatedByDevice ?? ''),
      deleted: Boolean(d.deleted),
      deletedAt: d.deletedAt ? String(d.deletedAt) : null,
    };
  });

  const prefQuery = query(
    collection(db, 'users', user.uid, 'shops', DEFAULT_SHOP_ID, 'preferences'),
    where('ownerUid', '==', user.uid)
  );
  const prefSnap = await getDocs(prefQuery);
  const cloudTemplates: GarmentTemplate[] = [];
  for (const docSnap of prefSnap.docs) {
    const d = docSnap.data();
    if (d.kind === 'garment_template' && d.payload && typeof d.payload === 'object') {
      const p = d.payload as Partial<GarmentTemplate>;
      cloudTemplates.push({
        id: String(p.id ?? docSnap.id),
        category: p.category === 'women' ? 'women' : 'men',
        nameEn: String(p.nameEn ?? ''),
        nameUr: String(p.nameUr ?? ''),
        imageKey: normalizeImageKey(p.imageKey),
        fields: Array.isArray(p.fields) ? p.fields : [],
        isBuiltIn: Boolean(p.isBuiltIn),
        updatedAt: String(d.updatedAt ?? new Date().toISOString()),
        syncVersion: Number(d.syncVersion ?? 1),
        syncStatus: 'synced',
        deleted: Boolean(d.deleted),
      });
    }
  }

  return { cloudShop, cloudCustomers, cloudMeasurements, cloudTemplates };
}

export async function inspectCloudBackup(user: AuthUserIdentity): Promise<CloudInspectSummary> {
  const local = await getLocalSyncSnapshot();
  const activeLocalCustomers = local.customers.filter((c) => !c.deleted);
  const activeLocalMeasurements = local.measurements.filter((m) => !m.deleted);
  const localShopConfigured = Boolean(
    local.shop.setupCompleted || local.shop.shopName.trim().length > 0
  );

  if (!isOnline()) {
    return {
      cloudExists: false,
      cloudShop: null,
      cloudCustomers: [],
      cloudMeasurements: [],
      cloudTemplates: [],
      localShopConfigured,
      localCustomerCount: activeLocalCustomers.length,
      localMeasurementCount: activeLocalMeasurements.length,
      inspectedOffline: true,
      errorMessage: 'You appear to be offline. Connect to the internet to check your cloud backup.',
    };
  }

  try {
    const remote = await fetchRemoteShopData(user);
    const activeCloudCusts = remote.cloudCustomers.filter((c) => !c.deleted);
    const activeCloudMeas = remote.cloudMeasurements.filter((m) => !m.deleted);
    const cloudExists = Boolean(
      remote.cloudShop || activeCloudCusts.length > 0 || activeCloudMeas.length > 0
    );

    return {
      cloudExists,
      cloudShop: remote.cloudShop,
      cloudCustomers: activeCloudCusts,
      cloudMeasurements: activeCloudMeas,
      cloudTemplates: remote.cloudTemplates,
      localShopConfigured,
      localCustomerCount: activeLocalCustomers.length,
      localMeasurementCount: activeLocalMeasurements.length,
      inspectedOffline: false,
      errorMessage: null,
    };
  } catch (err) {
    return {
      cloudExists: false,
      cloudShop: null,
      cloudCustomers: [],
      cloudMeasurements: [],
      cloudTemplates: [],
      localShopConfigured,
      localCustomerCount: activeLocalCustomers.length,
      localMeasurementCount: activeLocalMeasurements.length,
      inspectedOffline: false,
      errorMessage: err instanceof Error ? err.message : 'Unable to inspect cloud backup.',
    };
  }
}

export async function executeInitialBackupToCloud(user: AuthUserIdentity): Promise<{
  uploadedCustomers: number;
  uploadedMeasurements: number;
}> {
  await createLocalSafetySnapshot();

  const now = new Date().toISOString();
  const acct = await saveCloudAccountState({
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoUrl: user.photoUrl,
    cloudSyncEnabled: true,
    initialBackupAuthorized: true,
    lastError: null,
  });

  await ensureCloudUserProfile(user, acct);
  const local = await getLocalSyncSnapshot();

  // Order matters because of relational Firestore rules: Shop -> Customers -> Measurements -> Preferences
  await upsertShopToCloud(user, local.shop, acct.deviceId);
  await markEntitySyncStatus('shop', DEFAULT_SHOP_ID, 'synced');

  const activeCustomers = local.customers.filter((c) => !c.deleted);
  for (const c of activeCustomers) {
    await upsertCustomerToCloud(user, c, acct.deviceId);
    await markEntitySyncStatus('customer', c.id, 'synced');
  }

  const activeMeasurements = local.measurements.filter((m) => !m.deleted);
  for (const m of activeMeasurements) {
    await upsertMeasurementToCloud(user, m, acct.deviceId);
    await markEntitySyncStatus('measurement', m.id, 'synced');
  }

  const customTemplates = local.templates.filter((t) => !t.deleted);
  for (const tpl of customTemplates) {
    await upsertTemplatePreferenceToCloud(user, tpl, acct.deviceId);
    await markEntitySyncStatus('preference', tpl.id, 'synced');
  }

  await clearOutboxForUser(user.uid);
  const updatedAcct = await saveCloudAccountState({
    lastBackupAt: now,
    lastSyncAt: now,
    lastError: null,
  });
  await ensureCloudUserProfile(user, updatedAcct);

  return {
    uploadedCustomers: activeCustomers.length,
    uploadedMeasurements: activeMeasurements.length,
  };
}

export async function executeRestoreFromCloud(
  user: AuthUserIdentity,
  mode: 'restore' | 'merge'
): Promise<{
  restoredCustomers: number;
  restoredMeasurements: number;
  conflictsFound: number;
}> {
  await createLocalSafetySnapshot();

  const acct = await saveCloudAccountState({
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoUrl: user.photoUrl,
    cloudSyncEnabled: true,
    initialBackupAuthorized: true,
    lastError: null,
  });
  await ensureCloudUserProfile(user, acct);

  const remote = await fetchRemoteShopData(user);
  const local = await getLocalSyncSnapshot();

  let restoredCustomers = 0;
  let restoredMeasurements = 0;
  let conflictsFound = 0;

  if (remote.cloudShop) {
    const localConfigured = Boolean(local.shop.setupCompleted || local.shop.shopName.trim());
    if (mode === 'restore' || !localConfigured) {
      await applyCloudShopToLocal(remote.cloudShop);
    } else if (
      local.shop.shopName.trim() !== remote.cloudShop.shopName.trim() ||
      local.shop.ownerName.trim() !== remote.cloudShop.ownerName.trim()
    ) {
      if (new Date(remote.cloudShop.updatedAt).getTime() > new Date(local.shop.updatedAt).getTime()) {
        await applyCloudShopToLocal(remote.cloudShop);
      } else {
        await upsertShopToCloud(user, local.shop, acct.deviceId);
      }
    }
  }

  const localCustMap = new Map(local.customers.map((c) => [c.id, c]));
  for (const rc of remote.cloudCustomers) {
    if (rc.deleted) {
      if (mode === 'restore' && localCustMap.has(rc.id)) {
        await applyCloudCustomerToLocal(rc);
      }
      continue;
    }

    const lc = localCustMap.get(rc.id);
    if (!lc) {
      // Check phone/name duplicate protection in merge mode
      if (mode === 'merge') {
        const cleanPhone = rc.phone.trim().replace(/\s+/g, '');
        const cleanName = rc.fullName.trim().toLowerCase();
        const duplicate = local.customers.find(
          (item) =>
            !item.deleted &&
            ((cleanPhone.length >= 6 && item.phone.trim().replace(/\s+/g, '') === cleanPhone) ||
              (cleanName.length > 0 && item.fullName.trim().toLowerCase() === cleanName))
        );
        if (duplicate && duplicate.id !== rc.id) {
          await saveSyncConflict({
            entityType: 'customer',
            entityId: rc.id,
            title: `${rc.fullName} (Duplicate match on ${duplicate.fullName})`,
            localJson: JSON.stringify(duplicate),
            cloudJson: JSON.stringify(rc),
            localUpdatedAt: duplicate.updatedAt,
            cloudUpdatedAt: rc.updatedAt,
          });
          conflictsFound++;
          continue;
        }
      }
      await applyCloudCustomerToLocal(rc);
      restoredCustomers++;
    } else if (mode === 'restore') {
      await applyCloudCustomerToLocal(rc);
      restoredCustomers++;
    } else {
      // Merge same customer ID
      const localDirty = lc.syncStatus === 'pending_upload' || lc.syncStatus === 'local_only';
      const cloudNewer = new Date(rc.updatedAt).getTime() > new Date(lc.updatedAt).getTime();
      if (
        localDirty &&
        (lc.fullName !== rc.fullName || lc.phone !== rc.phone || lc.notes !== rc.notes)
      ) {
        await saveSyncConflict({
          entityType: 'customer',
          entityId: rc.id,
          title: rc.fullName,
          localJson: JSON.stringify(lc),
          cloudJson: JSON.stringify(rc),
          localUpdatedAt: lc.updatedAt,
          cloudUpdatedAt: rc.updatedAt,
        });
        await markEntitySyncStatus('customer', lc.id, 'conflict');
        conflictsFound++;
      } else if (cloudNewer) {
        await applyCloudCustomerToLocal(rc);
        restoredCustomers++;
      }
    }
  }

  const localMeasMap = new Map(local.measurements.map((m) => [m.id, m]));
  for (const rm of remote.cloudMeasurements) {
    if (rm.deleted) {
      if (mode === 'restore' && localMeasMap.has(rm.id)) {
        await applyCloudMeasurementToLocal(rm);
      }
      continue;
    }

    const lm = localMeasMap.get(rm.id);
    if (!lm || mode === 'restore') {
      await applyCloudMeasurementToLocal(rm);
      restoredMeasurements++;
    } else if (new Date(rm.updatedAt).getTime() > new Date(lm.updatedAt).getTime()) {
      await applyCloudMeasurementToLocal(rm);
      restoredMeasurements++;
    }
  }

  const localTplMap = new Map(local.templates.map((t) => [t.id, t]));
  for (const rt of remote.cloudTemplates) {
    const lt = localTplMap.get(rt.id);
    if (
      !lt ||
      mode === 'restore' ||
      new Date(rt.updatedAt).getTime() > new Date(lt.updatedAt).getTime()
    ) {
      await applyCloudTemplateToLocal(rt);
    }
  }

  if (mode === 'merge') {
    await queueAllActiveLocalRecordsForUpload(user.uid);
    await flushOutboxToCloud(user, acct);
  } else {
    await clearOutboxForUser(user.uid);
  }

  const now = new Date().toISOString();
  await saveCloudAccountState({
    lastSyncAt: now,
    lastBackupAt: now,
    lastError: null,
  });

  return { restoredCustomers, restoredMeasurements, conflictsFound };
}

async function flushOutboxToCloud(
  user: AuthUserIdentity,
  acct: CloudAccountState
): Promise<{ pushed: number; failed: number }> {
  const outbox = await listPendingOutbox(user.uid);
  if (outbox.length === 0) return { pushed: 0, failed: 0 };

  const local = await getLocalSyncSnapshot();
  const custMap = new Map(local.customers.map((c) => [c.id, c]));
  const measMap = new Map(local.measurements.map((m) => [m.id, m]));
  const tplMap = new Map(local.templates.map((t) => [t.id, t]));

  // Sort strictly by dependency order: shop -> customer -> measurement -> preference
  const orderWeight: Record<string, number> = {
    shop: 0,
    customer: 1,
    measurement: 2,
    preference: 3,
  };
  const sorted = [...outbox].sort(
    (a, b) => (orderWeight[a.entityType] ?? 9) - (orderWeight[b.entityType] ?? 9)
  );

  // Ensure shop doc exists before any customer/measurement/preference
  if (sorted.some((item) => item.entityType !== 'shop')) {
    const shopSnap = await getDoc(shopDocRef(user.uid, DEFAULT_SHOP_ID));
    if (!shopSnap.exists()) {
      await upsertShopToCloud(user, local.shop, acct.deviceId);
    }
  }

  const completedIds: string[] = [];
  let failed = 0;

  for (const item of sorted) {
    try {
      if (item.entityType === 'shop') {
        await upsertShopToCloud(user, local.shop, acct.deviceId);
        await markEntitySyncStatus('shop', item.entityId, 'synced');
      } else if (item.entityType === 'customer') {
        const cust = custMap.get(item.entityId);
        if (cust) {
          await upsertCustomerToCloud(user, cust, acct.deviceId);
          await markEntitySyncStatus('customer', cust.id, 'synced');
        }
      } else if (item.entityType === 'measurement') {
        const meas = measMap.get(item.entityId);
        if (meas) {
          // Ensure parent customer exists on Firestore before pushing measurement
          const parentSnap = await getDoc(customerDocRef(user.uid, meas.customerId));
          if (!parentSnap.exists()) {
            const parentCust = custMap.get(meas.customerId);
            if (parentCust) {
              await upsertCustomerToCloud(user, parentCust, acct.deviceId);
              await markEntitySyncStatus('customer', parentCust.id, 'synced');
            }
          }
          await upsertMeasurementToCloud(user, meas, acct.deviceId);
          await markEntitySyncStatus('measurement', meas.id, 'synced');
        }
      } else if (item.entityType === 'preference') {
        const tpl = tplMap.get(item.entityId);
        if (tpl) {
          await upsertTemplatePreferenceToCloud(user, tpl, acct.deviceId);
          await markEntitySyncStatus('preference', tpl.id, 'synced');
        }
      }
      completedIds.push(item.id);
    } catch (err) {
      failed++;
      await markOutboxAttemptError(
        item.id,
        err instanceof Error ? err.message : 'Cloud upload error'
      );
    }
  }

  await removeOutboxItems(completedIds);
  return { pushed: completedIds.length, failed };
}

export async function runBidirectionalSync(user: AuthUserIdentity): Promise<{
  pushed: number;
  pulled: number;
  conflictsFound: number;
  error: string | null;
}> {
  const acct = await getCloudAccountState();
  if (!acct.uid || acct.uid !== user.uid || !acct.cloudSyncEnabled || !acct.initialBackupAuthorized) {
    return { pushed: 0, pulled: 0, conflictsFound: 0, error: null };
  }

  if (!isOnline()) {
    return { pushed: 0, pulled: 0, conflictsFound: 0, error: 'offline' };
  }

  try {
    await ensureCloudUserProfile(user, acct);

    // 1. Pull remote updates & check conflicts before flushing local queue
    const remote = await fetchRemoteShopData(user);
    const local = await getLocalSyncSnapshot();
    const outbox = await listPendingOutbox(user.uid);
    const pendingCustomerIds = new Set(
      outbox.filter((o) => o.entityType === 'customer').map((o) => o.entityId)
    );
    const pendingMeasurementIds = new Set(
      outbox.filter((o) => o.entityType === 'measurement').map((o) => o.entityId)
    );
    const pendingShop = outbox.some((o) => o.entityType === 'shop');

    let pulled = 0;
    let conflictsFound = 0;

    if (remote.cloudShop && remote.cloudShop.updatedByDevice !== acct.deviceId) {
      const remoteNewer =
        new Date(remote.cloudShop.updatedAt).getTime() > new Date(local.shop.updatedAt).getTime();
      if (remoteNewer && !pendingShop) {
        await applyCloudShopToLocal(remote.cloudShop);
        pulled++;
      }
    }

    const localCustMap = new Map(local.customers.map((c) => [c.id, c]));
    for (const rc of remote.cloudCustomers) {
      const lc = localCustMap.get(rc.id);
      if (!lc) {
        if (!rc.deleted) {
          await applyCloudCustomerToLocal(rc);
          pulled++;
        }
        continue;
      }

      if (rc.updatedByDevice === acct.deviceId && Number(rc.syncVersion ?? 1) <= Number(lc.syncVersion ?? 1)) {
        continue;
      }

      const remoteTime = new Date(rc.updatedAt).getTime();
      const localTime = new Date(lc.updatedAt).getTime();
      if (pendingCustomerIds.has(rc.id) && remoteTime > localTime && rc.updatedByDevice !== acct.deviceId) {
        await saveSyncConflict({
          entityType: 'customer',
          entityId: rc.id,
          title: rc.fullName || lc.fullName,
          localJson: JSON.stringify(lc),
          cloudJson: JSON.stringify(rc),
          localUpdatedAt: lc.updatedAt,
          cloudUpdatedAt: rc.updatedAt,
        });
        await markEntitySyncStatus('customer', lc.id, 'conflict');
        conflictsFound++;
      } else if (!pendingCustomerIds.has(rc.id) && (remoteTime > localTime || Number(rc.syncVersion ?? 1) > Number(lc.syncVersion ?? 1))) {
        await applyCloudCustomerToLocal(rc);
        pulled++;
      }
    }

    const localMeasMap = new Map(local.measurements.map((m) => [m.id, m]));
    for (const rm of remote.cloudMeasurements) {
      const lm = localMeasMap.get(rm.id);
      if (!lm) {
        if (!rm.deleted) {
          await applyCloudMeasurementToLocal(rm);
          pulled++;
        }
        continue;
      }
      if (pendingMeasurementIds.has(rm.id)) continue;
      const remoteTime = new Date(rm.updatedAt).getTime();
      const localTime = new Date(lm.updatedAt).getTime();
      if (remoteTime > localTime || Number(rm.syncVersion ?? 1) > Number(lm.syncVersion ?? 1)) {
        await applyCloudMeasurementToLocal(rm);
        pulled++;
      }
    }

    const localTplMap = new Map(local.templates.map((t) => [t.id, t]));
    for (const rt of remote.cloudTemplates) {
      const lt = localTplMap.get(rt.id);
      if (!lt || new Date(rt.updatedAt).getTime() > new Date(lt.updatedAt).getTime()) {
        await applyCloudTemplateToLocal(rt);
        pulled++;
      }
    }

    // 2. Push pending local outbox changes
    const pushResult = await flushOutboxToCloud(user, acct);
    const now = new Date().toISOString();
    const updatedAcct = await saveCloudAccountState({
      lastSyncAt: now,
      lastBackupAt: pushResult.pushed > 0 ? now : acct.lastBackupAt,
      lastError: pushResult.failed > 0 ? `${pushResult.failed} record(s) failed to sync` : null,
    });
    await ensureCloudUserProfile(user, updatedAcct);

    return {
      pushed: pushResult.pushed,
      pulled,
      conflictsFound,
      error: pushResult.failed > 0 ? `${pushResult.failed} record(s) failed to sync` : null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Cloud sync failed.';
    await saveCloudAccountState({ lastError: message });
    return { pushed: 0, pulled: 0, conflictsFound: 0, error: message };
  }
}

export async function resolveConflictChoice(
  user: AuthUserIdentity,
  conflict: SyncConflict,
  choice: 'local' | 'cloud' | 'keep_both'
): Promise<void> {
  const acct = await getCloudAccountState();

  if (conflict.entityType === 'customer') {
    const localCust = JSON.parse(conflict.localJson) as Customer;
    const cloudCust = JSON.parse(conflict.cloudJson) as Customer;

    if (choice === 'cloud') {
      await applyCloudCustomerToLocal({
        ...cloudCust,
        id: localCust.id,
        syncVersion: Math.max(Number(localCust.syncVersion ?? 1), Number(cloudCust.syncVersion ?? 1)) + 1,
      });
    } else if (choice === 'local') {
      const bumped: Customer = {
        ...localCust,
        syncVersion: Math.max(Number(localCust.syncVersion ?? 1), Number(cloudCust.syncVersion ?? 1)) + 1,
        updatedAt: new Date().toISOString(),
        updatedByDevice: acct.deviceId,
      };
      await applyCloudCustomerToLocal(bumped);
      await upsertCustomerToCloud(user, bumped, acct.deviceId);
    } else {
      // Keep both: preserve local record AND save cloud customer under its cloud ID (or fresh ID if equal)
      const keepId =
        cloudCust.id !== localCust.id
          ? cloudCust.id
          : `cust_cloud_${Date.now().toString(36)}`;
      const clonedCloud: Customer = {
        ...cloudCust,
        id: keepId,
        fullName: `${cloudCust.fullName} (Cloud)`,
        syncVersion: 1,
      };
      await applyCloudCustomerToLocal(clonedCloud);
      await upsertCustomerToCloud(user, localCust, acct.deviceId);
      await upsertCustomerToCloud(user, clonedCloud, acct.deviceId);
      await markEntitySyncStatus('customer', localCust.id, 'synced');
    }
  } else if (conflict.entityType === 'measurement') {
    const localMeas = JSON.parse(conflict.localJson) as MeasurementRecord;
    const cloudMeas = JSON.parse(conflict.cloudJson) as MeasurementRecord;

    if (choice === 'cloud') {
      await applyCloudMeasurementToLocal(cloudMeas);
    } else if (choice === 'local') {
      await upsertMeasurementToCloud(user, localMeas, acct.deviceId);
      await markEntitySyncStatus('measurement', localMeas.id, 'synced');
    } else {
      // Keep both as separate measurement version
      const saved = await saveMeasurementVersion({
        customerId: cloudMeas.customerId,
        templateId: cloudMeas.templateId,
        garmentNameEn: cloudMeas.garmentNameEn,
        garmentNameUr: cloudMeas.garmentNameUr,
        imageKey: cloudMeas.imageKey,
        entryUnit: cloudMeas.entryUnit,
        items: cloudMeas.items,
        notes: `${cloudMeas.notes ? `${cloudMeas.notes} ` : ''}(Restored Cloud Copy)`,
        existingGroupId: cloudMeas.groupId,
      });
      await upsertMeasurementToCloud(user, saved, acct.deviceId);
    }
  }

  await markConflictResolved(conflict.id);
}

export async function deleteCloudBackupData(user: AuthUserIdentity): Promise<void> {
  const measSnap = await getDocs(
    query(
      collection(db, 'users', user.uid, 'shops', DEFAULT_SHOP_ID, 'measurements'),
      where('ownerUid', '==', user.uid)
    )
  );
  for (const d of measSnap.docs) {
    await deleteDoc(d.ref);
  }

  const custSnap = await getDocs(
    query(
      collection(db, 'users', user.uid, 'shops', DEFAULT_SHOP_ID, 'customers'),
      where('ownerUid', '==', user.uid)
    )
  );
  for (const d of custSnap.docs) {
    await deleteDoc(d.ref);
  }

  const prefSnap = await getDocs(
    query(
      collection(db, 'users', user.uid, 'shops', DEFAULT_SHOP_ID, 'preferences'),
      where('ownerUid', '==', user.uid)
    )
  );
  for (const d of prefSnap.docs) {
    await deleteDoc(d.ref);
  }

  await deleteDoc(shopDocRef(user.uid, DEFAULT_SHOP_ID)).catch(() => undefined);
  await deleteDoc(userDocRef(user.uid)).catch(() => undefined);

  await clearOutboxForUser(user.uid);
  await saveCloudAccountState({
    cloudSyncEnabled: false,
    initialBackupAuthorized: false,
    lastBackupAt: null,
    lastSyncAt: null,
    lastError: null,
  });
}
