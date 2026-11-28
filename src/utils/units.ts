import { MeasurementUnit } from '../types/models';

const CM_PER_INCH = 2.54;

/**
 * Convert user-entered value in `unit` into canonical inches with full float precision.
 */
export function toCanonicalInches(value: number, unit: MeasurementUnit): number {
  if (!Number.isFinite(value)) return 0;
  return unit === 'in' ? value : value / CM_PER_INCH;
}

/**
 * Convert canonical inches into target display unit without mutating stored data.
 */
export function fromCanonicalInches(valueInInches: number, unit: MeasurementUnit): number {
  if (!Number.isFinite(valueInInches)) return 0;
  return unit === 'in' ? valueInInches : valueInInches * CM_PER_INCH;
}

/**
 * Format a numeric value cleanly for UI inputs & measurement tables.
 */
export function formatMeasureNumber(value: number, maxDecimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Math.round(value * Math.pow(10, maxDecimals)) / Math.pow(10, maxDecimals);
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

/**
 * Format a stored canonical measurement in both primary and secondary units, e.g. `42" (106.7 cm)`.
 */
export function formatDualUnit(valueInInches: number, primaryUnit: MeasurementUnit): {
  primary: string;
  secondary: string;
  combined: string;
} {
  const inchesText = `${formatMeasureNumber(valueInInches, 2)}"`;
  const cmVal = valueInInches * CM_PER_INCH;
  const cmText = `${formatMeasureNumber(cmVal, 1)} cm`;

  if (primaryUnit === 'in') {
    return {
      primary: inchesText,
      secondary: cmText,
      combined: `${inchesText} (${cmText})`,
    };
  }
  return {
    primary: cmText,
    secondary: inchesText,
    combined: `${cmText} (${inchesText})`,
  };
}

export function formatInputFromCanonical(valueInInches: number, unit: MeasurementUnit): string {
  const converted = fromCanonicalInches(valueInInches, unit);
  return formatMeasureNumber(converted, unit === 'in' ? 2 : 1);
}
