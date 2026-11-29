import { useCallback, useEffect, useState } from 'react';
import { Globe, Store } from 'lucide-react';
import { LayoutShell } from './components/LayoutShell';
import {
  cancelScheduledSmsBatchRecord,
  createCustomer,
  createSmsBatchWithRecipients,
  deleteCustomer,
  deletePdfDocument,
  deleteSmsTemplate,
  ensureTemplatesSeeded,
  exportFullBackup,
  findPotentialDuplicateCustomer,
  getCustomerById,
  getDashboardStats,
  getMeasurementById,
  getMeasurementHistoryByGroup,
  getShopProfile,
  listAllRecentMeasurements,
  listCustomers,
  listMeasurementsForCustomer,
  listPdfDocuments,
  listScheduledSmsBatches,
  listSmsBatchRecipients,
  listSmsRecipients,
  listSmsTemplates,
  listTemplates,
  markSmsRecipientForRetry,
  restoreFromBackup,
  saveMeasurementVersion,
  savePdfDocumentRecord,
  saveShopProfile,
  saveSmsTemplate,
  seedSampleWorkshopData,
  syncNativeSmsUpdatesToDb,
  updateCustomer,
  updateScheduledSmsBatch,
  updateSmsRecipientStatus,
  updateTemplateFields,
  validateBackupPayload,
} from './db/repository';
import { exportSqliteBytes, loadPdfBlobLocal } from './db/sqliteEngine';
import { isRtl, t } from './i18n/translations';
import { AboutDeveloperScreen } from './screens/AboutDeveloperScreen';
import { AboutTailorMateScreen } from './screens/AboutTailorMateScreen';
import { AddCustomerScreen } from './screens/AddCustomerScreen';
import { BackupRestoreScreen } from './screens/BackupRestoreScreen';
import { CustomerListScreen } from './screens/CustomerListScreen';
import { CustomerProfileScreen } from './screens/CustomerProfileScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { EditCustomerScreen } from './screens/EditCustomerScreen';
import { GarmentSelectionScreen } from './screens/GarmentSelectionScreen';
import { HowToUseScreen } from './screens/HowToUseScreen';
import { LanguageScreen } from './screens/LanguageScreen';
import { MeasurementEntryScreen } from './screens/MeasurementEntryScreen';
import { MeasurementHistoryScreen } from './screens/MeasurementHistoryScreen';
import { MeasurementPreviewScreen } from './screens/MeasurementPreviewScreen';
import { PdfGalleryScreen } from './screens/PdfGalleryScreen';
import { PdfPreviewScreen } from './screens/PdfPreviewScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { ShopProfileScreen } from './screens/ShopProfileScreen';
import { ShopSetupScreen } from './screens/ShopSetupScreen';
import { SplashScreen } from './screens/SplashScreen';
import { SmsCenterScreen } from './screens/SmsCenterScreen';
import { SmsHistoryScreen } from './screens/SmsHistoryScreen';
import { SmsScheduleScreen } from './screens/SmsScheduleScreen';
import { UnitScreen } from './screens/UnitScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import {
  exportBinaryFile,
  exportTextBackupFile,
  printPdfBytes,
  shareBinaryFile,
} from './services/capacitorBridge';
import { buildPdfFileName, generateMeasurementPdfBytes } from './services/pdfGenerator';
import { isAndroidNativeRuntime, TailorSms } from './services/tailorSmsPlugin';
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
  ScreenName,
  ShopProfile,
  SimCardInfo,
  SmsBatchRecord,
  SmsPermissionsSnapshot,
  SmsRecipientRecord,
  SmsTemplate,
  TemplateField,
} from './types/models';
import { analyzeSmsMessage, validateCustomerPhone } from './utils/smsUtils';

const INITIAL_SHOP: ShopProfile = {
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
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export default function App() {
  const [ready, setReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [screen, setScreen] = useState<ScreenName>('splash');
  const [historyStack, setHistoryStack] = useState<ScreenName[]>([]);

  const [shop, setShop] = useState<ShopProfile>(INITIAL_SHOP);
  const [stats, setStats] = useState<DashboardStats>({
    totalCustomers: 0,
    totalMeasurements: 0,
    totalPdfs: 0,
  });
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState<'all' | Gender>('all');

  const [templates, setTemplates] = useState<GarmentTemplate[]>([]);
  const [recentMeasurements, setRecentMeasurements] = useState<
    Array<MeasurementRecord & { customerName: string; customerPhone: string }>
  >([]);

  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);
  const [customerMeasurements, setCustomerMeasurements] = useState<MeasurementRecord[]>([]);
  const [activeTemplate, setActiveTemplate] = useState<GarmentTemplate | null>(null);
  const [activeMeasurement, setActiveMeasurement] = useState<MeasurementRecord | null>(null);
  const [editingMeasurement, setEditingMeasurement] = useState<MeasurementRecord | null>(null);
  const [historyVersions, setHistoryVersions] = useState<MeasurementRecord[]>([]);

  const [pdfs, setPdfs] = useState<PdfDocumentRecord[]>([]);
  const [pdfSearch, setPdfSearch] = useState('');
  const [activePdfBytes, setActivePdfBytes] = useState<Uint8Array | null>(null);
  const [activePdfFileName, setActivePdfFileName] = useState('');
  const [activePdfId, setActivePdfId] = useState<string | null>(null);
  const [pdfStatusMessage, setPdfStatusMessage] = useState<string | null>(null);

  // SMS Center State
  const [smsTemplates, setSmsTemplates] = useState<SmsTemplate[]>([]);
  const [smsRecipients, setSmsRecipients] = useState<SmsRecipientRecord[]>([]);
  const [scheduledBatches, setScheduledBatches] = useState<
    Array<SmsBatchRecord & { recipients: SmsRecipientRecord[] }>
  >([]);
  const [smsMessage, setSmsMessage] = useState('');
  const [smsSelectedCustomerIds, setSmsSelectedCustomerIds] = useState<string[]>([]);
  const [smsSims, setSmsSims] = useState<SimCardInfo[]>([]);
  const [smsSubscriptionId, setSmsSubscriptionId] = useState<number>(-1);
  const [smsAirplaneMode, setSmsAirplaneMode] = useState(false);
  const [smsHasActiveSim, setSmsHasActiveSim] = useState(true);
  const [smsPermissions, setSmsPermissions] = useState<SmsPermissionsSnapshot>({
    sms: 'prompt',
    phoneState: 'prompt',
    exactAlarm: true,
    sdkInt: 0,
  });
  const [liveRecipientsByBatch, setLiveRecipientsByBatch] = useState<
    Record<string, SmsRecipientRecord[]>
  >({});
  const androidNative = isAndroidNativeRuntime();

  const navigateTo = useCallback((next: ScreenName, resetStack = false) => {
    setScreen((prev) => {
      if (resetStack) {
        setHistoryStack([]);
      } else if (prev !== next && prev !== 'splash') {
        setHistoryStack((s) => [...s.slice(-15), prev]);
      }
      return next;
    });
  }, []);

  const navigateBack = useCallback(() => {
    setHistoryStack((prev) => {
      if (prev.length === 0) {
        setScreen('dashboard');
        return [];
      }
      const nextStack = [...prev];
      const target = nextStack.pop() ?? 'dashboard';
      setScreen(target);
      return nextStack;
    });
  }, []);

  const refreshSmsData = useCallback(async () => {
    const [tpls, recs, sched] = await Promise.all([
      listSmsTemplates(),
      listSmsRecipients('all'),
      listScheduledSmsBatches(),
    ]);
    setSmsTemplates(tpls);
    setSmsRecipients(recs);
    setScheduledBatches(sched);
  }, []);

  const refreshNativeSmsEnvironment = useCallback(async () => {
    if (!isAndroidNativeRuntime()) return;
    try {
      const [perms, simState, nativeSync] = await Promise.all([
        TailorSms.checkPermissionsStatus(),
        TailorSms.getSimCards(),
        TailorSms.syncNativeUpdates(),
      ]);
      setSmsPermissions(perms);
      setSmsSims(simState.sims ?? []);
      setSmsAirplaneMode(Boolean(simState.airplaneMode));
      setSmsHasActiveSim(Boolean(simState.hasActiveSim));
      if (simState.sims && simState.sims.length > 0) {
        setSmsSubscriptionId((prev) =>
          simState.sims.some((s) => s.subscriptionId === prev)
            ? prev
            : simState.sims[0].subscriptionId
        );
      }
      const changed = await syncNativeSmsUpdatesToDb(nativeSync);
      if (changed) {
        await refreshSmsData();
      }
    } catch {
      // Safe fallback if native bridge temporarily unavailable
    }
  }, [refreshSmsData]);

  const refreshData = useCallback(
    async (cSearch = customerSearch, gFilter = genderFilter, pSearch = pdfSearch) => {
      const [sp, st, custList, tplList, recentList, pdfList] = await Promise.all([
        getShopProfile(),
        getDashboardStats(),
        listCustomers(cSearch, gFilter),
        listTemplates(),
        listAllRecentMeasurements(20),
        listPdfDocuments(pSearch),
      ]);
      setShop(sp);
      setStats(st);
      setCustomers(custList);
      setTemplates(tplList);
      setRecentMeasurements(recentList);
      setPdfs(pdfList);
      await refreshSmsData();
      return sp;
    },
    [customerSearch, genderFilter, pdfSearch, refreshSmsData]
  );

  useEffect(() => {
    (async () => {
      try {
        await ensureTemplatesSeeded();
        await refreshData('', 'all', '');
        await refreshNativeSmsEnvironment();
        setReady(true);
      } catch (err) {
        setDbError(err instanceof Error ? err.message : 'Failed to initialize offline SQLite database.');
        setReady(true);
      }
    })();
  }, []);

  // Listen for live native SMS broadcasts and resync background updates on app resume
  useEffect(() => {
    if (!ready || dbError || !isAndroidNativeRuntime()) return;
    let handlePromise = TailorSms.addListener('smsStatusUpdate', (event) => {
      void (async () => {
        const tsIso = event.timestamp ? new Date(event.timestamp).toISOString() : new Date().toISOString();
        await updateSmsRecipientStatus(
          event.recipientId,
          event.status,
          event.errorCode || '',
          event.errorMessage || '',
          tsIso
        );
        if (event.batchId) {
          const batchRecs = await listSmsBatchRecipients(event.batchId);
          setLiveRecipientsByBatch((prev) => ({ ...prev, [event.batchId]: batchRecs }));
        }
        await refreshSmsData();
      })();
    });

    const onResume = () => {
      if (document.visibilityState === 'visible') {
        void refreshNativeSmsEnvironment();
      }
    };
    window.addEventListener('focus', onResume);
    document.addEventListener('visibilitychange', onResume);

    return () => {
      window.removeEventListener('focus', onResume);
      document.removeEventListener('visibilitychange', onResume);
      void handlePromise.then((h) => h.remove()).catch(() => undefined);
    };
  }, [ready, dbError, refreshSmsData, refreshNativeSmsEnvironment]);

  // Keep HTML theme class & RTL direction synced
  useEffect(() => {
    document.documentElement.classList.toggle('dark', shop.theme === 'dark');
    document.documentElement.dir = isRtl(shop.language) ? 'rtl' : 'ltr';
    document.documentElement.lang = shop.language;
  }, [shop.theme, shop.language]);

  // Instant SQLite search refresh when customer search or filter changes
  useEffect(() => {
    if (!ready || dbError) return;
    void listCustomers(customerSearch, genderFilter).then(setCustomers);
  }, [customerSearch, genderFilter, ready, dbError]);

  useEffect(() => {
    if (!ready || dbError) return;
    void listPdfDocuments(pdfSearch).then(setPdfs);
  }, [pdfSearch, ready, dbError]);

  const handleSplashFinish = useCallback(() => {
    if (screen !== 'splash') return;
    if (shop.setupCompleted) {
      navigateTo('dashboard', true);
    } else {
      navigateTo('welcome', true);
    }
  }, [screen, shop.setupCompleted, navigateTo]);

  const handleOpenCustomer = async (customerId: string) => {
    const [cust, meas] = await Promise.all([
      getCustomerById(customerId),
      listMeasurementsForCustomer(customerId),
    ]);
    if (!cust) return;
    setActiveCustomer(cust);
    setCustomerMeasurements(meas);
    navigateTo('customer_profile');
  };

  const handleSaveShopUpdates = async (updates: Partial<ShopProfile>) => {
    const updated = await saveShopProfile(updates);
    setShop(updated);
    await refreshData();
  };

  const handleLoadSampleShop = async () => {
    await seedSampleWorkshopData();
    await refreshData('', 'all', '');
    navigateTo('dashboard', true);
  };

  const handleStartMeasurementForCustomer = (customer: Customer) => {
    setActiveCustomer(customer);
    setEditingMeasurement(null);
    navigateTo('garment_selection');
  };

  const handleSelectTemplate = (tpl: GarmentTemplate) => {
    setActiveTemplate(tpl);
    setEditingMeasurement(null);
    navigateTo('measurement_entry');
  };

  const handleSaveMeasurement = async (payload: {
    template: GarmentTemplate;
    entryUnit: MeasurementUnit;
    items: MeasurementItem[];
    notes: string;
    existingGroupId?: string;
  }) => {
    if (!activeCustomer) return;
    const saved = await saveMeasurementVersion({
      customerId: activeCustomer.id,
      templateId: payload.template.id,
      garmentNameEn: payload.template.nameEn,
      garmentNameUr: payload.template.nameUr,
      imageKey: payload.template.imageKey,
      entryUnit: payload.entryUnit,
      items: payload.items,
      notes: payload.notes,
      existingGroupId: payload.existingGroupId,
    });
    const updatedMeasList = await listMeasurementsForCustomer(activeCustomer.id);
    setCustomerMeasurements(updatedMeasList);
    setActiveMeasurement(saved);
    setEditingMeasurement(null);
    await refreshData();
    navigateTo('measurement_preview');
  };

  const handleEditMeasurementAsNewVersion = (record: MeasurementRecord) => {
    const matchedTemplate =
      templates.find((tpl) => tpl.id === record.templateId) ?? templates[0];
    if (!matchedTemplate) return;
    setActiveTemplate(matchedTemplate);
    setEditingMeasurement(record);
    navigateTo('measurement_entry');
  };

  const handleOpenHistory = async (groupId: string) => {
    const versions = await getMeasurementHistoryByGroup(groupId);
    setHistoryVersions(versions);
    navigateTo('measurement_history');
  };

  const openOrGeneratePdfPreview = async (
    customer: Customer,
    record: MeasurementRecord,
    autoSaveToGallery = false
  ) => {
    const bytes = await generateMeasurementPdfBytes({
      shop,
      customer,
      record,
      displayUnit: shop.defaultUnit,
    });
    const fileName = buildPdfFileName(customer, record);
    const pdfId = `pdf_${record.id}`;

    if (autoSaveToGallery) {
      await savePdfDocumentRecord(
        {
          id: pdfId,
          customerId: customer.id,
          customerName: customer.fullName,
          customerPhone: customer.phone,
          measurementId: record.id,
          garmentName: record.garmentNameEn,
          fileName,
          fileSizeBytes: bytes.byteLength,
          createdAt: new Date().toISOString(),
        },
        bytes
      );
      await refreshData();
      setPdfStatusMessage(
        shop.language === 'ur' ? 'PDF گیلری میں محفوظ ہوگیا۔' : 'PDF saved to local gallery.'
      );
    } else {
      setPdfStatusMessage(null);
    }

    setActiveCustomer(customer);
    setActiveMeasurement(record);
    setActivePdfBytes(bytes);
    setActivePdfFileName(fileName);
    setActivePdfId(autoSaveToGallery ? pdfId : null);
    navigateTo('pdf_preview');
  };

  const handleOpenGalleryPdf = async (pdf: PdfDocumentRecord) => {
    const [cust, meas, bytes] = await Promise.all([
      getCustomerById(pdf.customerId),
      getMeasurementById(pdf.measurementId),
      loadPdfBlobLocal(pdf.id),
    ]);
    if (!cust || !meas) return;

    let finalBytes = bytes;
    if (!finalBytes) {
      finalBytes = await generateMeasurementPdfBytes({
        shop,
        customer: cust,
        record: meas,
        displayUnit: shop.defaultUnit,
      });
      await savePdfDocumentRecord(
        {
          id: pdf.id,
          customerId: cust.id,
          customerName: cust.fullName,
          customerPhone: cust.phone,
          measurementId: meas.id,
          garmentName: meas.garmentNameEn,
          fileName: pdf.fileName,
          fileSizeBytes: finalBytes.byteLength,
          createdAt: pdf.createdAt,
        },
        finalBytes
      );
      await refreshData();
    }

    setActiveCustomer(cust);
    setActiveMeasurement(meas);
    setActivePdfBytes(finalBytes);
    setActivePdfFileName(pdf.fileName);
    setActivePdfId(pdf.id);
    setPdfStatusMessage(null);
    navigateTo('pdf_preview');
  };

  const handleExportGalleryPdf = async (pdf: PdfDocumentRecord) => {
    let bytes = await loadPdfBlobLocal(pdf.id);
    if (!bytes) {
      const [cust, meas] = await Promise.all([
        getCustomerById(pdf.customerId),
        getMeasurementById(pdf.measurementId),
      ]);
      if (!cust || !meas) return;
      bytes = await generateMeasurementPdfBytes({
        shop,
        customer: cust,
        record: meas,
        displayUnit: shop.defaultUnit,
      });
    }
    await exportBinaryFile({
      fileName: pdf.fileName,
      bytes,
      mimeType: 'application/pdf',
    });
  };

  const handleShareGalleryPdf = async (pdf: PdfDocumentRecord) => {
    let bytes = await loadPdfBlobLocal(pdf.id);
    if (!bytes) {
      const [cust, meas] = await Promise.all([
        getCustomerById(pdf.customerId),
        getMeasurementById(pdf.measurementId),
      ]);
      if (!cust || !meas) return;
      bytes = await generateMeasurementPdfBytes({
        shop,
        customer: cust,
        record: meas,
        displayUnit: shop.defaultUnit,
      });
    }
    await shareBinaryFile({
      fileName: pdf.fileName,
      title: `${pdf.customerName} — ${pdf.garmentName}`,
      text: `Tailoring measurement PDF from ${shop.shopName || 'TailorMate'}`,
      bytes,
      mimeType: 'application/pdf',
    });
  };

  const handleRegenerateGalleryPdf = async (pdf: PdfDocumentRecord) => {
    const [cust, meas] = await Promise.all([
      getCustomerById(pdf.customerId),
      getMeasurementById(pdf.measurementId),
    ]);
    if (!cust || !meas) return;
    const bytes = await generateMeasurementPdfBytes({
      shop,
      customer: cust,
      record: meas,
      displayUnit: shop.defaultUnit,
    });
    await savePdfDocumentRecord(
      {
        id: pdf.id,
        customerId: cust.id,
        customerName: cust.fullName,
        customerPhone: cust.phone,
        measurementId: meas.id,
        garmentName: meas.garmentNameEn,
        fileName: pdf.fileName,
        fileSizeBytes: bytes.byteLength,
        createdAt: pdf.createdAt,
      },
      bytes
    );
    await refreshData();
  };

  const handleRequestSmsPermissions = async (): Promise<SmsPermissionsSnapshot> => {
    if (!isAndroidNativeRuntime()) {
      return smsPermissions;
    }
    const nextPerms = await TailorSms.requestSmsPermissions();
    setSmsPermissions(nextPerms);
    await refreshNativeSmsEnvironment();
    return nextPerms;
  };

  const handleSendImmediateSmsBatch = async (payload: {
    message: string;
    subscriptionId: number;
    simLabel: string;
    recipients: Array<{ customerId: string; customerName: string; phoneNumber: string }>;
  }): Promise<{ batchId: string; recipients: SmsRecipientRecord[] }> => {
    const metrics = analyzeSmsMessage(payload.message);
    const created = await createSmsBatchWithRecipients({
      mode: 'immediate',
      message: payload.message,
      encoding: metrics.encoding,
      segments: metrics.segments,
      subscriptionId: payload.subscriptionId,
      simLabel: payload.simLabel,
      scheduledAt: null,
      exactAlarmUsed: false,
      recipients: payload.recipients,
    });

    setLiveRecipientsByBatch((prev) => ({
      ...prev,
      [created.batch.id]: created.recipients,
    }));

    for (const r of created.recipients) {
      try {
        const res = await TailorSms.sendSingleSms({
          batchId: created.batch.id,
          recipientId: r.id,
          phoneNumber: r.phoneNumber,
          message: payload.message,
          subscriptionId: payload.subscriptionId,
        });
        if (!res.accepted) {
          await updateSmsRecipientStatus(
            r.id,
            'failed',
            res.errorCode || 'DISPATCH_REJECTED',
            res.errorMessage || 'Unable to send SMS via SIM.'
          );
        }
      } catch (err) {
        await updateSmsRecipientStatus(
          r.id,
          'failed',
          'NATIVE_CALL_FAILED',
          err instanceof Error ? err.message : 'Native SMS dispatch failed.'
        );
      }
      const latestRecs = await listSmsBatchRecipients(created.batch.id);
      setLiveRecipientsByBatch((prev) => ({
        ...prev,
        [created.batch.id]: latestRecs,
      }));
    }

    await refreshSmsData();
    const finalRecs = await listSmsBatchRecipients(created.batch.id);
    return { batchId: created.batch.id, recipients: finalRecs };
  };

  const handleRetrySmsRecipient = async (recipientId: string) => {
    const retryPayload = await markSmsRecipientForRetry(recipientId);
    if (!retryPayload) return;
    await refreshSmsData();
    try {
      const res = await TailorSms.sendSingleSms({
        batchId: retryPayload.recipient.batchId,
        recipientId: retryPayload.recipient.id,
        phoneNumber: retryPayload.recipient.phoneNumber,
        message: retryPayload.message,
        subscriptionId: retryPayload.subscriptionId,
      });
      if (!res.accepted) {
        await updateSmsRecipientStatus(
          retryPayload.recipient.id,
          'failed',
          res.errorCode || 'RETRY_REJECTED',
          res.errorMessage || 'Retry failed on SIM.'
        );
      }
    } catch (err) {
      await updateSmsRecipientStatus(
        retryPayload.recipient.id,
        'failed',
        'RETRY_ERROR',
        err instanceof Error ? err.message : 'Retry failed.'
      );
    }
    await refreshSmsData();
  };

  const handleScheduleSmsBatch = async (payload: {
    editingBatchId?: string;
    message: string;
    subscriptionId: number;
    simLabel: string;
    scheduledAtIso: string;
    scheduledAtEpochMs: number;
    recipients: Array<{ customerId: string; customerName: string; phoneNumber: string }>;
  }) => {
    const metrics = analyzeSmsMessage(payload.message);
    if (payload.editingBatchId) {
      const updated = await updateScheduledSmsBatch({
        batchId: payload.editingBatchId,
        message: payload.message,
        encoding: metrics.encoding,
        segments: metrics.segments,
        subscriptionId: payload.subscriptionId,
        simLabel: payload.simLabel,
        scheduledAt: payload.scheduledAtIso,
        exactAlarmUsed: smsPermissions.exactAlarm,
        recipients: payload.recipients,
      });
      if (updated) {
        const res = await TailorSms.scheduleSmsBatch({
          batchId: updated.batch.id,
          scheduledAtEpochMs: payload.scheduledAtEpochMs,
          message: payload.message,
          subscriptionId: payload.subscriptionId,
          simLabel: payload.simLabel,
          recipients: updated.recipients.map((r) => ({
            recipientId: r.id,
            customerId: r.customerId,
            customerName: r.customerName,
            phoneNumber: r.phoneNumber,
          })),
        });
        if (res.exactAlarmUsed !== updated.batch.exactAlarmUsed) {
          await updateScheduledSmsBatch({
            batchId: updated.batch.id,
            message: payload.message,
            encoding: metrics.encoding,
            segments: metrics.segments,
            subscriptionId: payload.subscriptionId,
            simLabel: payload.simLabel,
            scheduledAt: payload.scheduledAtIso,
            exactAlarmUsed: res.exactAlarmUsed,
            recipients: payload.recipients,
          });
        }
      }
    } else {
      const created = await createSmsBatchWithRecipients({
        mode: 'scheduled',
        message: payload.message,
        encoding: metrics.encoding,
        segments: metrics.segments,
        subscriptionId: payload.subscriptionId,
        simLabel: payload.simLabel,
        scheduledAt: payload.scheduledAtIso,
        exactAlarmUsed: smsPermissions.exactAlarm,
        recipients: payload.recipients,
      });
      await TailorSms.scheduleSmsBatch({
        batchId: created.batch.id,
        scheduledAtEpochMs: payload.scheduledAtEpochMs,
        message: payload.message,
        subscriptionId: payload.subscriptionId,
        simLabel: payload.simLabel,
        recipients: created.recipients.map((r) => ({
          recipientId: r.id,
          customerId: r.customerId,
          customerName: r.customerName,
          phoneNumber: r.phoneNumber,
        })),
      });
    }
    await refreshSmsData();
  };

  const handleCancelScheduledBatch = async (batchId: string) => {
    await TailorSms.cancelScheduledBatch({ batchId }).catch(() => undefined);
    await cancelScheduledSmsBatchRecord(batchId);
    await refreshSmsData();
  };

  const handleOpenSmsForCustomer = (customer: Customer) => {
    const valid = validateCustomerPhone(customer.phone).valid;
    setSmsSelectedCustomerIds(valid ? [customer.id] : []);
    void refreshNativeSmsEnvironment();
    navigateTo('sms_center');
  };

  if (!ready) {
    return <SplashScreen language={shop.language} onFinish={() => undefined} />;
  }

  if (dbError) {
    return (
      <div className="min-h-screen bg-[#0B1424] text-white flex items-center justify-center p-6">
        <div className="max-w-md rounded-3xl bg-[#101C30] border border-red-500/30 p-6 text-center space-y-3">
          <h1 className="font-display text-xl font-bold text-[#D6A64B]">TailorMate Storage Error</h1>
          <p className="text-sm text-[#CBD2DC]">{dbError}</p>
        </div>
      </div>
    );
  }

  if (screen === 'splash') {
    return <SplashScreen language={shop.language} onFinish={handleSplashFinish} />;
  }

  if (screen === 'welcome') {
    return (
      <WelcomeScreen
        language={shop.language}
        onChangeLanguage={(lang) => void handleSaveShopUpdates({ language: lang })}
        onContinue={() => navigateTo('shop_setup')}
        onOpenAboutDeveloper={() => navigateTo('about_developer')}
        onOpenHowToUse={() => navigateTo('how_to_use')}
        onOpenAboutTailorMate={() => navigateTo('about_tailormate')}
      />
    );
  }

  if (screen === 'about_developer') {
    return (
      <AboutDeveloperScreen
        language={shop.language}
        onChangeLanguage={(lang) => void handleSaveShopUpdates({ language: lang })}
        onBack={navigateBack}
        fromWelcome={!shop.setupCompleted}
      />
    );
  }

  if (screen === 'how_to_use') {
    return (
      <HowToUseScreen
        language={shop.language}
        onChangeLanguage={(lang) => void handleSaveShopUpdates({ language: lang })}
        onBack={navigateBack}
        showGetStarted={!shop.setupCompleted}
        onGetStarted={() => navigateTo('shop_setup')}
      />
    );
  }

  if (screen === 'about_tailormate') {
    return (
      <AboutTailorMateScreen
        language={shop.language}
        onChangeLanguage={(lang) => void handleSaveShopUpdates({ language: lang })}
        onBack={navigateBack}
        onOpenAboutDeveloper={() => navigateTo('about_developer')}
        fromWelcome={!shop.setupCompleted}
      />
    );
  }

  if (screen === 'shop_setup') {
    return (
      <ShopSetupScreen
        shop={shop}
        onBack={() => navigateTo('welcome', true)}
        onComplete={async (updates) => {
          await handleSaveShopUpdates(updates);
          navigateTo('dashboard', true);
        }}
      />
    );
  }

  if (screen === 'pdf_preview' && activeCustomer && activeMeasurement && activePdfBytes) {
    const previewLang = shop.language;
    return (
      <PdfPreviewScreen
        shop={shop}
        customer={activeCustomer}
        record={activeMeasurement}
        unit={shop.defaultUnit}
        pdfBytes={activePdfBytes}
        fileName={activePdfFileName}
        isSavedInGallery={Boolean(activePdfId && pdfs.some((p) => p.id === activePdfId))}
        statusMessage={pdfStatusMessage}
        onBack={navigateBack}
        onSaveToGallery={async () => {
          const pdfId = `pdf_${activeMeasurement.id}`;
          await savePdfDocumentRecord(
            {
              id: pdfId,
              customerId: activeCustomer.id,
              customerName: activeCustomer.fullName,
              customerPhone: activeCustomer.phone,
              measurementId: activeMeasurement.id,
              garmentName: activeMeasurement.garmentNameEn,
              fileName: activePdfFileName,
              fileSizeBytes: activePdfBytes.byteLength,
              createdAt: new Date().toISOString(),
            },
            activePdfBytes
          );
          setActivePdfId(pdfId);
          await refreshData();
          setPdfStatusMessage(
            previewLang === 'ur' ? 'PDF گیلری میں محفوظ ہوگیا۔' : 'Saved to in-app PDF Gallery.'
          );
        }}
        onExportPdf={async () => {
          const res = await exportBinaryFile({
            fileName: activePdfFileName,
            bytes: activePdfBytes,
            mimeType: 'application/pdf',
          });
          setPdfStatusMessage(
            previewLang === 'ur'
              ? `PDF محفوظ ہوگیا: ${res.exportedLocation}`
              : `Saved PDF to ${res.exportedLocation}`
          );
        }}
        onSharePdf={async () => {
          const result = await shareBinaryFile({
            fileName: activePdfFileName,
            title: `${activeCustomer.fullName} — ${activeMeasurement.garmentNameEn}`,
            text: `TailorMate measurement report from ${shop.shopName || 'TailorMate'}`,
            bytes: activePdfBytes,
            mimeType: 'application/pdf',
          });
          setPdfStatusMessage(
            result === 'shared'
              ? previewLang === 'ur'
                ? 'شیئر شیٹ کھل گئی۔'
                : 'Opened share dialog.'
              : previewLang === 'ur'
                ? 'فائل ڈاؤن لوڈ ہوگئی۔'
                : 'Downloaded PDF for sharing.'
          );
        }}
        onPrintPdf={async () => {
          const mode = await printPdfBytes({
            fileName: activePdfFileName,
            bytes: activePdfBytes,
          });
          setPdfStatusMessage(
            mode === 'native'
              ? previewLang === 'ur'
                ? 'پرنٹ ڈائیلاگ کھل گیا۔'
                : 'Opened system print dialog.'
              : null
          );
        }}
      />
    );
  }

  const lang = shop.language;
  const screenTitleMap: Record<ScreenName, string> = {
    splash: 'TailorMate',
    welcome: 'TailorMate',
    shop_setup: t(lang, 'setupShop'),
    dashboard: shop.shopName || 'TailorMate',
    add_customer: t(lang, 'addCustomer'),
    customer_list: t(lang, 'customerList'),
    customer_profile: activeCustomer?.fullName || t(lang, 'customerProfile'),
    edit_customer: t(lang, 'editCustomer'),
    garment_selection: t(lang, 'garmentSelection'),
    measurement_entry: editingMeasurement ? t(lang, 'editMeasurements') : t(lang, 'addMeasurements'),
    measurement_preview: t(lang, 'measurementPreview'),
    measurement_history: t(lang, 'measurementHistory'),
    pdf_preview: t(lang, 'preview'),
    pdf_gallery: t(lang, 'pdfGallery'),
    settings: t(lang, 'navSettings'),
    shop_profile: t(lang, 'shopInfo'),
    language_selection: t(lang, 'language'),
    unit_selection: t(lang, 'units'),
    backup_restore: t(lang, 'backupData'),
    sms_center: t(lang, 'smsCenter'),
    sms_schedule: t(lang, 'scheduleSms'),
    sms_history: t(lang, 'smsHistory'),
    about_developer: t(lang, 'aboutDeveloper'),
    how_to_use: t(lang, 'howToUse'),
    about_tailormate: t(lang, 'aboutTailorMate'),
  };

  const isDashboard = screen === 'dashboard';
  const showBack = !isDashboard && !['customer_list', 'garment_selection', 'pdf_gallery', 'settings'].includes(screen);

  return (
    <LayoutShell
      shop={shop}
      currentScreen={screen}
      title={screenTitleMap[screen]}
      subtitle={isDashboard ? shop.ownerName || t(lang, 'tagline') : undefined}
      showBack={showBack}
      onBack={navigateBack}
      onNavigate={(next) => {
        if (next === 'garment_selection' && !activeCustomer && customers.length > 0) {
          setActiveCustomer(customers[0]);
        }
        if (next === 'sms_center' || next === 'sms_schedule' || next === 'sms_history') {
          void refreshNativeSmsEnvironment();
          void refreshSmsData();
        }
        navigateTo(next);
      }}
      rightAction={
        isDashboard ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleSaveShopUpdates({ language: lang === 'en' ? 'ur' : 'en' })}
              className="min-h-[40px] px-2.5 rounded-xl bg-white/10 text-xs font-bold text-[#F8F7F3] hover:bg-white/15 inline-flex items-center gap-1.5"
              aria-label="Switch language"
            >
              <Globe className="h-3.5 w-3.5 text-[#D6A64B]" />
              <span>{lang === 'en' ? 'اردو' : 'EN'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('shop_profile')}
              className="h-9 w-9 rounded-full bg-[#D6A64B]/20 border border-[#D6A64B]/50 flex items-center justify-center overflow-hidden"
              aria-label={t(lang, 'shopInfo')}
            >
              {shop.logoDataUrl ? (
                <img src={shop.logoDataUrl} alt={shop.shopName} className="h-full w-full object-cover" />
              ) : (
                <Store className="h-4 w-4 text-[#D6A64B]" />
              )}
            </button>
          </div>
        ) : undefined
      }
    >
      {screen === 'dashboard' && (
        <DashboardScreen
          shop={shop}
          stats={stats}
          recentCustomers={customers}
          onNavigate={(next) => {
            if (next === 'garment_selection' && !activeCustomer && customers.length > 0) {
              setActiveCustomer(customers[0]);
            }
            if (next === 'sms_center' || next === 'sms_schedule' || next === 'sms_history') {
              void refreshNativeSmsEnvironment();
              void refreshSmsData();
            }
            navigateTo(next);
          }}
          onOpenCustomer={(id) => void handleOpenCustomer(id)}
        />
      )}

      {screen === 'add_customer' && (
        <AddCustomerScreen
          language={lang}
          onCheckDuplicate={(name, phone) => findPotentialDuplicateCustomer(name, phone)}
          onOpenExistingCustomer={(id) => void handleOpenCustomer(id)}
          onSave={async (input) => {
            const created = await createCustomer(input);
            await refreshData();
            await handleOpenCustomer(created.id);
          }}
        />
      )}

      {screen === 'customer_list' && (
        <CustomerListScreen
          language={lang}
          customers={customers}
          searchQuery={customerSearch}
          genderFilter={genderFilter}
          onSearchChange={setCustomerSearch}
          onGenderFilterChange={setGenderFilter}
          onOpenCustomer={(id) => void handleOpenCustomer(id)}
          onAddCustomer={() => navigateTo('add_customer')}
        />
      )}

      {screen === 'customer_profile' && activeCustomer && (
        <CustomerProfileScreen
          language={lang}
          unit={shop.defaultUnit}
          customer={activeCustomer}
          measurements={customerMeasurements}
          onEditCustomer={() => navigateTo('edit_customer')}
          onDeleteCustomer={async () => {
            await deleteCustomer(activeCustomer.id);
            setActiveCustomer(null);
            await refreshData();
            navigateTo('customer_list', true);
          }}
          onNewMeasurement={() => handleStartMeasurementForCustomer(activeCustomer)}
          onPreviewMeasurement={(rec) => {
            setActiveMeasurement(rec);
            navigateTo('measurement_preview');
          }}
          onEditMeasurementVersion={handleEditMeasurementAsNewVersion}
          onViewHistory={(groupId) => void handleOpenHistory(groupId)}
          onGeneratePdf={(rec) => void openOrGeneratePdfPreview(activeCustomer, rec, true)}
          onSendSms={() => handleOpenSmsForCustomer(activeCustomer)}
        />
      )}

      {screen === 'edit_customer' && activeCustomer && (
        <EditCustomerScreen
          language={lang}
          customer={activeCustomer}
          onSave={async (input) => {
            const updated = await updateCustomer(activeCustomer.id, input);
            if (updated) setActiveCustomer(updated);
            await refreshData();
            navigateBack();
          }}
        />
      )}

      {screen === 'garment_selection' && (
        <GarmentSelectionScreen
          language={lang}
          customers={customers}
          selectedCustomer={activeCustomer}
          templates={templates}
          recentMeasurements={recentMeasurements}
          onSelectCustomer={(cid) => {
            const found = customers.find((c) => c.id === cid) ?? null;
            setActiveCustomer(found);
          }}
          onSelectGarment={handleSelectTemplate}
          onUpdateTemplateFields={async (templateId: string, fields: TemplateField[]) => {
            await updateTemplateFields(templateId, fields);
            await refreshData();
          }}
          onOpenMeasurementPreview={async (rec, cid) => {
            const cust = await getCustomerById(cid);
            if (!cust) return;
            setActiveCustomer(cust);
            setActiveMeasurement(rec);
            navigateTo('measurement_preview');
          }}
          onAddCustomer={() => navigateTo('add_customer')}
        />
      )}

      {screen === 'measurement_entry' && activeCustomer && activeTemplate && (
        <MeasurementEntryScreen
          language={lang}
          defaultUnit={shop.defaultUnit}
          customer={activeCustomer}
          templates={templates}
          activeTemplate={activeTemplate}
          editingRecord={editingMeasurement}
          onSwitchTemplate={(tpl) => {
            setActiveTemplate(tpl);
            setEditingMeasurement(null);
          }}
          onSave={handleSaveMeasurement}
        />
      )}

      {screen === 'measurement_preview' && activeCustomer && activeMeasurement && (
        <MeasurementPreviewScreen
          shop={shop}
          customer={activeCustomer}
          record={activeMeasurement}
          unit={shop.defaultUnit}
          onPreviewPdf={() => openOrGeneratePdfPreview(activeCustomer, activeMeasurement, false)}
          onSavePdf={() => openOrGeneratePdfPreview(activeCustomer, activeMeasurement, true)}
          onEditNewVersion={() => handleEditMeasurementAsNewVersion(activeMeasurement)}
          onOpenHistory={() => void handleOpenHistory(activeMeasurement.groupId)}
        />
      )}

      {screen === 'measurement_history' && activeCustomer && (
        <MeasurementHistoryScreen
          language={lang}
          unit={shop.defaultUnit}
          customer={activeCustomer}
          versions={historyVersions}
          onPreviewRecord={(rec) => {
            setActiveMeasurement(rec);
            navigateTo('measurement_preview');
          }}
          onEditAsNewVersion={handleEditMeasurementAsNewVersion}
          onGeneratePdf={(rec) => void openOrGeneratePdfPreview(activeCustomer, rec, true)}
        />
      )}

      {screen === 'pdf_gallery' && (
        <PdfGalleryScreen
          language={lang}
          pdfs={pdfs}
          searchQuery={pdfSearch}
          onSearchChange={setPdfSearch}
          onPreviewPdf={handleOpenGalleryPdf}
          onExportPdf={handleExportGalleryPdf}
          onSharePdf={handleShareGalleryPdf}
          onRegeneratePdf={handleRegenerateGalleryPdf}
          onDeletePdf={async (id) => {
            await deletePdfDocument(id);
            await refreshData();
          }}
        />
      )}

      {screen === 'settings' && (
        <SettingsScreen
          shop={shop}
          onNavigate={(next) => navigateTo(next)}
          onToggleTheme={() =>
            void handleSaveShopUpdates({ theme: shop.theme === 'dark' ? 'light' : 'dark' })
          }
        />
      )}

      {screen === 'shop_profile' && (
        <ShopProfileScreen shop={shop} onSave={handleSaveShopUpdates} />
      )}

      {screen === 'language_selection' && (
        <LanguageScreen
          language={lang}
          onSelectLanguage={async (nextLang: Language) => {
            await handleSaveShopUpdates({ language: nextLang });
          }}
        />
      )}

      {screen === 'unit_selection' && (
        <UnitScreen
          language={lang}
          unit={shop.defaultUnit}
          onSelectUnit={async (nextUnit: MeasurementUnit) => {
            await handleSaveShopUpdates({ defaultUnit: nextUnit });
          }}
        />
      )}

      {screen === 'backup_restore' && (
        <BackupRestoreScreen
          language={lang}
          onExportJsonBackup={async () => {
            const payload = await exportFullBackup();
            const fileName = `TailorMate_Backup_${new Date().toISOString().slice(0, 10)}.json`;
            return exportTextBackupFile(fileName, JSON.stringify(payload, null, 2));
          }}
          onExportSqliteFile={async () => {
            const bytes = await exportSqliteBytes();
            const fileName = `TailorMate_DB_${new Date().toISOString().slice(0, 10)}.sqlite`;
            const res = await exportBinaryFile({
              fileName,
              bytes,
              mimeType: 'application/x-sqlite3',
            });
            return res.exportedLocation;
          }}
          onValidateBackupFile={(rawText) => {
            try {
              return validateBackupPayload(JSON.parse(rawText));
            } catch {
              return { valid: false, error: 'Invalid JSON syntax.' };
            }
          }}
          onRestoreBackup={async (payload: BackupPayload) => {
            await restoreFromBackup(payload);
            await refreshData('', 'all', '');
          }}
        />
      )}

      {screen === 'sms_center' && (
        <SmsCenterScreen
          language={lang}
          message={smsMessage}
          onChangeMessage={setSmsMessage}
          customers={customers}
          selectedCustomerIds={smsSelectedCustomerIds}
          onChangeSelectedIds={setSmsSelectedCustomerIds}
          templates={smsTemplates}
          onSaveTemplate={async (title, body) => {
            await saveSmsTemplate(title, body);
            await refreshSmsData();
          }}
          onDeleteTemplate={async (id) => {
            await deleteSmsTemplate(id);
            await refreshSmsData();
          }}
          sims={smsSims}
          selectedSubscriptionId={smsSubscriptionId}
          onChangeSubscriptionId={setSmsSubscriptionId}
          airplaneMode={smsAirplaneMode}
          hasActiveSim={smsHasActiveSim}
          isAndroidNative={androidNative}
          permissions={smsPermissions}
          onRequestPermissions={handleRequestSmsPermissions}
          onSendImmediateBatch={handleSendImmediateSmsBatch}
          liveRecipientsByBatch={liveRecipientsByBatch}
          historyCount={smsRecipients.length}
          onNavigate={(next) => {
            void refreshSmsData();
            navigateTo(next);
          }}
        />
      )}

      {screen === 'sms_schedule' && (
        <SmsScheduleScreen
          language={lang}
          message={smsMessage}
          onChangeMessage={setSmsMessage}
          customers={customers}
          selectedCustomerIds={smsSelectedCustomerIds}
          onChangeSelectedIds={setSmsSelectedCustomerIds}
          templates={smsTemplates}
          onSaveTemplate={async (title, body) => {
            await saveSmsTemplate(title, body);
            await refreshSmsData();
          }}
          onDeleteTemplate={async (id) => {
            await deleteSmsTemplate(id);
            await refreshSmsData();
          }}
          sims={smsSims}
          selectedSubscriptionId={smsSubscriptionId}
          onChangeSubscriptionId={setSmsSubscriptionId}
          airplaneMode={smsAirplaneMode}
          hasActiveSim={smsHasActiveSim}
          isAndroidNative={androidNative}
          permissions={smsPermissions}
          onRequestPermissions={handleRequestSmsPermissions}
          onOpenExactAlarmSettings={async () => {
            await TailorSms.openExactAlarmSettings().catch(() => undefined);
          }}
          scheduledBatches={scheduledBatches}
          onScheduleBatch={handleScheduleSmsBatch}
          onCancelScheduledBatch={handleCancelScheduledBatch}
          historyCount={smsRecipients.length}
          onNavigate={(next) => {
            void refreshSmsData();
            navigateTo(next);
          }}
        />
      )}

      {screen === 'sms_history' && (
        <SmsHistoryScreen
          language={lang}
          recipients={smsRecipients}
          onRetryRecipient={handleRetrySmsRecipient}
          onNavigate={(next) => {
            void refreshSmsData();
            navigateTo(next);
          }}
        />
      )}
    </LayoutShell>
  );
}
