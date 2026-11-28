import React, { useEffect, useState } from 'react';
import { Check, Layers, Plus, Ruler, Trash2 } from 'lucide-react';
import { TechnicalGarmentDiagram } from '../components/TechnicalGarmentDiagram';
import { getGarmentImage } from '../constants/assets';
import { t } from '../i18n/translations';
import {
  Customer,
  GarmentTemplate,
  Language,
  MeasurementItem,
  MeasurementRecord,
  MeasurementUnit,
  TemplateField,
} from '../types/models';
import {
  formatInputFromCanonical,
  formatMeasureNumber,
  fromCanonicalInches,
  toCanonicalInches,
} from '../utils/units';

interface MeasurementEntryScreenProps {
  language: Language;
  defaultUnit: MeasurementUnit;
  customer: Customer;
  templates: GarmentTemplate[];
  activeTemplate: GarmentTemplate;
  editingRecord?: MeasurementRecord | null;
  onSwitchTemplate: (tpl: GarmentTemplate) => void;
  onSave: (payload: {
    template: GarmentTemplate;
    entryUnit: MeasurementUnit;
    items: MeasurementItem[];
    notes: string;
    existingGroupId?: string;
  }) => Promise<void>;
}

interface DraftRow {
  key: string;
  labelEn: string;
  labelUr: string;
  zone: TemplateField['zone'];
  /** Raw input string in currently active entryUnit */
  inputValue: string;
  /** Canonical inches kept accurately during unit switches */
  canonicalInches: number | null;
  isCustom?: boolean;
}

export const MeasurementEntryScreen: React.FC<MeasurementEntryScreenProps> = ({
  language,
  defaultUnit,
  customer,
  templates,
  activeTemplate,
  editingRecord,
  onSwitchTemplate,
  onSave,
}) => {
  const [unit, setUnit] = useState<MeasurementUnit>(editingRecord?.entryUnit ?? defaultUnit);
  const [rows, setRows] = useState<DraftRow[]>([]);
  const [notes, setNotes] = useState(editingRecord?.notes ?? '');
  const [activeZone, setActiveZone] = useState<TemplateField['zone'] | null>('chest');
  const [viewMode, setViewMode] = useState<'photo' | 'diagram'>('photo');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const sameCategoryTemplates = templates.filter((tpl) => tpl.category === activeTemplate.category);
  const garmentPhoto = getGarmentImage(activeTemplate.imageKey);

  useEffect(() => {
    const initialUnit = editingRecord?.entryUnit ?? defaultUnit;
    setUnit(initialUnit);

    if (editingRecord && editingRecord.templateId === activeTemplate.id) {
      const merged: DraftRow[] = activeTemplate.fields.map((f) => {
        const existingItem = editingRecord.items.find((it) => it.key === f.key);
        const inches = existingItem ? existingItem.valueInInches : null;
        return {
          key: f.key,
          labelEn: f.labelEn,
          labelUr: f.labelUr,
          zone: f.zone,
          canonicalInches: inches,
          inputValue: inches !== null ? formatInputFromCanonical(inches, initialUnit) : '',
        };
      });
      for (const item of editingRecord.items) {
        if (!merged.some((m) => m.key === item.key)) {
          merged.push({
            key: item.key,
            labelEn: item.labelEn,
            labelUr: item.labelUr,
            zone: item.zone ?? 'custom',
            canonicalInches: item.valueInInches,
            inputValue: formatInputFromCanonical(item.valueInInches, initialUnit),
            isCustom: true,
          });
        }
      }
      setRows(merged);
      setNotes(editingRecord.notes);
    } else {
      setRows(
        activeTemplate.fields.map((f) => ({
          key: f.key,
          labelEn: f.labelEn,
          labelUr: f.labelUr,
          zone: f.zone,
          canonicalInches: null,
          inputValue: '',
        }))
      );
    }
  }, [activeTemplate, editingRecord, defaultUnit]);

  const handleUnitToggle = (nextUnit: MeasurementUnit) => {
    if (nextUnit === unit) return;
    // Convert displayed values cleanly from canonical high-precision inches (never repeatedly round!)
    setRows((prev) =>
      prev.map((row) => {
        if (row.canonicalInches === null) {
          return { ...row, inputValue: '' };
        }
        return {
          ...row,
          inputValue: formatInputFromCanonical(row.canonicalInches, nextUnit),
        };
      })
    );
    setUnit(nextUnit);
  };

  const handleRowChange = (key: string, rawVal: string) => {
    if (rawVal !== '' && !/^\d*\.?\d*$/.test(rawVal)) return;
    const parsed = parseFloat(rawVal);
    const canonical = rawVal !== '' && Number.isFinite(parsed) ? toCanonicalInches(parsed, unit) : null;
    setRows((prev) =>
      prev.map((r) =>
        r.key === key ? { ...r, inputValue: rawVal, canonicalInches: canonical } : r
      )
    );
  };

  const handleAddCustomField = () => {
    const clean = customLabel.trim();
    if (!clean) return;
    const key = `custom_${clean.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${Date.now().toString().slice(-4)}`;
    setRows((prev) => [
      ...prev,
      {
        key,
        labelEn: clean,
        labelUr: clean,
        zone: 'custom',
        canonicalInches: null,
        inputValue: '',
        isCustom: true,
      },
    ]);
    setCustomLabel('');
    setShowCustomInput(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validItems: MeasurementItem[] = [];
    for (const r of rows) {
      if (r.canonicalInches !== null && r.canonicalInches > 0 && r.canonicalInches < 500) {
        validItems.push({
          key: r.key,
          labelEn: r.labelEn,
          labelUr: r.labelUr,
          valueInInches: r.canonicalInches,
          isCustom: r.isCustom,
          zone: r.zone,
        });
      }
    }

    if (validItems.length === 0) {
      setError(
        language === 'ur'
          ? 'کم از کم ایک درست پیمائش درج کریں۔'
          : 'Please enter at least one valid positive measurement.'
      );
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onSave({
        template: activeTemplate,
        entryUnit: unit,
        items: validItems,
        notes,
        existingGroupId: editingRecord?.groupId,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Customer Header Strip + Unit Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 px-4 py-3">
        <div className="min-w-0">
          <div className="text-sm font-bold text-[#0B1424] dark:text-white truncate">
            {customer.fullName}
          </div>
          <div className="text-xs text-[#8C96A5] truncate">
            {editingRecord
              ? `${t(language, 'editMeasurements')} (v${editingRecord.version + 1})`
              : customer.phone || t(language, 'addMeasurements')}
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-black/5 dark:bg-white/10">
          <button
            type="button"
            onClick={() => handleUnitToggle('in')}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors ${
              unit === 'in'
                ? 'bg-[#0B1424] text-[#D6A64B] dark:bg-[#D6A64B] dark:text-[#0B1424]'
                : 'text-[#4B5565] dark:text-[#CBD2DC]'
            }`}
          >
            in
          </button>
          <button
            type="button"
            onClick={() => handleUnitToggle('cm')}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors ${
              unit === 'cm'
                ? 'bg-[#0B1424] text-[#D6A64B] dark:bg-[#D6A64B] dark:text-[#0B1424]'
                : 'text-[#4B5565] dark:text-[#CBD2DC]'
            }`}
          >
            cm
          </button>
        </div>
      </div>

      {/* Garment Tabs matching Reference Image */}
      {!editingRecord && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {sameCategoryTemplates.map((tpl) => {
            const active = tpl.id === activeTemplate.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onSwitchTemplate(tpl)}
                className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#D6A64B] text-[#0B1424] shadow-sm'
                    : 'bg-white dark:bg-[#101C30] text-[#4B5565] dark:text-[#CBD2DC] border border-[#0B1424]/10 dark:border-white/10'
                }`}
              >
                {language === 'ur' ? tpl.nameUr : tpl.nameEn}
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Split Layout matching Reference Image: Left Garment Photo/Diagram, Right Measurement Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Garment Preview + Technical Diagram */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-4 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#8C96A5]">
              {language === 'ur' ? activeTemplate.nameUr : activeTemplate.nameEn}
            </span>
            {garmentPhoto && (
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-black/5 dark:bg-white/10">
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                    viewMode === 'photo'
                      ? 'bg-[#0B1424] text-[#D6A64B] dark:bg-[#D6A64B] dark:text-[#0B1424]'
                      : 'text-[#8C96A5]'
                  }`}
                >
                  {t(language, 'photoToggle')}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('diagram')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 ${
                    viewMode === 'diagram'
                      ? 'bg-[#0B1424] text-[#D6A64B] dark:bg-[#D6A64B] dark:text-[#0B1424]'
                      : 'text-[#8C96A5]'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  <span>{t(language, 'diagramToggle')}</span>
                </button>
              </div>
            )}
          </div>

          <div className="w-full min-h-[260px] sm:min-h-[340px] rounded-2xl bg-[#F8F7F3] dark:bg-[#0B1424]/70 flex items-center justify-center p-4">
            {viewMode === 'photo' && garmentPhoto ? (
              <img
                src={garmentPhoto}
                alt={activeTemplate.nameEn}
                referrerPolicy="no-referrer"
                className="max-h-[320px] w-auto object-contain rounded-xl"
              />
            ) : (
              <TechnicalGarmentDiagram imageKey={activeTemplate.imageKey} activeZone={activeZone} />
            )}
          </div>
        </div>

        {/* Right Measurement Field List */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#0B1424]/8 dark:border-white/10">
            <div className="flex items-center gap-2 text-xs font-bold text-[#8C96A5]">
              <Ruler className="h-4 w-4 text-[#D6A64B]" />
              <span>
                {t(language, 'units')}: {unit === 'in' ? t(language, 'inches') : t(language, 'centimeters')}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            {rows.map((row) => {
              const converted =
                row.canonicalInches !== null
                  ? formatMeasureNumber(
                      fromCanonicalInches(row.canonicalInches, unit === 'in' ? 'cm' : 'in'),
                      unit === 'in' ? 1 : 2
                    )
                  : null;

              return (
                <div
                  key={row.key}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/8 dark:border-white/10 px-3.5 py-2 focus-within:border-[#D6A64B]"
                >
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor={`m_${row.key}`}
                      className="block text-sm font-semibold text-[#0B1424] dark:text-[#F8F7F3] truncate"
                    >
                      {language === 'ur' ? row.labelUr : row.labelEn}
                    </label>
                    {converted !== null && (
                      <span className="text-[11px] font-mono text-[#8C96A5] tabular-nums">
                        = {converted} {unit === 'in' ? 'cm' : 'in'}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center rounded-xl bg-white dark:bg-[#101C30] border border-[#0B1424]/15 dark:border-white/15 px-3 min-h-[44px] w-28 sm:w-32">
                      <input
                        id={`m_${row.key}`}
                        type="text"
                        inputMode="decimal"
                        value={row.inputValue}
                        onFocus={() => setActiveZone(row.zone)}
                        onChange={(e) => handleRowChange(row.key, e.target.value)}
                        placeholder="0.0"
                        className="w-full bg-transparent text-end font-mono text-sm font-bold text-[#0B1424] dark:text-white focus:outline-none tabular-nums"
                      />
                      <span className="ms-1.5 text-xs font-semibold text-[#8C96A5]">{unit}</span>
                    </div>

                    {row.isCustom && (
                      <button
                        type="button"
                        onClick={() => setRows((prev) => prev.filter((x) => x.key !== row.key))}
                        className="min-h-[40px] min-w-[36px] flex items-center justify-center text-red-500 hover:bg-red-500/10 rounded-lg"
                        aria-label="Remove custom field"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Custom Field */}
          {showCustomInput ? (
            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                placeholder={t(language, 'customFieldName')}
                className="flex-1 min-h-[44px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-3 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
              />
              <button
                type="button"
                onClick={handleAddCustomField}
                className="min-h-[44px] px-4 rounded-xl bg-[#0B1424] text-[#D6A64B] text-xs font-bold"
              >
                {t(language, 'save')}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowCustomInput(true)}
              className="w-full min-h-[44px] rounded-xl border border-dashed border-[#0B1424]/25 dark:border-white/20 flex items-center justify-center gap-1.5 text-xs font-bold text-[#0B1424] dark:text-[#F8F7F3] hover:border-[#D6A64B] transition-colors"
            >
              <Plus className="h-4 w-4 text-[#D6A64B]" />
              <span>{t(language, 'addMoreField')}</span>
            </button>
          )}

          {/* Optional Measurement Notes */}
          <div className="pt-2">
            <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
              {t(language, 'notesOptional')}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                language === 'ur' ? 'سلائی یا کالر کی خاص ہدایات...' : 'Collar style, cuff note, fitting preference...'
              }
              className="w-full rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 p-3 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[50px] flex items-center justify-center gap-2 rounded-2xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] font-bold text-base shadow-sm transition-colors disabled:opacity-60"
          >
            <Check className="h-5 w-5" />
            <span>{t(language, 'saveMeasurements')}</span>
          </button>
        </div>
      </div>
    </form>
  );
};
