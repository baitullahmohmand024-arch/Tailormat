export type Language = 'en' | 'ur';
export type MeasurementUnit = 'in' | 'cm';
export type ThemeMode = 'light' | 'dark';
export type Gender = 'male' | 'female';
export type GarmentCategory = 'men' | 'women';

export type ScreenName =
  | 'splash'
  | 'welcome'
  | 'shop_setup'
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
  | 'backup_restore';

export interface ShopProfile {
  id: number;
  shopName: string;
  ownerName: string;
  phone: string;
  address: string;
  logoDataUrl: string | null;
  pdfTagline: string;
  language: Language;
  defaultUnit: MeasurementUnit;
  theme: ThemeMode;
  setupCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  gender: Gender;
  notes: string;
  avatarDataUrl: string | null;
  createdAt: string;
  updatedAt: string;
  measurementCount?: number;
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
  imageKey: 'shalwar_kameez' | 'shirt' | 'trousers' | 'waistcoat' | 'women_shalwar' | 'women_shirt' | 'women_trousers' | 'custom';
  fields: TemplateField[];
  isBuiltIn: boolean;
  updatedAt: string;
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
}
