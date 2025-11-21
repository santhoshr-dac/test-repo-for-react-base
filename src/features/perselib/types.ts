export interface EnergyRatingChartProps {
  current?: number; // 1-100
  potential?: number; // optional 1-100
  className?: string;
  type?: 'domestic' | 'non-domestic'; // default to domestic
}

export type EnergyBand = {
  key: string;
  label: string;
  min: number;
  max: number;
  color: string;
  displayLabel?: string; // Optional display label for special cases
};