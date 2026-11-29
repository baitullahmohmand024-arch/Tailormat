import React from 'react';
import { Calendar, FileText, Ruler, Shirt, UserRound } from 'lucide-react';
import { BUNDLED_IMAGES, getGarmentImage } from '../constants/assets';
import { isRtl, t } from '../i18n/translations';
import {
  Customer,
  MeasurementItem,
  MeasurementRecord,
  MeasurementUnit,
  ShopProfile,
} from '../types/models';
import { formatDualUnit } from '../utils/units';

interface LuxuryPdfReportSheetProps {
  shop: ShopProfile;
  customer: Customer;
  record: MeasurementRecord;
  unit: MeasurementUnit;
}

const MAX_PAGE_1_ROWS = 9;
const MAX_CONT_ROWS = 16;

function splitRowsIntoPages(items: MeasurementItem[]): {
  page1Rows: MeasurementItem[];
  continuationPages: MeasurementItem[][];
} {
  const page1Rows = items.slice(0, MAX_PAGE_1_ROWS);
  const rest = items.slice(MAX_PAGE_1_ROWS);
  const continuationPages: MeasurementItem[][] = [];
  for (let i = 0; i < rest.length; i += MAX_CONT_ROWS) {
    continuationPages.push(rest.slice(i, i + MAX_CONT_ROWS));
  }
  return { page1Rows, continuationPages };
}

const PageFrameOverlay: React.FC = () => (
  <>
    {/* Deep navy silk corner folds & subtle ambient lighting */}
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 20% 18%, rgba(24,54,104,0.38) 0%, transparent 48%), radial-gradient(circle at 86% 24%, rgba(214,166,75,0.12) 0%, transparent 42%), radial-gradient(circle at 50% 92%, rgba(20,52,102,0.55) 0%, transparent 46%)',
      }}
      aria-hidden="true"
    />

    {/* Top-left silk drape fold + diagonal gold trim */}
    <svg
      viewBox="0 0 220 220"
      className="pointer-events-none absolute top-0 left-0 w-32 h-32 opacity-90"
      fill="none"
      aria-hidden="true"
    >
      <path d="M0 0 H155 C110 40, 52 96, 0 165 Z" fill="#0B1F44" fillOpacity="0.88" />
      <path d="M0 0 H95 C64 32, 34 62, 0 105 Z" fill="#133267" fillOpacity="0.72" />
      <path d="M0 112 C42 74, 86 36, 134 0" stroke="#D6A64B" strokeWidth="2.4" />
      <path d="M0 132 C48 90, 96 48, 152 0" stroke="#F4C65E" strokeWidth="1" strokeOpacity="0.7" />
    </svg>

    {/* Top-right golden sash ribbon corner */}
    <svg
      viewBox="0 0 160 160"
      className="pointer-events-none absolute top-0 right-0 w-24 h-24"
      fill="none"
      aria-hidden="true"
    >
      <path d="M46 0 L86 0 L160 74 L160 114 Z" fill="url(#topGoldRibbon)" />
      <path d="M98 0 L118 0 L160 42 L160 62 Z" fill="#F4C65E" fillOpacity="0.92" />
      <defs>
        <linearGradient id="topGoldRibbon" x1="46" y1="0" x2="160" y2="114" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A6741D" />
          <stop offset="50%" stopColor="#F4C65E" />
          <stop offset="100%" stopColor="#C48F2D" />
        </linearGradient>
      </defs>
    </svg>

    {/* Bottom navy silk folds + sweeping gold ribbons */}
    <svg
      viewBox="0 0 794 140"
      preserveAspectRatio="none"
      className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-24"
      fill="none"
      aria-hidden="true"
    >
      <path d="M0 140 L0 32 C95 72, 195 104, 305 140 Z" fill="#0D2550" fillOpacity="0.95" />
      <path d="M794 140 L794 28 C695 72, 595 106, 488 140 Z" fill="#0D2550" fillOpacity="0.95" />
      <path d="M0 54 C94 84, 184 112, 262 140" stroke="#F4C65E" strokeWidth="5.5" strokeOpacity="0.92" />
      <path d="M0 78 C78 102, 152 122, 212 140" stroke="#D6A64B" strokeWidth="2.2" />
      <path d="M794 58 C704 88, 614 114, 534 140" stroke="#F4C65E" strokeWidth="4" strokeOpacity="0.88" />
    </svg>

    {/* Double Gold Outer Border Frame */}
    <div className="pointer-events-none absolute inset-[10px] border-[1.5px] border-[#D6A64B]" />
    <div className="pointer-events-none absolute inset-[14px] border border-[#F4C65E]/55" />
  </>
);

const SheetFooter: React.FC<{ shop: ShopProfile }> = ({ shop }) => {
  const rtl = isRtl(shop.language);
  const shopNameDisplay = shop.shopName.trim() || 'TailorMate';
  const tagline = rtl ? t('ur', 'tagline') : 'Measure • Manage • Grow';
  const thankYou =
    rtl ? 'TailorMate کے انتخاب کا شکریہ' : 'Thank you for choosing TailorMate';

  return (
    <footer className="relative z-10 mt-auto pt-4 pb-3 px-6 text-center space-y-1.5">
      <div className="flex items-center justify-center gap-3">
        <span className="flex-1 max-w-[110px] h-px bg-gradient-to-r from-transparent to-[#D6A64B]" />
        <p className="font-display italic text-sm text-[#F8F7F3]">{thankYou}</p>
        <span className="flex-1 max-w-[110px] h-px bg-gradient-to-l from-transparent to-[#D6A64B]" />
      </div>

      <div className="flex items-center justify-center gap-2.5" aria-hidden="true">
        <svg viewBox="0 0 90 10" className="w-16 h-2.5 opacity-85" fill="none">
          <path d="M2 6 C26 9, 56 2, 88 6" stroke="#D6A64B" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
        <svg viewBox="0 0 42 26" className="w-8 h-5 shrink-0" fill="none">
          <circle cx="9.5" cy="7.5" r="4.2" stroke="#F4C65E" strokeWidth="1.9" />
          <circle cx="9.5" cy="18.5" r="4.2" stroke="#F4C65E" strokeWidth="1.9" />
          <path d="M13.5 9 L37 18.5 M13.5 17 L37 7.5" stroke="#F4C65E" strokeWidth="2" strokeLinecap="round" />
          <circle cx="22.5" cy="13" r="1.2" fill="#061329" stroke="#F4C65E" strokeWidth="0.9" />
        </svg>
        <svg viewBox="0 0 90 10" className="w-16 h-2.5 opacity-85" fill="none">
          <path d="M2 6 C34 2, 64 9, 88 6" stroke="#D6A64B" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </div>

      <p className="text-[11px] font-medium tracking-wide text-[#F4C65E] pt-1">
        {shopNameDisplay} <span className="mx-1.5 text-[#D6A64B]">|</span> {tagline}
      </p>
    </footer>
  );
};

export const LuxuryPdfReportSheet: React.FC<LuxuryPdfReportSheetProps> = ({
  shop,
  customer,
  record,
  unit,
}) => {
  const rtl = isRtl(shop.language);
  const lang = shop.language;
  const { page1Rows, continuationPages } = splitRowsIntoPages(record.items);

  const formattedDate = new Date(record.createdAt).toLocaleDateString(
    rtl ? 'en-GB' : 'en-US',
    { day: '2-digit', month: 'short', year: 'numeric' }
  );

  const garmentImg = getGarmentImage(record.imageKey);
  const garmentTitle = rtl ? record.garmentNameUr || record.garmentNameEn : record.garmentNameEn;
  const shopDisplayName = shop.shopName.trim() || 'TailorMate Studio';
  const shopTagline =
    shop.pdfTagline.trim() ||
    (rtl ? t('ur', 'premiumTailoringService') : 'Premium Tailoring Services');

  const noteParts = [record.notes.trim(), customer.notes.trim()].filter(Boolean);
  const uniqueNotes = Array.from(new Set(noteParts));
  const combinedNotes = uniqueNotes.join('\n');

  const renderTableRows = (rows: MeasurementItem[]) =>
    rows.map((item, idx) => {
      const dual = formatDualUnit(item.valueInInches, unit);
      const label = rtl ? item.labelUr || item.labelEn : item.labelEn;
      return (
        <div
          key={`${item.key}_${idx}`}
          className={`grid grid-cols-[1.35fr_1fr] divide-x divide-[#D6A64B]/45 rtl:divide-x-reverse text-xs sm:text-[13px] ${
            idx > 0 ? 'border-t border-[#D6A64B]/35' : ''
          }`}
        >
          <div className="px-3 py-2 text-center font-medium text-[#F8F7F3] truncate">{label}</div>
          <div className="px-3 py-2 text-center font-semibold text-[#F8F7F3] tabular-nums" dir="ltr">
            {dual.primary}
          </div>
        </div>
      );
    });

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className={`space-y-6 ${rtl ? 'font-urdu' : ''}`}>
      {/* ---------------- PAGE 1 (A4 PROPORTION) ---------------- */}
      <article className="print-only-sheet relative w-[794px] min-h-[1123px] mx-auto bg-[#061329] text-[#F8F7F3] shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden flex flex-col justify-between px-9 py-7">
        <PageFrameOverlay />

        <div className="relative z-10 flex-1 flex flex-col">
          {/* 1. Top Branding Split Header */}
          <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 pb-3">
            {/* TailorMate Brand Block */}
            <div className="flex flex-col items-center text-center">
              <img
                src={BUNDLED_IMAGES.brandSymbol}
                alt="TailorMate Symbol"
                className="h-14 w-auto object-contain drop-shadow-[0_4px_12px_rgba(244,198,94,0.3)]"
              />
              <div className="font-display text-2xl sm:text-[28px] font-bold leading-none tracking-tight mt-0.5">
                <span className="text-[#F8F7F3]">Tailor</span>
                <span className="text-[#F4C65E]">Mate</span>
              </div>
              <div className="mt-1 text-[10px] font-medium tracking-wider text-[#F4C65E]">
                {rtl ? t('ur', 'tagline') : 'Measure • Manage • Grow'}
              </div>
            </div>

            {/* Vertical Gold Divider */}
            <div className="h-24 w-px bg-gradient-to-b from-transparent via-[#D6A64B] to-transparent" />

            {/* Actual Saved Shop Block */}
            <div className="flex flex-col items-center text-center px-1">
              {shop.logoDataUrl && (
                <img
                  src={shop.logoDataUrl}
                  alt={shopDisplayName}
                  className="h-11 w-11 rounded-full object-cover border border-[#F4C65E] mb-1.5 shadow-[0_0_12px_rgba(244,198,94,0.28)]"
                />
              )}
              <h2 className="font-display italic text-xl sm:text-[26px] font-bold text-[#F4C65E] leading-tight break-words max-w-full">
                {shopDisplayName}
              </h2>
              <p className="font-display italic text-xs sm:text-sm text-[#F8F7F3] mt-0.5">
                {shopTagline}
              </p>
              {(shop.phone || shop.address) && (
                <p className="text-[10px] text-[#C7CBD4] mt-0.5">
                  {[shop.phone, shop.address].filter(Boolean).join(' • ')}
                </p>
              )}
              <div className="mt-2 flex items-center justify-center gap-2 w-36" aria-hidden="true">
                <span className="flex-1 h-px bg-gradient-to-r from-transparent to-[#D6A64B]" />
                <span className="h-1.5 w-1.5 rotate-45 bg-[#F4C65E]" />
                <span className="flex-1 h-px bg-gradient-to-l from-transparent to-[#D6A64B]" />
              </div>
            </div>
          </header>

          {/* 2. Measurement Report Title Plaque */}
          <div className="flex items-center justify-center gap-3 my-2">
            <div className="flex-1 flex flex-col gap-1">
              <span className="h-px bg-gradient-to-r from-transparent to-[#D6A64B]" />
              <span className="h-px bg-gradient-to-r from-transparent to-[#D6A64B]/50 ms-4" />
            </div>
            <div className="relative px-9 py-2.5 flex items-center justify-center">
              <svg
                viewBox="0 0 320 56"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_0_12px_rgba(244,198,94,0.22)]"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M22 4 H298 L305 16 L316 28 L305 40 L298 52 H22 L15 40 L4 28 L15 16 Z"
                  fill="#07152E"
                  stroke="#F4C65E"
                  strokeWidth="1.6"
                />
                <path
                  d="M25 8 H295 L300 18 L310 28 L300 38 L295 48 H25 L20 38 L10 28 L20 18 Z"
                  stroke="#D6A64B"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                />
              </svg>
              <h1 className="relative z-10 font-display text-[22px] font-bold text-[#F4C65E] tracking-wide">
                {rtl ? t('ur', 'measurementReportTitle') : 'Measurement Report'}
              </h1>
            </div>
            <div className="flex-1 flex flex-col gap-1">
              <span className="h-px bg-gradient-to-l from-transparent to-[#D6A64B]" />
              <span className="h-px bg-gradient-to-l from-transparent to-[#D6A64B]/50 me-4" />
            </div>
          </div>

          {/* 3. Customer Information Strip */}
          <section className="mt-3 pb-3 grid grid-cols-[1fr_auto_0.78fr] items-center gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="h-14 w-14 rounded-full border-2 border-[#F4C65E] bg-[#0B1424] flex items-center justify-center overflow-hidden shrink-0 shadow-[0_0_12px_rgba(244,198,94,0.2)]">
                {customer.avatarDataUrl ? (
                  <img
                    src={customer.avatarDataUrl}
                    alt={customer.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound className="h-7 w-7 text-[#F4C65E]" />
                )}
              </div>

              <dl className="grid grid-cols-[auto_auto_1fr] gap-x-2 gap-y-1 text-xs min-w-0">
                <dt className="font-semibold text-[#F4C65E] whitespace-nowrap">
                  {rtl ? t('ur', 'customerName') : 'Customer Name'}
                </dt>
                <span className="text-[#F4C65E]">:</span>
                <dd className="font-semibold text-[#F8F7F3] truncate">{customer.fullName}</dd>

                <dt className="font-semibold text-[#F4C65E] whitespace-nowrap">
                  {rtl ? t('ur', 'phoneNumber') : 'Phone Number'}
                </dt>
                <span className="text-[#F4C65E]">:</span>
                <dd className="text-[#F8F7F3] tabular-nums truncate" dir="ltr">
                  {customer.phone || '—'}
                </dd>

                {customer.address && customer.address.trim().length > 0 && (
                  <>
                    <dt className="font-semibold text-[#F4C65E] whitespace-nowrap">
                      {rtl ? t('ur', 'customerAddress') : 'Address'}
                    </dt>
                    <span className="text-[#F4C65E]">:</span>
                    <dd className="text-[#F8F7F3] truncate">{customer.address}</dd>
                  </>
                )}
              </dl>
            </div>

            <div className="h-14 w-px bg-[#D6A64B]/45" />

            <dl className="space-y-2 text-xs min-w-0">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#F4C65E] shrink-0" />
                <dt className="font-semibold text-[#F4C65E] whitespace-nowrap">
                  {rtl ? t('ur', 'dateLabel') : 'Date'} :
                </dt>
                <dd className="text-[#F8F7F3] tabular-nums truncate">{formattedDate}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Shirt className="h-4 w-4 text-[#F4C65E] shrink-0" />
                <dt className="font-semibold text-[#F4C65E] whitespace-nowrap">
                  {rtl ? t('ur', 'garmentTypeLabel') : 'Garment Type'} :
                </dt>
                <dd className="font-semibold text-[#F8F7F3] truncate">
                  {garmentTitle} (v{record.version})
                </dd>
              </div>
            </dl>
          </section>

          {/* Diamond-Centered Rule */}
          <div className="flex items-center justify-center mb-4" aria-hidden="true">
            <span className="flex-1 h-px bg-gradient-to-r from-transparent to-[#D6A64B]/80" />
            <span className="mx-2 h-2 w-2 rotate-45 bg-[#F4C65E]" />
            <span className="flex-1 h-px bg-gradient-to-l from-transparent to-[#D6A64B]/80" />
          </div>

          {/* 4. Main Two-Column Section: Garment Illustration + Measurements Details Table */}
          <section className="grid grid-cols-[0.76fr_1.24fr] gap-4 items-stretch">
            {/* Left Garment Frame */}
            <div className="rounded-2xl bg-[#0B1424] border border-[#F4C65E]/85 p-2 shadow-[0_0_24px_rgba(244,198,94,0.16)] flex items-center justify-center min-h-[340px]">
              {garmentImg ? (
                <img
                  src={garmentImg}
                  alt={garmentTitle}
                  className="w-full h-full max-h-[410px] object-cover rounded-xl border border-[#D6A64B]/35"
                />
              ) : (
                <div className="w-full h-full rounded-xl border border-[#D6A64B]/35 bg-gradient-to-b from-[#101C30] to-[#061329] p-6 flex flex-col items-center justify-center text-center gap-3">
                  <div className="h-24 w-24 rounded-full border border-[#F4C65E]/60 flex items-center justify-center">
                    <Shirt className="h-12 w-12 text-[#F4C65E]" />
                  </div>
                  <div className="font-display text-lg font-bold text-[#F4C65E]">
                    {garmentTitle}
                  </div>
                  <div className="text-xs text-[#C7CBD4]">
                    {rtl ? 'حسبِ ضرورت پیمائش' : 'Custom Tailoring Pattern'}
                  </div>
                </div>
              )}
            </div>

            {/* Right Measurements Details Table */}
            <div className="rounded-2xl bg-[#0B1424]/95 border border-[#F4C65E]/85 shadow-[0_0_24px_rgba(244,198,94,0.16)] overflow-hidden flex flex-col">
              <div className="px-4 py-2.5 border-b border-[#D6A64B]/55 flex items-center gap-2.5">
                <Ruler className="h-4 w-4 text-[#F4C65E] -rotate-45 shrink-0" />
                <h2 className="font-display text-base font-bold text-[#F8F7F3]">
                  {rtl ? t('ur', 'measurementsDetailsHeading') : 'Measurements Details'}
                </h2>
              </div>

              <div className="grid grid-cols-[1.35fr_1fr] divide-x divide-[#D6A64B]/55 rtl:divide-x-reverse border-b border-[#D6A64B]/55 bg-[#07152E]/70">
                <div className="py-2 text-center font-display text-sm font-bold text-[#F4C65E]">
                  {rtl ? t('ur', 'measurementCol') : 'Measurement'}
                </div>
                <div className="py-2 text-center font-display text-sm font-bold text-[#F4C65E]">
                  {rtl ? t('ur', 'sizeCol') : 'Size'}
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-start">
                {renderTableRows(page1Rows)}
              </div>
            </div>
          </section>

          {/* 5. Notes Box + Authorized Signature (shown on Page 1 if single-page) */}
          {continuationPages.length === 0 && (
            <section className="mt-5 grid grid-cols-[1.2fr_0.8fr] gap-5 items-end">
              {combinedNotes ? (
                <div className="rounded-2xl bg-[#0B1424]/92 border border-[#F4C65E]/80 p-3.5 shadow-[0_0_18px_rgba(244,198,94,0.12)]">
                  <div className="flex items-center gap-2 pb-1.5 mb-2 border-b border-[#D6A64B]/40">
                    <FileText className="h-4 w-4 text-[#F4C65E] shrink-0" />
                    <h3 className="font-display text-sm font-bold text-[#F4C65E]">
                      {rtl ? t('ur', 'notesHeading') : 'Notes'}
                    </h3>
                  </div>
                  <p className="font-display italic text-xs text-[#F8F7F3] whitespace-pre-line leading-relaxed">
                    {combinedNotes}
                  </p>
                </div>
              ) : (
                <div />
              )}

              <div className="flex flex-col items-center text-center pb-1">
                <div className="h-14 w-full flex items-end justify-center pb-1">
                  {shop.signatureDataUrl ? (
                    <img
                      src={shop.signatureDataUrl}
                      alt={t(lang, 'authorizedSignature')}
                      className="max-h-12 w-auto object-contain"
                    />
                  ) : null}
                </div>
                <div className="w-full h-px bg-[#D6A64B]" />
                <div className="mt-1.5 text-xs font-medium text-[#F4C65E]">
                  {rtl ? t('ur', 'authorizedSignature') : 'Authorized Signature'}
                </div>
              </div>
            </section>
          )}
        </div>

        <SheetFooter shop={shop} />
      </article>

      {/* ---------------- CONTINUATION PAGES IF > 9 ROWS ---------------- */}
      {continuationPages.map((chunk, pageIdx) => {
        const isLastPage = pageIdx === continuationPages.length - 1;
        return (
          <article
            key={`cont_${pageIdx}`}
            className="print-only-sheet relative w-[794px] min-h-[1123px] mx-auto bg-[#061329] text-[#F8F7F3] shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden flex flex-col justify-between px-9 py-7"
          >
            <PageFrameOverlay />

            <div className="relative z-10 flex-1 flex flex-col">
              <header className="pb-3 border-b border-[#D6A64B]/45 flex items-center justify-between gap-4">
                <span className="font-display text-sm font-bold text-[#F4C65E]">
                  {shopDisplayName} — {customer.fullName}
                </span>
                <span className="text-xs text-[#C7CBD4]">
                  {garmentTitle} · {formattedDate}
                </span>
              </header>

              <div className="mt-5 rounded-2xl bg-[#0B1424]/95 border border-[#F4C65E]/85 shadow-[0_0_24px_rgba(244,198,94,0.16)] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-[#D6A64B]/55 flex items-center gap-2.5">
                  <Ruler className="h-4 w-4 text-[#F4C65E] -rotate-45 shrink-0" />
                  <h2 className="font-display text-base font-bold text-[#F8F7F3]">
                    {rtl
                      ? `${t('ur', 'measurementsDetailsHeading')} (جاری)`
                      : 'Measurements Details (Continued)'}
                  </h2>
                </div>
                <div className="grid grid-cols-[1.35fr_1fr] divide-x divide-[#D6A64B]/55 rtl:divide-x-reverse border-b border-[#D6A64B]/55 bg-[#07152E]/70">
                  <div className="py-2 text-center font-display text-sm font-bold text-[#F4C65E]">
                    {rtl ? t('ur', 'measurementCol') : 'Measurement'}
                  </div>
                  <div className="py-2 text-center font-display text-sm font-bold text-[#F4C65E]">
                    {rtl ? t('ur', 'sizeCol') : 'Size'}
                  </div>
                </div>
                {renderTableRows(chunk)}
              </div>

              {isLastPage && (
                <section className="mt-6 grid grid-cols-[1.2fr_0.8fr] gap-5 items-end">
                  {combinedNotes ? (
                    <div className="rounded-2xl bg-[#0B1424]/92 border border-[#F4C65E]/80 p-3.5">
                      <div className="flex items-center gap-2 pb-1.5 mb-2 border-b border-[#D6A64B]/40">
                        <FileText className="h-4 w-4 text-[#F4C65E] shrink-0" />
                        <h3 className="font-display text-sm font-bold text-[#F4C65E]">
                          {rtl ? t('ur', 'notesHeading') : 'Notes'}
                        </h3>
                      </div>
                      <p className="font-display italic text-xs text-[#F8F7F3] whitespace-pre-line leading-relaxed">
                        {combinedNotes}
                      </p>
                    </div>
                  ) : (
                    <div />
                  )}

                  <div className="flex flex-col items-center text-center pb-1">
                    <div className="h-14 w-full flex items-end justify-center pb-1">
                      {shop.signatureDataUrl ? (
                        <img
                          src={shop.signatureDataUrl}
                          alt={t(lang, 'authorizedSignature')}
                          className="max-h-12 w-auto object-contain"
                        />
                      ) : null}
                    </div>
                    <div className="w-full h-px bg-[#D6A64B]" />
                    <div className="mt-1.5 text-xs font-medium text-[#F4C65E]">
                      {rtl ? t('ur', 'authorizedSignature') : 'Authorized Signature'}
                    </div>
                  </div>
                </section>
              )}
            </div>

            <SheetFooter shop={shop} />
          </article>
        );
      })}
    </div>
  );
};
