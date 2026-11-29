import React, { useState } from 'react';
import {
  Edit3,
  Eye,
  FileText,
  History,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Ruler,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { t } from '../i18n/translations';
import { Customer, Language, MeasurementRecord, MeasurementUnit } from '../types/models';
import { formatDualUnit } from '../utils/units';

interface CustomerProfileScreenProps {
  language: Language;
  unit: MeasurementUnit;
  customer: Customer;
  measurements: MeasurementRecord[];
  onEditCustomer: () => void;
  onDeleteCustomer: () => Promise<void>;
  onNewMeasurement: () => void;
  onPreviewMeasurement: (record: MeasurementRecord) => void;
  onEditMeasurementVersion: (record: MeasurementRecord) => void;
  onViewHistory: (groupId: string) => void;
  onGeneratePdf: (record: MeasurementRecord) => void;
  onSendSms?: () => void;
}

export const CustomerProfileScreen: React.FC<CustomerProfileScreenProps> = ({
  language,
  unit,
  customer,
  measurements,
  onEditCustomer,
  onDeleteCustomer,
  onNewMeasurement,
  onPreviewMeasurement,
  onEditMeasurementVersion,
  onViewHistory,
  onGeneratePdf,
  onSendSms,
}) => {
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Customer Header Card */}
      <section className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {customer.avatarDataUrl ? (
              <img
                src={customer.avatarDataUrl}
                alt={customer.fullName}
                className="h-16 w-16 rounded-full object-cover border-2 border-[#D6A64B] shrink-0"
              />
            ) : (
              <div className="h-16 w-16 rounded-full bg-[#0B1424] text-[#D6A64B] flex items-center justify-center font-display text-2xl font-bold shrink-0">
                {customer.fullName.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1424] dark:text-white truncate">
                {customer.fullName}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#4B5565] dark:text-[#CBD2DC]">
                {customer.phone && (
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Phone className="h-3.5 w-3.5 text-[#D6A64B]" />
                    {customer.phone}
                  </span>
                )}
                {customer.address && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#D6A64B]" />
                      {customer.address}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{customer.gender === 'male' ? t(language, 'male') : t(language, 'female')}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {t(language, 'created')}: {new Date(customer.createdAt).toLocaleDateString()}
                </span>
              </div>
              {customer.notes && (
                <p className="mt-2 text-xs text-[#4B5565] dark:text-[#CBD2DC] leading-relaxed">
                  {customer.notes}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onEditCustomer}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#0B1424]/15 dark:border-white/15 px-3.5 py-2 text-xs font-semibold text-[#0B1424] dark:text-[#F8F7F3] hover:border-[#D6A64B] transition-colors"
            >
              <Edit3 className="h-4 w-4" />
              <span>{t(language, 'editCustomer')}</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
              aria-label={t(language, 'deleteCustomer')}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#0B1424]/8 dark:border-white/10 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onNewMeasurement}
            className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] px-6 font-bold text-sm shadow-sm transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>{t(language, 'takeMeasurement')}</span>
          </button>

          {onSendSms && (
            <button
              type="button"
              onClick={onSendSms}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl border border-[#D6A64B] text-[#0B1424] dark:text-[#F8F7F3] px-5 font-bold text-sm hover:bg-[#D6A64B]/10 transition-colors"
            >
              <MessageSquare className="h-4 w-4 text-[#D6A64B]" />
              <span>{t(language, 'sendSms')}</span>
            </button>
          )}
        </div>
      </section>

      {/* Saved Measurement Records List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0B1424] dark:text-[#F8F7F3]">
            {t(language, 'measurements')} ({measurements.length})
          </h3>
        </div>

        {measurements.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-8 text-center">
            <Ruler className="h-8 w-8 text-[#D6A64B] mx-auto mb-2" />
            <p className="text-sm text-[#4B5565] dark:text-[#CBD2DC]">{t(language, 'noMeasurementsYet')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {measurements.map((record) => {
              const title = language === 'ur' ? record.garmentNameUr : record.garmentNameEn;
              const dateStr = new Date(record.createdAt).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              });

              return (
                <div
                  key={record.id}
                  className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-base font-bold text-[#0B1424] dark:text-white">{title}</h4>
                        <div className="mt-0.5 text-xs text-[#8C96A5] tabular-nums">
                          {t(language, 'versionLabel')} {record.version} · {dateStr}
                        </div>
                      </div>
                    </div>

                    {/* Key Preview Metrics */}
                    <div className="mt-3 grid grid-cols-3 gap-2 pt-3 border-t border-[#0B1424]/6 dark:border-white/10">
                      {record.items.slice(0, 6).map((item) => {
                        const dual = formatDualUnit(item.valueInInches, unit);
                        return (
                          <div key={item.key} className="min-w-0">
                            <div className="text-[11px] text-[#8C96A5] truncate">
                              {language === 'ur' ? item.labelUr : item.labelEn}
                            </div>
                            <div className="font-mono text-xs font-semibold text-[#0B1424] dark:text-[#F8F7F3] tabular-nums">
                              {dual.primary}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {record.notes && (
                      <p className="mt-2.5 text-xs text-[#4B5565] dark:text-[#CBD2DC] line-clamp-2">
                        {record.notes}
                      </p>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#0B1424]/6 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => onPreviewMeasurement(record)}
                      className="min-h-[40px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1424] dark:bg-white/10 text-white px-3 text-xs font-semibold hover:opacity-90 transition-opacity"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#D6A64B]" />
                      <span>{t(language, 'preview')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onGeneratePdf(record)}
                      className="min-h-[40px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D6A64B] text-[#0B1424] px-3 text-xs font-bold hover:bg-[#E7C170] transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>{t(language, 'savePdf')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditMeasurementVersion(record)}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#0B1424]/15 dark:border-white/15 text-[#0B1424] dark:text-[#F8F7F3] hover:border-[#D6A64B]"
                      title={t(language, 'editMeasurements')}
                      aria-label={t(language, 'editMeasurements')}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onViewHistory(record.groupId)}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#0B1424]/15 dark:border-white/15 text-[#0B1424] dark:text-[#F8F7F3] hover:border-[#D6A64B]"
                      title={t(language, 'viewHistory')}
                      aria-label={t(language, 'viewHistory')}
                    >
                      <History className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title={t(language, 'deleteCustomer')}
        message={t(language, 'deleteCustomerConfirm')}
        confirmLabel={t(language, 'delete')}
        cancelLabel={t(language, 'cancel')}
        destructive
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          void onDeleteCustomer();
        }}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
};
