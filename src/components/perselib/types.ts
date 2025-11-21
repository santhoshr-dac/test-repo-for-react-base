export interface EnergyRatingChartProps {
  current?: number; // 1-100
  potential?: number; // optional 1-100
  className?: string;
  type?: 'domestic' | 'non-domestic'; // default to domestic
}