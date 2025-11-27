import { DOMESTIC_BANDS, NON_DOMESTIC_BANDS } from '../constants/energy';
import type { EnergyBand } from '../types/energy';

type EpcTypeForBands = 'domestic' | 'non-domestic';

/**
 * Get energy bands based on EPC type
 */
export const getEnergyBands = (type: EpcTypeForBands): EnergyBand[] => {
  return type === 'domestic' ? DOMESTIC_BANDS : NON_DOMESTIC_BANDS;
};

/**
 * Get the energy band for a given rating value
 */
export const getEnergyBand = (rating: number, type: EpcTypeForBands): EnergyBand | undefined => {
  const bands = getEnergyBands(type);
  return bands.find((band) => rating >= band.min && rating <= band.max);
};

/**
 * Get the band label for a rating value
 */
export const getEnergyBandLabel = (rating: number, type: EpcTypeForBands): string => {
  const band = getEnergyBand(rating, type);
  return band?.label || 'N/A';
};

/**
 * Get the color class for a rating value
 */
export const getEnergyBandColor = (rating: number, type: EpcTypeForBands): string => {
  const band = getEnergyBand(rating, type);
  return band?.color || 'bg-gray-400';
};

/**
 * Get the color class for a band label (A, B, C, etc.)
 */
export const getEnergyBandColorByLabel = (label: string, type: EpcTypeForBands): string => {
  const bands = getEnergyBands(type);
  const band = bands.find((b) => b.label.toUpperCase() === label.toUpperCase());
  return band?.color || 'bg-gray-400';
};

/**
 * Clamp a value within min and max bounds
 */
export const clampRating = (value: number, min: number, max: number): number => {
  if (Number.isNaN(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
};

/**
 * Get the max rating value for an EPC type
 */
export const getMaxRating = (type: EpcTypeForBands): number => {
  return type === 'domestic' ? 100 : 200;
};
