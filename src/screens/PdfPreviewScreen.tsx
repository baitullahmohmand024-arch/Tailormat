import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Printer,
  Share2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { LuxuryPdfReportSheet } from '../components/LuxuryPdfReportSheet';
import { isRtl, t } from '../i18n/translations';
import { Customer, MeasurementRecord, MeasurementUnit, ShopProfile } from '../types/models';

interface PdfPreviewScreenProps {
  shop: ShopProfile;
  customer: Customer;
  record: MeasurementRecord;
  unit: MeasurementUnit;
  pdfBytes: Uint8Array;
  fileName: string;
  isSavedInGallery: boolean;
  statusMessage: string | null;
  onBack: () => void;
  onSaveToGallery: () => Promise<void>;
  onExportPdf: () => Promise<void>;
  onSharePdf: () => Promise<void>;
  onPrintPdf: () => Promise<void>;
}

const A4_WIDTH_PX = 794;

export const PdfPreviewScreen: React.FC<PdfPreviewScreenProps> = ({
  shop,
  customer,
  record,
  unit,
  pdfBytes,
  fileName,
  isSavedInGallery,
  statusMessage,
  onBack,
  onSaveToGallery,
  onExportPdf,
  onSharePdf,
  onPrintPdf,
}) => {
  const lang = shop.language;
  const rtl = isRtl(lang);
  const [zoom, setZoom] = useState(1);
  const [viewMode, setViewMode] = useState<'sheet' | 'raw'>('sheet');
  const [busyAction, setBusyAction] = useState<'save' | 'share' | 'print' | null>(null);
  const [stageWidth, setStageWidth] = useState(390);
  const [sheetHeight, setSheetHeight] = useState(1123);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const sheetMeasureRef = useRef<HTMLDivElement | null>(null);

  const blobUrl = useMemo(() => {
    const ab = pdfBytes.buffer.slice(
      pdfBytes.byteOffset,
      pdfBytes.byteOffset + pdfBytes.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([ab], { type: 'application/pdf' });
    return URL.createObjectURL(blob);
  }, [pdfBytes]);

  useEffect(() => {
    return () => {
      URL.revokeObjectURL(blobUrl);
    };
  }, [blobUrl]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const update = () => {
      setStageWidth(el.clientWidth || 390);
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = sheetMeasureRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const update = () => {
      const h = el.scrollHeight;
      if (h > 0) setSheetHeight(h);
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [record, shop, customer, unit, viewMode]);

  const sizeKb = Math.max(1, Math.round(pdfBytes.byteLength / 1024));
  const horizontalPad = stageWidth >= 640 ? 48 : 20;
  const fitScale = Math.min(1, Math.max(0.32, (stageWidth - horizontalPad) / A4_WIDTH_PX));
  const effectiveScale = Number((fitScale * zoom).toFixed(4));
  const scaledWidth = Math.round(A4_WIDTH_PX * effectiveScale);
  const scaledHeight = Math.round(sheetHeight * effectiveScale);

  const handleSavePdf = async () => {
    setBusyAction('save');
    try {
      if (!isSavedInGallery) {
        await onSaveToGallery();
      }
      await onExportPdf();
    } finally {
      setBusyAction(null);
    }
  };

  const handleShare = async () => {
    setBusyAction('share');
    try {
      await onSharePdf();
    } finally {
      setBusyAction(null);
    }
  };

  const handlePrint = async () => {
    setBusyAction('print');
    try {
      await onPrintPdf();
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className={`min-h-screen bg-[#061329] text-[#F8F7F3] flex flex-col ${
        rtl ? 'font-urdu' : ''
      }`}
    >
      {/* Top Luxury Navigation & Action Bar */}
      <header className="no-print sticky top-0 z-30 pt-safe bg-[#061329]/95 backdrop-blur-md border-b border-[#D6A64B]/30 shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
        <div className="max-w-4xl mx-auto px-3.5 py-2.5 flex items-center justify-between gap-2.5">
          {/* Circular Gold Back Button */}
          <button
            type="button"
            onClick={onBack}
            aria-label={t(lang, 'back')}
            className="h-11 w-11 rounded-full bg-[#0B1424] border-[1.5px] border-[#F4C65E] text-[#F4C65E] shadow-[0_0_16px_rgba(244,198,94,0.22)] hover:bg-[#101C30] active:scale-95 transition flex items-center justify-center shrink-0"
          >
            {rtl ? <ArrowRight className="h-5 w-5" /> : <ArrowLeft className="h-5 w-5" />}
          </button>

          {/* Center Gold-Bordered PDF Preview Pill */}
          <div className="flex-1 max-w-[270px] h-11 rounded-full bg-[#0B1424] border-[1.5px] border-[#F4C65E] shadow-[0_0_20px_rgba(244,198,94,0.2)] px-4 flex items-center justify-center gap-2.5 min-w-0">
            <FileText className="h-4 w-4 text-[#F4C65E] shrink-0" />
            <span className="font-display text-base sm:text-lg font-semibold text-[#F8F7F3] truncate">
              {t(lang, 'pdfPreviewTitle')}
            </span>
          </div>

          {/* Right Circular Gold Print & Share Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handlePrint()}
              disabled={busyAction !== null}
              aria-label={t(lang, 'printPdf')}
              title={t(lang, 'printPdf')}
              className="h-11 w-11 rounded-full bg-[#0B1424] border-[1.5px] border-[#F4C65E] text-[#F4C65E] shadow-[0_0_16px_rgba(244,198,94,0.22)] hover:bg-[#101C30] active:scale-95 transition flex items-center justify-center disabled:opacity-60"
            >
              <Printer className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => void handleShare()}
              disabled={busyAction !== null}
              aria-label={t(lang, 'sharePdf')}
              title={t(lang, 'sharePdf')}
              className="h-11 w-11 rounded-full bg-[#0B1424] border-[1.5px] border-[#F4C65E] text-[#F4C65E] shadow-[0_0_16px_rgba(244,198,94,0.22)] hover:bg-[#101C30] active:scale-95 transition flex items-center justify-center disabled:opacity-60"
            >
              <Share2 className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Compact File Info + Zoom Strip */}
        <div className="max-w-4xl mx-auto px-3.5 pb-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[#C7CBD4] truncate max-w-[180px] sm:max-w-xs">{fileName}</span>
            <span className="text-[#D6A64B] tabular-nums shrink-0">{sizeKb} KB</span>
            {isSavedInGallery && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 shrink-0">
                <CheckCircle2 className="h-3 w-3" />
                <span>{lang === 'ur' ? 'گیلری میں محفوظ' : 'In Gallery'}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {viewMode === 'sheet' && (
              <div className="inline-flex items-center rounded-full bg-[#0B1424] border border-[#D6A64B]/45 p-0.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                  aria-label={t(lang, 'zoomOut')}
                  className="h-7 w-7 rounded-full flex items-center justify-center text-[#F4C65E] hover:bg-white/10"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  title={t(lang, 'resetZoom')}
                  className="px-2 text-[11px] font-semibold tabular-nums text-[#F8F7F3] hover:text-[#F4C65E]"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.9, Number((z + 0.15).toFixed(2))))}
                  aria-label={t(lang, 'zoomIn')}
                  className="h-7 w-7 rounded-full flex items-center justify-center text-[#F4C65E] hover:bg-white/10"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'sheet' ? 'raw' : 'sheet'))}
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#0B1424] border border-[#D6A64B]/45 text-[11px] font-semibold text-[#F4C65E] hover:border-[#F4C65E]"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>
                {viewMode === 'sheet'
                  ? lang === 'ur'
                    ? 'PDF فائل دیکھیں'
                    : 'Raw PDF'
                  : lang === 'ur'
                    ? 'شیٹ پری ویو'
                    : 'Report Sheet'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Status Toast */}
      {statusMessage && (
        <div className="no-print max-w-4xl w-full mx-auto px-3.5 pt-3">
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-2.5 text-xs sm:text-sm font-medium text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        </div>
      )}

      {/* Scrollable Portrait A4 Preview Stage */}
      <main
        ref={stageRef}
        className="print-scroll-reset flex-1 overflow-auto px-2.5 sm:px-6 py-4 flex justify-center items-start"
      >
        {viewMode === 'raw' ? (
          <div className="no-print w-full max-w-4xl rounded-2xl overflow-hidden border border-[#F4C65E]/70 bg-[#0B1424] shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
            <iframe
              src={blobUrl}
              title={fileName}
              className="w-full h-[76vh] bg-[#061329]"
            />
          </div>
        ) : (
          <div
            dir="ltr"
            className="print-zoom-reset shrink-0"
            style={{
              width: `${scaledWidth}px`,
              height: `${scaledHeight}px`,
            }}
          >
            <div
              ref={sheetMeasureRef}
              className="print-zoom-reset origin-top-left"
              style={{
                width: `${A4_WIDTH_PX}px`,
                transform: `scale(${effectiveScale})`,
                transformOrigin: 'top left',
              }}
            >
              <LuxuryPdfReportSheet
                shop={shop}
                customer={customer}
                record={record}
                unit={unit}
              />
            </div>
          </div>
        )}
      </main>

      {/* Bottom Sticky Luxury Action Bar */}
      <footer className="no-print sticky bottom-0 z-30 pb-safe bg-[#061329]/95 backdrop-blur-md border-t border-[#D6A64B]/35 shadow-[0_-8px_28px_rgba(0,0,0,0.5)]">
        <div className="max-w-4xl mx-auto px-3.5 py-3 grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => void handleSavePdf()}
            disabled={busyAction !== null}
            className="min-h-[46px] px-3 rounded-xl bg-gradient-to-r from-[#C8932F] via-[#F4C65E] to-[#D6A64B] text-[#061329] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-[0_4px_18px_rgba(244,198,94,0.28)] active:scale-[0.98] transition disabled:opacity-60"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {busyAction === 'save'
                ? lang === 'ur'
                  ? 'محفوظ ہو رہا ہے...'
                  : 'Saving...'
                : t(lang, 'savePdf')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            disabled={busyAction !== null}
            className="min-h-[46px] px-3 rounded-xl bg-[#0B1424] border border-[#F4C65E]/75 text-[#F8F7F3] hover:bg-[#101C30] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition disabled:opacity-60"
          >
            <Share2 className="h-4 w-4 text-[#F4C65E] shrink-0" />
            <span className="truncate">{t(lang, 'sharePdf')}</span>
          </button>

          <button
            type="button"
            onClick={() => void handlePrint()}
            disabled={busyAction !== null}
            className="min-h-[46px] px-3 rounded-xl bg-[#0B1424] border border-[#F4C65E]/75 text-[#F8F7F3] hover:bg-[#101C30] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition disabled:opacity-60"
          >
            <Printer className="h-4 w-4 text-[#F4C65E] shrink-0" />
            <span className="truncate">{t(lang, 'printPdf')}</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
