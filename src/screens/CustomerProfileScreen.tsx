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
      <section className="tm-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {customer.avatarDataUrl ? (
              <img
                src={customer.avatarDataUrl}
                alt={customer.fullName}
                className="h-14 w-14 sm:h-16 sm:w-16 rounded-full object-cover border border-[#D6A64B]/50 shrink-0"
              />
            ) : (
              <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-[#0B1424] dark:bg-[#17263B] border border-transparent dark:border-white/10 text-[#D6A64B] flex items-center justify-center font-display text-xl sm:text-2xl font-semibold shrink-0">
                {customer.fullName.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0B1424] dark:text-[#F8F7F3] tracking-tight truncate">
                {customer.fullName}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5B6678] dark:text-[#9BA8BA]">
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
                <span className="tabular-nums">
                  {t(language, 'created')}: {new Date(customer.createdAt).toLocaleDateString()}
                </span>
              </div>
              {customer.notes && (
                <p className="mt-2 text-xs text-[#515C6E] dark:text-[#9BA8BA] leading-relaxed">
                  {customer.notes}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onEditCustomer}
              className="tm-btn-secondary min-h-[42px] px-3.5 text-xs"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{t(language, 'editCustomer')}</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl border border-red-500/25 text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
              aria-label={t(language, 'deleteCustomer')}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#0B1424]/8 dark:border-white/8 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onNewMeasurement}
            className="tm-btn-primary w-full sm:w-auto min-h-[46px] px-5 text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>{t(language, 'takeMeasurement')}</span>
          </button>

          {onSendSms && (
            <button
              type="button"
              onClick={onSendSms}
              className="tm-btn-secondary w-full sm:w-auto min-h-[46px] px-5 text-sm"
            >
              <MessageSquare className="h-4 w-4 text-[#D6A64B]" />
              <span>{t(language, 'sendSms')}</span>
            </button>
          )}
        </div>
      </section>

      {/* Saved Measurement Records */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5B6678] dark:text-[#9BA8BA]">
            {t(language, 'measurements')} ({measurements.length})
          </h3>
        </div>

        {measurements.length === 0 ? (
          <div className="tm-card p-8 text-center">
            <Ruler className="h-7 w-7 text-[#D6A64B] mx-auto mb-2.5 stroke-[1.75]" />
            <p className="text-sm text-[#5B6678] dark:text-[#9BA8BA]">
              {t(language, 'noMeasurementsYet')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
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
                  className="tm-card p-4 sm:p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-base font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
                          {title}
                        </h4>
                        <div className="mt-0.5 text-xs text-[#647082] dark:text-[#9BA8BA] tabular-nums">
                          {t(language, 'versionLabel')} {record.version} · {dateStr}
                        </div>
                      </div>
                    </div>

                    {/* Key Tabular Preview Metrics */}
                    <div className="mt-3.5 grid grid-cols-3 gap-x-3 gap-y-2.5 pt-3 border-t border-[#0B1424]/8 dark:border-white/8">
                      {record.items.slice(0, 6).map((item) => {
                        const dual = formatDualUnit(item.valueInInches, unit);
                        return (
                          <div key={item.key} className="min-w-0">
                            <div className="text-[11px] text-[#647082] dark:text-[#9BA8BA] truncate">
                              {language === 'ur' ? item.labelUr : item.labelEn}
                            </div>
                            <div className="font-mono text-xs font-medium text-[#0B1424] dark:text-[#F8F7F3] tabular-nums mt-0.5">
                              {dual.primary}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {record.notes && (
                      <p className="mt-3 text-xs text-[#515C6E] dark:text-[#9BA8BA] line-clamp-2 leading-relaxed">
                        {record.notes}
                      </p>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#0B1424]/8 dark:border-white/8">
                    <button
                      type="button"
                      onClick={() => onPreviewMeasurement(record)}
                      className="min-h-[40px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1424] dark:bg-[#17263B] border border-transparent dark:border-white/10 text-[#F8F7F3] px-3 text-xs font-semibold hover:opacity-90 transition-opacity"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#D6A64B]" />
                      <span>{t(language, 'preview')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onGeneratePdf(record)}
                      className="tm-btn-primary min-h-[40px] flex-1 px-3 text-xs"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>{t(language, 'savePdf')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditMeasurementVersion(record)}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#0B1424]/14 dark:border-white/14 text-[#0B1424] dark:text-[#F8F7F3] hover:border-[#D6A64B]/55 transition-colors"
                      title={t(language, 'editMeasurements')}
                      aria-label={t(language, 'editMeasurements')}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onViewHistory(record.groupId)}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#0B1424]/14 dark:border-white/14 text-[#0B1424] dark:text-[#F8F7F3] hover:border-[#D6A64B]/55 transition-colors"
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
