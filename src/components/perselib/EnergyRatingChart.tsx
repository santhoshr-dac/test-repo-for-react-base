import { getEnergyBands, getEnergyBand, clampRating, getMaxRating } from "@/shared/utils/energyBand";
import { EnergyRatingChartProps } from "./types";

export default function EnergyRatingChart({
  current,
  potential,
  className = "",
  type = 'domestic',
}: EnergyRatingChartProps) {
  const BANDS = getEnergyBands(type);
  const maxValue = getMaxRating(type);
  
  const cur = current !== undefined ? clampRating(current, 0, maxValue) : undefined;
  const pot = potential !== undefined ? clampRating(potential, 0, maxValue) : undefined;

  const currentBand = cur !== undefined ? getEnergyBand(cur, type) : undefined;
  const potentialBand = pot !== undefined ? getEnergyBand(pot, type) : undefined;

  // Determine grid columns based on what's provided
  const hasCurrent = cur !== undefined;
  const hasPotential = pot !== undefined;
  
  let gridCols = "grid-cols-[5fr]"; // Only bands column
  if (hasCurrent && hasPotential) {
    gridCols = "grid-cols-[5fr_1fr_1fr]"; // All three columns
  } else if (hasCurrent || hasPotential) {
    gridCols = "grid-cols-[5fr_1fr]"; // Bands + one value column
  }

  return (
    <div className={`border border-slate-300 ${className}`}>
      {/* Top label */}
      <div className="px-4 py-3 border-b border-slate-300">
        <p className="text-sm text-slate-500">very energy efficient - lower running costs</p>
      </div>

      {/* Bands */}
      <div className={`grid ${gridCols} min-h-[300px]`}>
        {/* Left column - bands stacked like a podium */}
        <div className="flex flex-col">
          {BANDS.map((band, index) => {
            // Calculate width percentage for podium effect
            // For domestic (7 bands): A: 55%, B: 62%, ..., G: 97%
            // For non-domestic (8 bands including A+): adjust accordingly
            const totalBands = BANDS.length;
            const widthPercent = 50 + (index * (45 / (totalBands - 1)));
            
            return (
              <div key={band.key} className="flex items-center px-2 flex-1">
                <div className="flex items-center gap-3 w-full">
                  <div
                    className={`${band.color} text-white font-bold text-2xl px-2 py-2 flex items-center justify-between rounded`}
                    style={{ 
                      width: `${widthPercent}%`
                    }}
                  >
                    <span className="text-sm font-medium">
                      {band.displayLabel || `(${band.min}-${band.max})`}
                    </span>
                    <span className="text-sm font-medium">{band.label}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Middle column - current */}
        {hasCurrent && (
          <div className="relative">
            {currentBand && cur !== undefined && (
              <div 
                className="absolute left-1/2 transform -translate-x-1/2 flex items-center justify-center"
                style={{ 
                  top: `${((BANDS.indexOf(currentBand)) / BANDS.length) * 100 + (100 / BANDS.length / 2)}%`,
                  transform: 'translate(0%, -50%)'
                }}
                title="Current rating"
              >
                <div className={`${currentBand.color} text-white font-bold text-xs sm:text-sm px-2 py-1 sm:px-3 sm:py-2 rounded shadow-md border border-slate-300 whitespace-nowrap`}>
                  <span className="sm:hidden">C: {cur}</span>
                  <span className="hidden sm:inline">Current: {cur}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Right column - potential */}
        {hasPotential && (
          <div className="relative">
            {potentialBand && pot !== undefined && (
              <div 
                className="absolute left-1/2 transform -translate-x-1/2 flex items-center justify-center"
                style={{ 
                  top: `${((BANDS.indexOf(potentialBand)) / BANDS.length) * 100 + (100 / BANDS.length / 2)}%`,
                  transform: 'translate(0%, -50%)'
                }}
                title="Potential rating"
              >
                <div className={`${potentialBand.color} text-white font-bold text-xs sm:text-sm px-2 py-1 sm:px-3 sm:py-2 rounded shadow-md border border-slate-300 whitespace-nowrap`}>
                  <span className="sm:hidden">P: {pot}</span>
                  <span className="hidden sm:inline">Potential: {pot}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom label */}
      <div className="px-4 py-3 border-t border-slate-300">
        <p className="text-sm text-slate-500">not energy efficient - higher running costs</p>
      </div>
    </div>
  );
}
