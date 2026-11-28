import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Settings2, Trash2, UserCheck, X } from 'lucide-react';
import { TechnicalGarmentDiagram } from '../components/TechnicalGarmentDiagram';
import { getGarmentImage } from '../constants/assets';
import { isRtl, t } from '../i18n/translations';
import {
  Customer,
  GarmentCategory,
  GarmentTemplate,
  Language,
  MeasurementRecord,
  TemplateField,
} from '../types/models';

interface GarmentSelectionScreenProps {
  language: Language;
  customers: Customer[];
  selectedCustomer: Customer | null;
  templates: GarmentTemplate[];
  recentMeasurements: Array<MeasurementRecord & { customerName: string; customerPhone: string }>;
  onSelectCustomer: (customerId: string) => void;
  onSelectGarment: (template: GarmentTemplate) => void;
  onUpdateTemplateFields: (templateId: string, fields: TemplateField[]) => Promise<void>;
  onOpenMeasurementPreview: (record: MeasurementRecord, customerId: string) => void;
  onAddCustomer: () => void;
}

export const GarmentSelectionScreen: React.FC<GarmentSelectionScreenProps> = ({
  language,
  customers,
  selectedCustomer,
  templates,
  recentMeasurements,
  onSelectCustomer,
  onSelectGarment,
  onUpdateTemplateFields,
  onOpenMeasurementPreview,
  onAddCustomer,
}) => {
  const rtl = isRtl(language);
  const Chevron = rtl ? ChevronLeft : ChevronRight;
  const [category, setCategory] = useState<GarmentCategory>(
    selectedCustomer?.gender === 'female' ? 'women' : 'men'
  );
  const [editingTemplate, setEditingTemplate] = useState<GarmentTemplate | null>(null);
  const [draftFields, setDraftFields] = useState<TemplateField[]>([]);
  const [newFieldLabel, setNewFieldLabel] = useState('');

  const filteredTemplates = templates.filter((tpl) => tpl.category === category);

  const openCustomizer = (tpl: GarmentTemplate) => {
    setEditingTemplate(tpl);
    setDraftFields([...tpl.fields]);
    setNewFieldLabel('');
  };

  const handleAddCustomFieldToTemplate = () => {
    const clean = newFieldLabel.trim();
    if (!clean) return;
    const key = clean.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_' + Date.now().toString().slice(-4);
    setDraftFields((prev) => [
      ...prev,
      {
        key,
        labelEn: clean,
        labelUr: clean,
        zone: 'custom',
      },
    ]);
    setNewFieldLabel('');
  };

  const handleSaveTemplateFields = async () => {
    if (!editingTemplate || draftFields.length === 0) return;
    await onUpdateTemplateFields(editingTemplate.id, draftFields);
    setEditingTemplate(null);
  };

  return (
    <div className="space-y-6">
      {/* Customer Picker Bar */}
      <section className="rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-bold text-[#0B1424] dark:text-[#F8F7F3]">
            <UserCheck className="h-5 w-5 text-[#D6A64B] shrink-0" />
            <span>{t(language, 'selectCustomerFirst')}</span>
          </div>

          {customers.length === 0 ? (
            <button
              type="button"
              onClick={onAddCustomer}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#D6A64B] text-[#0B1424] px-4 text-xs font-bold"
            >
              <Plus className="h-4 w-4" />
              <span>{t(language, 'addCustomer')}</span>
            </button>
          ) : (
            <select
              value={selectedCustomer?.id ?? ''}
              onChange={(e) => {
                const cid = e.target.value;
                onSelectCustomer(cid);
                const found = customers.find((c) => c.id === cid);
                if (found) {
                  setCategory(found.gender === 'female' ? 'women' : 'men');
                }
              }}
              className="min-h-[44px] sm:min-w-[260px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3.5 text-sm font-medium text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
            >
              <option value="" disabled>
                {language === 'ur' ? 'گاہک منتخب کریں...' : 'Choose a customer...'}
              </option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} {c.phone ? `(${c.phone})` : ''}
                </option>
              ))}
            </select>
          )}
        </div>
      </section>

      {/* Men's / Women's Segmented Switcher */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-black/5 dark:bg-white/10 max-w-md">
        <button
          type="button"
          onClick={() => setCategory('men')}
          className={`flex-1 min-h-[44px] rounded-xl text-sm font-bold transition-colors ${
            category === 'men'
              ? 'bg-[#0B1424] text-[#D6A64B] dark:bg-[#D6A64B] dark:text-[#0B1424] shadow-sm'
              : 'text-[#4B5565] dark:text-[#CBD2DC]'
          }`}
        >
          {t(language, 'menGarments')}
        </button>
        <button
          type="button"
          onClick={() => setCategory('women')}
          className={`flex-1 min-h-[44px] rounded-xl text-sm font-bold transition-colors ${
            category === 'women'
              ? 'bg-[#0B1424] text-[#D6A64B] dark:bg-[#D6A64B] dark:text-[#0B1424] shadow-sm'
              : 'text-[#4B5565] dark:text-[#CBD2DC]'
          }`}
        >
          {t(language, 'womenGarments')}
        </button>
      </div>

      {/* Garment Template Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredTemplates.map((tpl) => {
          const img = getGarmentImage(tpl.imageKey);
          const garmentTitle = language === 'ur' ? tpl.nameUr : tpl.nameEn;

          return (
            <div
              key={tpl.id}
              className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 overflow-hidden shadow-sm flex flex-col"
            >
              <button
                type="button"
                disabled={!selectedCustomer}
                onClick={() => onSelectGarment(tpl)}
                className="flex-1 flex flex-col text-start disabled:opacity-50 group"
              >
                <div className="h-44 w-full bg-[#F8F7F3] dark:bg-[#0B1424]/70 flex items-center justify-center p-3 overflow-hidden">
                  {img ? (
                    <img
                      src={img}
                      alt={garmentTitle}
                      referrerPolicy="no-referrer"
                      className="h-full w-auto object-contain rounded-lg group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <TechnicalGarmentDiagram imageKey={tpl.imageKey} activeZone={null} />
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between w-full">
                  <div>
                    <h3 className="text-base font-bold text-[#0B1424] dark:text-white">{garmentTitle}</h3>
                    <p className="mt-0.5 text-xs text-[#8C96A5] tabular-nums">
                      {tpl.fields.length} {language === 'ur' ? 'خانے' : 'measurement fields'}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs font-bold text-[#B8872E] dark:text-[#D6A64B]">
                    <span>{selectedCustomer ? t(language, 'addMeasurements') : t(language, 'selectCustomerFirst')}</span>
                    <Chevron className="h-4 w-4" />
                  </div>
                </div>
              </button>

              <div className="px-4 pb-3 pt-2 border-t border-[#0B1424]/6 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => openCustomizer(tpl)}
                  className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] hover:text-[#0B1424] dark:hover:text-white"
                >
                  <Settings2 className="h-3.5 w-3.5 text-[#D6A64B]" />
                  <span>{t(language, 'customizeFields')}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Measurements Quick Access */}
      {recentMeasurements.length > 0 && (
        <section className="space-y-3 pt-2">
          <h3 className="text-sm font-bold text-[#0B1424] dark:text-[#F8F7F3]">
            {language === 'ur' ? 'حالیہ پیمائشیں' : 'Recent Measurement Records'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentMeasurements.slice(0, 6).map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => onOpenMeasurementPreview(rec, rec.customerId)}
                className="min-h-[68px] rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 px-4 py-3 flex items-center justify-between gap-3 text-start hover:border-[#D6A64B] transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0B1424] dark:text-white truncate">
                    {rec.customerName}
                  </div>
                  <div className="text-xs text-[#8C96A5] truncate tabular-nums">
                    {language === 'ur' ? rec.garmentNameUr : rec.garmentNameEn} · v{rec.version} ·{' '}
                    {new Date(rec.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <Chevron className="h-4 w-4 text-[#8C96A5] shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Template Field Customizer Modal */}
      {editingTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#F8F7F3] dark:bg-[#101C30] border border-white/10 p-5 sm:p-6 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#0B1424]/10 dark:border-white/10">
              <h3 className="font-display text-lg font-bold text-[#0B1424] dark:text-white">
                {t(language, 'customizeFields')} ·{' '}
                {language === 'ur' ? editingTemplate.nameUr : editingTemplate.nameEn}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTemplate(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#8C96A5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-2">
              {draftFields.map((field, idx) => (
                <div
                  key={field.key}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white dark:bg-[#0B1424] border border-[#0B1424]/10 dark:border-white/10 px-3.5 py-2.5"
                >
                  <span className="text-sm font-medium text-[#0B1424] dark:text-white">
                    {language === 'ur' ? field.labelUr : field.labelEn}
                  </span>
                  {draftFields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setDraftFields((prev) => prev.filter((_, i) => i !== idx))}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center text-red-500 hover:bg-red-500/10 rounded-lg"
                      aria-label="Remove field"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#0B1424]/10 dark:border-white/10 space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                  placeholder={t(language, 'customFieldName')}
                  className="flex-1 min-h-[44px] rounded-xl bg-white dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
                />
                <button
                  type="button"
                  onClick={handleAddCustomFieldToTemplate}
                  className="min-h-[44px] px-4 rounded-xl bg-[#0B1424] text-[#D6A64B] text-xs font-bold"
                >
                  + {t(language, 'addMoreField')}
                </button>
              </div>

              <button
                type="button"
                onClick={handleSaveTemplateFields}
                className="w-full min-h-[48px] rounded-xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] font-bold text-sm"
              >
                {t(language, 'save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
