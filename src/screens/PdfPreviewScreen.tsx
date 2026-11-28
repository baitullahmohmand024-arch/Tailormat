import React, { useEffect, useMemo } from 'react';
import { CheckCircle2, Download, FileText, Printer, Share2 } from 'lucide-react';
import { t } from '../i18n/translations';
import { Customer, MeasurementRecord, MeasurementUnit, ShopProfile } from '../types/models';
import { formatDualUnit } from '../utils/units';

interface PdfPreviewScreenProps {
  shop: ShopProfile;
  customer: Customer;
  record: MeasurementRecord;
  unit: MeasurementUnit;
  pdfBytes: Uint8Array;
  fileName: string;
  isSavedInGallery: boolean;
  statusMessage: string | null;
  onSaveToGallery: () => Promise<void>;
  onExportPdf: () => Promise<void>;
  onSharePdf: () => Promise<void>;
}

export const PdfPreviewScreen: React.FC<PdfPreviewScreenProps> = ({
  shop,
  customer,
  record,
  unit,
  pdfBytes,
  fileName,
  isSavedInGallery,
  statusMessage,
  onSaveToGallery,
  onExportPdf,
  onSharePdf,
}) => {
  const lang = shop.language;

  const blobUrl = useMemo(() => {
    const ab = pdfBytes.buffer.slice(pdfBytes.byteOffset, pdfBytes.byteOffset + pdfBytes.byteLength) as ArrayBuffer;
    const blob = new Blob([ab], { type: 'application/pdf' });
    return URL.createObjectURL(blob);
  }, [pdfBytes]);

  useEffect(() => {
    return () => {
      URL.revokeObjectURL(blobUrl);
    };
  }, [blobUrl]);

  const sizeKb = Math.max(1, Math.round(pdfBytes.byteLength / 1024));

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* File Info Strip + Primary Actions */}
      <div className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-11 w-11 rounded-xl bg-red-600/10 text-red-600 flex items-center justify-center shrink-0">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#0B1424] dark:text-white truncate">{fileName}</div>
            <div className="text-xs text-[#8C96A5] tabular-nums">
              {sizeKb} KB · {customer.fullName} · {record.garmentNameEn}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void onSaveToGallery()}
            disabled={isSavedInGallery}
            className={`min-h-[44px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
              isSavedInGallery
                ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-400'
                : 'bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{isSavedInGallery ? (lang === 'ur' ? 'محفوظ ہوگیا' : 'Saved in Gallery') : t(lang, 'savePdf')}</span>
          </button>

          <button
            type="button"
            onClick={() => void onExportPdf()}
            className="min-h-[44px] px-4 rounded-xl bg-[#0B1424] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90"
          >
            <Download className="h-4 w-4 text-[#D6A64B]" />
            <span>{t(lang, 'exportPdf')}</span>
          </button>

          <button
            type="button"
            onClick={() => void onSharePdf()}
            className="min-h-[44px] px-4 rounded-xl border border-[#0B1424]/15 dark:border-white/15 text-[#0B1424] dark:text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#D6A64B]"
          >
            <Share2 className="h-4 w-4 text-[#D6A64B]" />
            <span>{t(lang, 'sharePdf')}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[#0B1424]/15 dark:border-white/15 text-[#0B1424] dark:text-white inline-flex items-center justify-center hover:border-[#D6A64B]"
            title={t(lang, 'printSheet')}
            aria-label={t(lang, 'printSheet')}
          >
            <Printer className="h-4 w-4" />
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-300">
          {statusMessage}
        </div>
      )}

      {/* Embedded PDF Viewer (Desktop/Modern Browsers) + Print-Ready Visual Sheet (Android WebView fallback) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/10 dark:border-white/10 overflow-hidden shadow-sm">
          <div className="px-4 py-2.5 bg-[#0B1424] text-[#D6A64B] text-xs font-bold">
            {lang === 'ur' ? 'مقامی PDF دستاویز' : 'Local PDF Document Preview'}
          </div>
          <iframe
            src={blobUrl}
            title={fileName}
            className="w-full h-[520px] bg-white"
          />
        </div>

        {/* Crisp HTML Print Preview Card (always legible even if WebView blocks inline PDF plugin) */}
        <div className="rounded-2xl bg-white text-[#0B1424] border border-[#0B1424]/15 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-center pb-3 border-b-2 border-[#D6A64B]">
              <h3 className="font-display text-xl font-bold uppercase text-[#0B1424]">
                {shop.shopName || 'SK TAILORS'}
              </h3>
              <p className="text-xs text-[#4B5565]">{shop.pdfTagline}</p>
            </div>

            <div className="mt-4 text-xs space-y-1">
              <div>
                <span className="text-[#8C96A5]">Customer:</span>{' '}
                <strong className="text-[#0B1424]">{customer.fullName}</strong>
              </div>
              <div>
                <span className="text-[#8C96A5]">Phone:</span>{' '}
                <span className="font-mono tabular-nums">{customer.phone || '—'}</span>
              </div>
              <div>
                <span className="text-[#8C96A5]">Garment:</span>{' '}
                <strong>
                  {record.garmentNameEn} (v{record.version})
                </strong>
              </div>
            </div>

            <div className="mt-4 divide-y divide-[#0B1424]/8">
              {record.items.map((item) => {
                const dual = formatDualUnit(item.valueInInches, unit);
                return (
                  <div key={item.key} className="py-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#4B5565]">{item.labelEn}</span>
                    <span className="font-mono font-bold text-[#0B1424] tabular-nums">
                      {dual.combined}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-3 border-t border-[#D6A64B]/50 text-center font-display italic text-xs text-[#4B5565]">
            Thank you for choosing {shop.shopName || 'TailorMate'}
          </div>
        </div>
      </div>
    </div>
  );
};
