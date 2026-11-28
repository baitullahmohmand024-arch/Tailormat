import React from 'react';
import { Clock, Edit3, Eye, FileText } from 'lucide-react';
import { t } from '../i18n/translations';
import { Customer, Language, MeasurementRecord, MeasurementUnit } from '../types/models';
import { formatDualUnit, formatMeasureNumber, fromCanonicalInches } from '../utils/units';

interface MeasurementHistoryScreenProps {
  language: Language;
  unit: MeasurementUnit;
  customer: Customer;
  versions: MeasurementRecord[];
  onPreviewRecord: (record: MeasurementRecord) => void;
  onEditAsNewVersion: (record: MeasurementRecord) => void;
  onGeneratePdf: (record: MeasurementRecord) => void;
}

export const MeasurementHistoryScreen: React.FC<MeasurementHistoryScreenProps> = ({
  language,
  unit,
  customer,
  versions,
  onPreviewRecord,
  onEditAsNewVersion,
  onGeneratePdf,
}) => {
  // versions are sorted newest-first (vN down to v1)
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-4 flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0B1424] dark:text-white">
            {customer.fullName}
          </h2>
          <p className="text-xs text-[#8C96A5]">
            {versions[0]
              ? `${language === 'ur' ? versions[0].garmentNameUr : versions[0].garmentNameEn} · ${versions.length} ${
                  language === 'ur' ? 'ورژن محفوظ' : 'saved revisions'
                }`
              : ''}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {versions.map((ver, idx) => {
          const prevVersion = versions[idx + 1] ?? null;
          const dateLabel = new Date(ver.createdAt).toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });

          return (
            <div
              key={ver.id}
              className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-4 sm:p-5 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#0B1424]/8 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#0B1424] text-[#D6A64B] dark:bg-[#D6A64B] dark:text-[#0B1424]">
                    v{ver.version}
                  </span>
                  <span className="text-xs text-[#8C96A5] inline-flex items-center gap-1 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {dateLabel}
                  </span>
                </div>

                {idx === 0 && (
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {language === 'ur' ? 'موجودہ ورژن' : 'Latest Revision'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {ver.items.map((item) => {
                  const dual = formatDualUnit(item.valueInInches, unit);
                  const oldItem = prevVersion?.items.find((p) => p.key === item.key);
                  let deltaText = '';
                  if (oldItem) {
                    const diff = fromCanonicalInches(item.valueInInches - oldItem.valueInInches, unit);
                    if (Math.abs(diff) > 0.01) {
                      deltaText = `${diff > 0 ? '+' : ''}${formatMeasureNumber(diff, 2)}`;
                    }
                  }

                  return (
                    <div key={item.key} className="rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] px-3 py-2">
                      <div className="text-[11px] text-[#8C96A5] truncate">
                        {language === 'ur' ? item.labelUr : item.labelEn}
                      </div>
                      <div className="flex items-baseline justify-between gap-1 mt-0.5">
                        <span className="font-mono text-sm font-bold text-[#0B1424] dark:text-white tabular-nums">
                          {dual.primary}
                        </span>
                        {deltaText && (
                          <span className="font-mono text-[11px] font-semibold text-[#B8872E] dark:text-[#D6A64B] tabular-nums">
                            {deltaText}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {ver.notes && (
                <p className="text-xs text-[#4B5565] dark:text-[#CBD2DC]">{ver.notes}</p>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#0B1424]/8 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => onPreviewRecord(ver)}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#0B1424] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Eye className="h-3.5 w-3.5 text-[#D6A64B]" />
                  <span>{t(language, 'preview')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEditAsNewVersion(ver)}
                  className="min-h-[40px] px-3.5 rounded-xl border border-[#0B1424]/15 dark:border-white/15 text-xs font-semibold text-[#0B1424] dark:text-white inline-flex items-center gap-1.5"
                >
                  <Edit3 className="h-3.5 w-3.5 text-[#D6A64B]" />
                  <span>{t(language, 'editMeasurements')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onGeneratePdf(ver)}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#D6A64B] text-[#0B1424] text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>{t(language, 'savePdf')}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
