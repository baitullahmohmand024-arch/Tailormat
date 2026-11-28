import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Download,
  Eye,
  FileText,
  RefreshCw,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { t } from '../i18n/translations';
import { Language, PdfDocumentRecord } from '../types/models';

interface PdfGalleryScreenProps {
  language: Language;
  pdfs: PdfDocumentRecord[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onPreviewPdf: (pdf: PdfDocumentRecord) => Promise<void>;
  onExportPdf: (pdf: PdfDocumentRecord) => Promise<void>;
  onSharePdf: (pdf: PdfDocumentRecord) => Promise<void>;
  onRegeneratePdf: (pdf: PdfDocumentRecord) => Promise<void>;
  onDeletePdf: (pdfId: string) => Promise<void>;
}

export const PdfGalleryScreen: React.FC<PdfGalleryScreenProps> = ({
  language,
  pdfs,
  searchQuery,
  onSearchChange,
  onPreviewPdf,
  onExportPdf,
  onSharePdf,
  onRegeneratePdf,
  onDeletePdf,
}) => {
  const [viewTab, setViewTab] = useState<'all' | 'by_customer'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [pendingDelete, setPendingDelete] = useState<PdfDocumentRecord | null>(null);

  const filteredPdfs = useMemo(() => {
    const now = Date.now();
    return pdfs.filter((pdf) => {
      if (dateFilter === 'all') return true;
      const createdMs = new Date(pdf.createdAt).getTime();
      const diffDays = (now - createdMs) / (1000 * 60 * 60 * 24);
      if (dateFilter === 'today') return diffDays <= 1;
      if (dateFilter === 'week') return diffDays <= 7;
      if (dateFilter === 'month') return diffDays <= 31;
      return true;
    });
  }, [pdfs, dateFilter]);

  const groupedByCustomer = useMemo(() => {
    const map = new Map<string, { customerName: string; docs: PdfDocumentRecord[] }>();
    for (const doc of filteredPdfs) {
      const existing = map.get(doc.customerId);
      if (existing) {
        existing.docs.push(doc);
      } else {
        map.set(doc.customerId, { customerName: doc.customerName, docs: [doc] });
      }
    }
    return Array.from(map.values());
  }, [filteredPdfs]);

  const renderPdfCard = (pdf: PdfDocumentRecord) => {
    const dateText = new Date(pdf.createdAt).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const sizeText =
      pdf.fileSizeBytes >= 1024 * 1024
        ? `${(pdf.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(pdf.fileSizeBytes / 1024))} KB`;

    return (
      <div
        key={pdf.id}
        className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-4 shadow-sm flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => void onPreviewPdf(pdf)}
            className="flex items-center gap-3 min-w-0 flex-1 text-start"
          >
            <div className="h-11 w-11 rounded-xl bg-red-600/12 text-red-600 flex items-center justify-center shrink-0">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-bold text-[#0B1424] dark:text-white truncate">
                {pdf.customerName}
              </div>
              <div className="text-xs text-[#8C96A5] truncate tabular-nums">
                {pdf.garmentName} · {dateText} · {sizeText}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => void onExportPdf(pdf)}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#0B1424] dark:text-[#F8F7F3] hover:bg-black/5 dark:hover:bg-white/10"
              title={t(language, 'exportPdf')}
              aria-label={t(language, 'exportPdf')}
            >
              <Download className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => void onSharePdf(pdf)}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#0B1424] dark:text-[#F8F7F3] hover:bg-black/5 dark:hover:bg-white/10"
              title={t(language, 'sharePdf')}
              aria-label={t(language, 'sharePdf')}
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPendingDelete(pdf)}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-red-500 hover:bg-red-500/10"
              title={t(language, 'delete')}
              aria-label={t(language, 'delete')}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {pdf.hasLocalBinary === false && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3 py-2 flex items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-300">
            <span className="flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{t(language, 'missingFileMsg')}</span>
            </span>
            <button
              type="button"
              onClick={() => void onRegeneratePdf(pdf)}
              className="shrink-0 inline-flex items-center gap-1 font-bold underline"
            >
              <RefreshCw className="h-3 w-3" />
              <span>{t(language, 'regeneratePdf')}</span>
            </button>
          </div>
        )}

        <div className="flex items-center gap-2 pt-2 border-t border-[#0B1424]/6 dark:border-white/10">
          <button
            type="button"
            onClick={() => void onPreviewPdf(pdf)}
            className="min-h-[38px] flex-1 rounded-xl bg-[#0B1424] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Eye className="h-3.5 w-3.5 text-[#D6A64B]" />
            <span>{t(language, 'preview')}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Segmented Switcher matching Reference Image */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-black/5 dark:bg-white/10 max-w-xs">
          <button
            type="button"
            onClick={() => setViewTab('all')}
            className={`flex-1 min-h-[40px] px-4 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              viewTab === 'all'
                ? 'bg-[#D6A64B] text-[#0B1424] shadow-sm'
                : 'text-[#4B5565] dark:text-[#CBD2DC]'
            }`}
          >
            {t(language, 'allPdfs')}
          </button>
          <button
            type="button"
            onClick={() => setViewTab('by_customer')}
            className={`flex-1 min-h-[40px] px-4 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              viewTab === 'by_customer'
                ? 'bg-[#D6A64B] text-[#0B1424] shadow-sm'
                : 'text-[#4B5565] dark:text-[#CBD2DC]'
            }`}
          >
            {t(language, 'byCustomer')}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="h-4 w-4 text-[#8C96A5] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t(language, 'searchPdfs')}
              className="w-full min-h-[42px] rounded-xl bg-white dark:bg-[#101C30] border border-[#0B1424]/12 dark:border-white/12 ps-9 pe-8 text-xs text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute top-1/2 -translate-y-1/2 end-2 text-[#8C96A5]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
            className="min-h-[42px] rounded-xl bg-white dark:bg-[#101C30] border border-[#0B1424]/12 dark:border-white/12 px-3 text-xs font-semibold text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
          >
            <option value="all">{language === 'ur' ? 'تمام تاریخیں' : 'All Dates'}</option>
            <option value="today">{language === 'ur' ? 'آج' : 'Today'}</option>
            <option value="week">{language === 'ur' ? 'پچھلے 7 دن' : 'Last 7 Days'}</option>
            <option value="month">{language === 'ur' ? 'اس ماہ' : 'This Month'}</option>
          </select>
        </div>
      </div>

      {filteredPdfs.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-10 text-center">
          <FileText className="h-9 w-9 text-[#D6A64B] mx-auto mb-2" />
          <p className="text-base font-bold text-[#0B1424] dark:text-white">{t(language, 'noPdfsYet')}</p>
          <p className="mt-1 text-xs text-[#8C96A5]">{t(language, 'noPdfsSub')}</p>
        </div>
      ) : viewTab === 'all' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredPdfs.map(renderPdfCard)}
        </div>
      ) : (
        <div className="space-y-5">
          {groupedByCustomer.map((grp) => (
            <div key={grp.customerName} className="space-y-2.5">
              <h3 className="text-sm font-bold text-[#0B1424] dark:text-[#D6A64B]">
                {grp.customerName} ({grp.docs.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {grp.docs.map(renderPdfCard)}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t(language, 'delete')}
        message={
          language === 'ur'
            ? `کیا آپ واقعی "${pendingDelete?.fileName ?? ''}" حذف کرنا چاہتے ہیں؟`
            : `Delete "${pendingDelete?.fileName ?? ''}" from your PDF gallery?`
        }
        confirmLabel={t(language, 'delete')}
        cancelLabel={t(language, 'cancel')}
        destructive
        onConfirm={() => {
          if (pendingDelete) {
            const id = pendingDelete.id;
            setPendingDelete(null);
            void onDeletePdf(id);
          }
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};
