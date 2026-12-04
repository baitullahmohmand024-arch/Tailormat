export type Language = 'en' | 'ur';
export type MeasurementUnit = 'in' | 'cm';
export type ThemeMode = 'system' | 'light' | 'dark';
export type Gender = 'male' | 'female';
export type GarmentCategory = 'men' | 'women';

export type RecordSyncStatus =
  | 'local_only'
  | 'synced'
  | 'pending_upload'
  | 'pending_delete'
  | 'conflict';

export type CloudSyncPhase =
  | 'offline_only'
  | 'awaiting_authorization'
  | 'synced'
  | 'syncing'
  | 'offline_saved'
  | 'pending_upload'
  | 'failed'
  | 'conflict';

export type ScreenName =
  | 'splash'
  | 'welcome'
  | 'shop_setup'
  | 'cloud_connect_confirm'
  | 'account_sync'
  | 'dashboard'
  | 'add_customer'
  | 'customer_list'
  | 'customer_profile'
  | 'edit_customer'
  | 'garment_selection'
  | 'measurement_entry'
  | 'measurement_preview'
  | 'measurement_history'
  | 'pdf_preview'
  | 'pdf_gallery'
  | 'settings'
  | 'shop_profile'
  | 'language_selection'
  | 'unit_selection'
  | 'backup_restore'
  | 'sms_center'
  | 'sms_schedule'
  | 'sms_history'
  | 'about_developer'
  | 'how_to_use'
  | 'about_tailormate'
  | 'privacy_policy'
  | 'tech_stack';

export interface ShopProfile {
  id: number;
  shopName: string;
  ownerName: string;
  phone: string;
  address: string;
  logoDataUrl: string | null;
  signatureDataUrl?: string | null;
  pdfTagline: string;
  language: Language;
  defaultUnit: MeasurementUnit;
  theme: ThemeMode;
  setupCompleted: boolean;
  createdAt: string;
  updatedAt: string;
  cloudShopId?: string;
  syncVersion?: number;
  syncStatus?: RecordSyncStatus;
  updatedByDevice?: string;
}

export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  address?: string;
  gender: Gender;
  notes: string;
  avatarDataUrl: string | null;
  createdAt: string;
  updatedAt: string;
  measurementCount?: number;
  syncVersion?: number;
  syncStatus?: RecordSyncStatus;
  updatedByDevice?: string;
  deleted?: boolean;
  deletedAt?: string | null;
}

export interface TemplateField {
  key: string;
  labelEn: string;
  labelUr: string;
  zone:
    | 'length'
    | 'chest'
    | 'waist'
    | 'hip'
    | 'shoulder'
    | 'sleeve'
    | 'armhole'
    | 'neck'
    | 'cuff'
    | 'shalwar_length'
    | 'shalwar_waist'
    | 'thigh'
    | 'bottom'
    | 'inseam'
    | 'custom';
  required?: boolean;
}

export interface GarmentTemplate {
  id: string;
  category: GarmentCategory;
  nameEn: string;
  nameUr: string;
  imageKey: 'suit' | 'shalwar_kameez' | 'shirt' | 'trousers' | 'waistcoat' | 'women_shalwar' | 'women_shirt' | 'women_trousers' | 'custom';
  fields: TemplateField[];
  isBuiltIn: boolean;
  updatedAt: string;
  syncVersion?: number;
  syncStatus?: RecordSyncStatus;
  deleted?: boolean;
}

export interface MeasurementItem {
  key: string;
  labelEn: string;
  labelUr: string;
  /** Stored canonically in inches with full floating-point precision to avoid rounding drift */
  valueInInches: number;
  isCustom?: boolean;
  zone?: TemplateField['zone'];
}

export interface MeasurementRecord {
  id: string;
  groupId: string;
  version: number;
  customerId: string;
  templateId: string;
  garmentNameEn: string;
  garmentNameUr: string;
  imageKey: GarmentTemplate['imageKey'];
  entryUnit: MeasurementUnit;
  items: MeasurementItem[];
  notes: string;
  createdAt: string;
  updatedAt: string;
  syncVersion?: number;
  syncStatus?: RecordSyncStatus;
  updatedByDevice?: string;
  deleted?: boolean;
  deletedAt?: string | null;
}

export interface CloudAccountState {
  uid: string | null;
  email: string | null;
  displayName: string | null;
  photoUrl: string | null;
  cloudSyncEnabled: boolean;
  initialBackupAuthorized: boolean;
  deviceId: string;
  deviceLabel: string;
  lastSyncAt: string | null;
  lastBackupAt: string | null;
  lastError: string | null;
}

export interface SyncOutboxItem {
  id: string;
  entityType: 'shop' | 'customer' | 'measurement' | 'preference';
  entityId: string;
  operation: 'upsert' | 'delete';
  ownerUid: string;
  attempts: number;
  lastError: string;
  queuedAt: string;
  updatedAt: string;
}

export interface SyncConflict {
  id: string;
  entityType: 'shop' | 'customer' | 'measurement';
  entityId: string;
  title: string;
  localJson: string;
  cloudJson: string;
  localUpdatedAt: string;
  cloudUpdatedAt: string;
  resolved: boolean;
  createdAt: string;
}

export interface CloudInspectSummary {
  cloudExists: boolean;
  cloudShop: ShopProfile | null;
  cloudCustomers: Customer[];
  cloudMeasurements: MeasurementRecord[];
  cloudTemplates: GarmentTemplate[];
  localShopConfigured: boolean;
  localCustomerCount: number;
  localMeasurementCount: number;
  inspectedOffline: boolean;
  errorMessage: string | null;
}

export interface PdfDocumentRecord {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  measurementId: string;
  garmentName: string;
  fileName: string;
  fileSizeBytes: number;
  createdAt: string;
  hasLocalBinary?: boolean;
}

export interface DashboardStats {
  totalCustomers: number;
  totalMeasurements: number;
  totalPdfs: number;
}

export interface BackupPayload {
  app: 'TailorMate';
  schemaVersion: number;
  exportedAt: string;
  shopProfile: ShopProfile;
  customers: Customer[];
  templates: GarmentTemplate[];
  measurements: MeasurementRecord[];
  pdfDocuments: PdfDocumentRecord[];
  smsTemplates?: SmsTemplate[];
  smsBatches?: SmsBatchRecord[];
  smsRecipients?: SmsRecipientRecord[];
}

export type SmsEncoding = 'gsm7' | 'unicode';

export interface SmsMetrics {
  charCount: number;
  encoding: SmsEncoding;
  segments: number;
  perSegmentLimit: number;
  remainingInSegment: number;
  currentSegmentMax: number;
}

export interface SimCardInfo {
  subscriptionId: number;
  slotIndex: number;
  displayName: string;
  carrierName: string;
  number: string;
}

export interface SmsPermissionsSnapshot {
  sms: 'granted' | 'denied' | 'prompt';
  phoneState: 'granted' | 'denied' | 'prompt';
  exactAlarm: boolean;
  sdkInt: number;
}

export type SmsRecipientStatus =
  | 'pending'
  | 'sending'
  | 'sent_to_carrier'
  | 'delivered'
  | 'failed'
  | 'cancelled';

export type SmsBatchStatus =
  | 'sending'
  | 'completed'
  | 'partial'
  | 'failed'
  | 'scheduled'
  | 'cancelled'
  | 'missed';

export interface SmsTemplate {
  id: string;
  title: string;
  body: string;
  isBuiltIn: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SmsBatchRecord {
  id: string;
  mode: 'immediate' | 'scheduled';
  message: string;
  encoding: SmsEncoding;
  segments: number;
  subscriptionId: number;
  simLabel: string;
  scheduledAt: string | null;
  exactAlarmUsed: boolean;
  status: SmsBatchStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SmsRecipientRecord {
  id: string;
  batchId: string;
  customerId: string;
  customerName: string;
  phoneNumber: string;
  status: SmsRecipientStatus;
  errorCode: string;
  errorMessage: string;
  attemptCount: number;
  sentAt: string | null;
  deliveredAt: string | null;
  updatedAt: string;
  batchMessage?: string;
  batchMode?: 'immediate' | 'scheduled';
  batchScheduledAt?: string | null;
  simLabel?: string;
}

export type BilingualTemplateIcon =
  | 'handshake'
  | 'gift'
  | 'ruler'
  | 'star'
  | 'check'
  | 'shirt'
  | 'message';

export interface BilingualSmsTemplate {
  key: string;
  icon: BilingualTemplateIcon;
  isNew?: boolean;
  isEditable?: boolean;
  titleEn: string;
  titleUr: string;
  subtitleEn: string;
  subtitleUr: string;
  bodyEn: string;
  bodyUr: string;
}

export interface WelcomeSmsSettings {
  enabled: boolean;
  defaultLanguage: Language;
  templateEn: string;
  templateUr: string;
  lastSentAt: string | null;
  updatedAt: string;
}

export type WelcomeSmsLogStatus =
  | 'sending'
  | 'sent_to_carrier'
  | 'delivered'
  | 'failed'
  | 'skipped';

export interface WelcomeSmsLogRecord {
  customerId: string;
  phoneNumber: string;
  language: Language;
  status: WelcomeSmsLogStatus;
  batchId: string | null;
  recipientId: string | null;
  errorCode: string;
  errorMessage: string;
  consentGiven: boolean;
  createdAt: string;
  updatedAt: string;
}

