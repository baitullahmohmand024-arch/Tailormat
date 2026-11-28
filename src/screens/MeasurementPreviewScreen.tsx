import React from 'react';
import { Download, Edit3, Eye, History } from 'lucide-react';
import { TechnicalGarmentDiagram } from '../components/TechnicalGarmentDiagram';
import { getGarmentImage } from '../constants/assets';
import { t } from '../i18n/translations';
import {
  Customer,
  MeasurementRecord,
  MeasurementUnit,
  ShopProfile,
} from '../types/models';
import { formatDualUnit } from '../utils/units';

interface MeasurementPreviewScreenProps {
  shop: ShopProfile;
  customer: Customer;
  record: MeasurementRecord;
  unit: MeasurementUnit;
  onPreviewPdf: () => Promise<void>;
  onSavePdf: () => Promise<void>;
  onEditNewVersion: () => void;
  onOpenHistory: () => void;
}

export const MeasurementPreviewScreen: React.FC<MeasurementPreviewScreenProps> = ({
  shop,
  customer,
  record,
  unit,
  onPreviewPdf,
  onSavePdf,
  onEditNewVersion,
  onOpenHistory,
}) => {
  const lang = shop.language;
  const garmentImg = getGarmentImage(record.imageKey);
  const formattedDate = new Date(record.createdAt).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Luxury White Print-Ready Sheet Card matching Reference Image */}
      <article className="rounded-2xl bg-white text-[#0B1424] border-2 border-[#0B1424]/15 shadow-lg overflow-hidden">
        <div className="border-[6px] border-double border-[#0B1424]/80 m-2 sm:m-3 p-4 sm:p-7 rounded-xl">
          {/* Header */}
          <div className="flex flex-col items-center text-center pb-4 border-b-2 border-[#D6A64B]">
            {shop.logoDataUrl && (
              <img
                src={shop.logoDataUrl}
                alt={shop.shopName}
                className="h-14 w-14 rounded-full object-cover mb-2 border border-[#D6A64B]"
              />
            )}
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#0B1424] uppercase">
              {shop.shopName || 'SK TAILORS'}
            </h2>
            <p className="text-xs font-semibold text-[#4B5565] mt-0.5">
              {shop.pdfTagline || t(lang, 'premiumTailoringService')}
            </p>
            {(shop.phone || shop.address) && (
              <p className="text-[11px] text-[#8C96A5] mt-1">
                {[shop.phone, shop.address].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>

          {/* Sheet Split: Garment Visual Left + Customer Details & Measurements Right */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
            <div className="sm:col-span-5 rounded-xl bg-[#F8F7F3] border border-[#0B1424]/10 p-3 flex items-center justify-center min-h-[220px]">
              {garmentImg ? (
                <img
                  src={garmentImg}
                  alt={record.garmentNameEn}
                  referrerPolicy="no-referrer"
                  className="max-h-[280px] w-auto object-contain rounded-lg"
                />
              ) : (
                <TechnicalGarmentDiagram imageKey={record.imageKey} activeZone={null} />
              )}
            </div>

            <div className="sm:col-span-7 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#0B1424] border-b border-[#0B1424]/15 pb-1 mb-2">
                  {lang === 'ur' ? 'گاہک کی تفصیلات' : 'Customer Details'}
                </h3>
                <dl className="grid grid-cols-[100px_1fr] gap-y-1 text-xs sm:text-sm">
                  <dt className="font-semibold text-[#4B5565]">{lang === 'ur' ? 'نام' : 'Name'}</dt>
                  <dd className="font-bold text-[#0B1424]">: {customer.fullName}</dd>

                  <dt className="font-semibold text-[#4B5565]">{lang === 'ur' ? 'فون' : 'Phone'}</dt>
                  <dd className="font-mono text-[#0B1424] tabular-nums">: {customer.phone || '—'}</dd>

                  <dt className="font-semibold text-[#4B5565]">{lang === 'ur' ? 'تاریخ' : 'Date'}</dt>
                  <dd className="font-mono text-[#0B1424] tabular-nums">: {formattedDate}</dd>

                  <dt className="font-semibold text-[#4B5565]">{lang === 'ur' ? 'قسم' : 'Type'}</dt>
                  <dd className="font-semibold text-[#0B1424]">
                    : {lang === 'ur' ? record.garmentNameUr : record.garmentNameEn} (v{record.version})
                  </dd>
                </dl>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#0B1424] border-b border-[#0B1424]/15 pb-1 mb-2">
                  {t(lang, 'measurements')}
                </h3>
                <div className="divide-y divide-[#0B1424]/8">
                  {record.items.map((item) => {
                    const dual = formatDualUnit(item.valueInInches, unit);
                    return (
                      <div key={item.key} className="py-1.5 flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <span className="font-semibold text-[#4B5565]">
                          {lang === 'ur' ? item.labelUr : item.labelEn}
                        </span>
                        <span className="font-mono font-bold text-[#0B1424] tabular-nums">
                          {dual.combined}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {record.notes && (
                <div className="rounded-xl bg-[#F8F7F3] border border-[#D6A64B]/40 px-3 py-2 text-xs text-[#4B5565]">
                  <strong className="text-[#0B1424]">{lang === 'ur' ? 'نوٹ: ' : 'Notes: '}</strong>
                  {record.notes}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-3 border-t border-[#D6A64B]/60 text-center">
            <p className="font-display italic text-sm sm:text-base font-semibold text-[#0B1424]">
              {t(lang, 'thankYouPrefix')} {shop.shopName || 'SK Tailors'}
            </p>
          </div>
        </div>
      </article>

      {/* Bottom Action Bar matching Reference Image */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => void onPreviewPdf()}
          className="min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-[#0B1424] text-white font-bold text-sm hover:opacity-90 transition-opacity"
        >
          <Eye className="h-4 w-4 text-[#D6A64B]" />
          <span>{t(lang, 'preview')}</span>
        </button>

        <button
          type="button"
          onClick={() => void onSavePdf()}
          className="min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] font-bold text-sm transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>{t(lang, 'savePdf')}</span>
        </button>

        <button
          type="button"
          onClick={onEditNewVersion}
          className="min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/15 dark:border-white/15 text-[#0B1424] dark:text-[#F8F7F3] font-semibold text-sm hover:border-[#D6A64B]"
        >
          <Edit3 className="h-4 w-4 text-[#D6A64B]" />
          <span>{lang === 'ur' ? 'ترمیم' : 'Edit'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenHistory}
          className="min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/15 dark:border-white/15 text-[#0B1424] dark:text-[#F8F7F3] font-semibold text-sm hover:border-[#D6A64B]"
        >
          <History className="h-4 w-4 text-[#D6A64B]" />
          <span>{t(lang, 'viewHistory')}</span>
        </button>
      </div>
    </div>
  );
};
