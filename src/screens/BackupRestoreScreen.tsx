import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  DatabaseBackup,
  Download,
  Upload,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { t } from '../i18n/translations';
import { BackupPayload, Language } from '../types/models';

interface BackupRestoreScreenProps {
  language: Language;
  onExportJsonBackup: () => Promise<string>;
  onExportSqliteFile: () => Promise<string>;
  onValidateBackupFile: (
    rawText: string
  ) => { valid: true; payload: BackupPayload } | { valid: false; error: string };
  onRestoreBackup: (payload: BackupPayload) => Promise<void>;
}

export const BackupRestoreScreen: React.FC<BackupRestoreScreenProps> = ({
  language,
  onExportJsonBackup,
  onExportSqliteFile,
  onValidateBackupFile,
  onRestoreBackup,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pendingPayload, setPendingPayload] = useState<BackupPayload | null>(null);

  const handleExportJson = async () => {
    setErrorMsg(null);
    try {
      const location = await onExportJsonBackup();
      setStatusMsg(
        language === 'ur'
          ? `بیک اپ کامیابی سے محفوظ ہوگیا: ${location}`
          : `Backup exported successfully to ${location}`
      );
    } catch {
      setErrorMsg('Could not export backup file.');
    }
  };

  const handleExportSqlite = async () => {
    setErrorMsg(null);
    try {
      const location = await onExportSqliteFile();
      setStatusMsg(
        language === 'ur'
          ? `SQLite ڈیٹا بیس ایکسپورٹ ہوگیا: ${location}`
          : `Raw SQLite database exported to ${location}`
      );
    } catch {
      setErrorMsg('Could not export SQLite database file.');
    }
  };

  const handleFileChosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const result = onValidateBackupFile(JSON.stringify(parsed));
      if (!result.valid) {
        setErrorMsg(result.error);
        return;
      }
      setPendingPayload(result.payload);
    } catch {
      setErrorMsg(
        language === 'ur'
          ? 'منتخب فائل خراب ہے یا درست TailorMate بیک اپ نہیں ہے۔'
          : 'Corrupted or invalid backup file. Existing records were not modified.'
      );
    }
  };

  const confirmRestore = async () => {
    if (!pendingPayload) return;
    const payload = pendingPayload;
    setPendingPayload(null);
    try {
      await onRestoreBackup(payload);
      setStatusMsg(
        language === 'ur'
          ? `${payload.customers.length} گاہک اور ${payload.measurements.length} پیمائشیں کامیابی سے بحال ہوگئیں۔`
          : `Restored ${payload.customers.length} customers and ${payload.measurements.length} measurement records.`
      );
    } catch {
      setErrorMsg('Restore failed safely; no data was corrupted.');
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-5">
      {/* Warning Banner */}
      <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4 flex items-start gap-3">
        <AlertTriangle className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm leading-relaxed text-[#0B1424] dark:text-[#F8F7F3]">
          {t(language, 'backupWarning')}
        </p>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 flex items-center gap-2.5 text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-300"
        >
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-red-500/10 border border-red-500/30 p-3.5 text-xs sm:text-sm font-medium text-red-700 dark:text-red-300"
        >
          {errorMsg}
        </div>
      )}

      {/* Export Section */}
      <section className="tm-card p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
          <DatabaseBackup className="h-4.5 w-4.5 text-[#D6A64B]" />
          <span>{t(language, 'backupData')}</span>
        </div>

        <button
          type="button"
          onClick={() => void handleExportJson()}
          className="tm-btn-primary w-full min-h-[48px] text-sm"
        >
          <Download className="h-4 w-4" />
          <span>{t(language, 'exportBackupBtn')}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleExportSqlite()}
          className="tm-btn-secondary w-full min-h-[44px] text-xs"
        >
          <Download className="h-4 w-4 text-[#D6A64B]" />
          <span>Export Raw SQLite (.sqlite)</span>
        </button>
      </section>

      {/* Restore Section */}
      <section className="tm-card p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
          <Upload className="h-4.5 w-4.5 text-[#D6A64B]" />
          <span>{t(language, 'restoreData')}</span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChosen}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#0B1424] dark:bg-[#17263B] border border-transparent dark:border-white/12 text-[#F8F7F3] font-semibold text-sm hover:opacity-90 active:scale-[0.985] transition"
        >
          <Upload className="h-4 w-4 text-[#D6A64B]" />
          <span>{t(language, 'restoreBackupBtn')}</span>
        </button>
      </section>

      <ConfirmDialog
        open={Boolean(pendingPayload)}
        title={t(language, 'restoreConfirmTitle')}
        message={`${t(language, 'restoreConfirmBody')} (${pendingPayload?.customers.length ?? 0} customers, ${
          pendingPayload?.measurements.length ?? 0
        } measurements)`}
        confirmLabel={t(language, 'confirm')}
        cancelLabel={t(language, 'cancel')}
        destructive
        onConfirm={() => void confirmRestore()}
        onCancel={() => setPendingPayload(null)}
      />
    </div>
  );
};
