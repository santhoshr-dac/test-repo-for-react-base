import { EnergyBand } from "../types/energy";

export const DOMESTIC_BANDS: EnergyBand[] = [
  { key: "A", label: "A", min: 92, max: 100, color: "bg-emerald-700", displayLabel: "(92+)" },
  { key: "B", label: "B", min: 81, max: 91, color: "bg-emerald-600", displayLabel: "(81-91)" },
  { key: "C", label: "C", min: 69, max: 80, color: "bg-lime-500", displayLabel: "(69-80)" },
  { key: "D", label: "D", min: 55, max: 68, color: "bg-yellow-400", displayLabel: "(55-68)" },
  { key: "E", label: "E", min: 39, max: 54, color: "bg-orange-400", displayLabel: "(39-54)" },
  { key: "F", label: "F", min: 21, max: 38, color: "bg-orange-600", displayLabel: "(21-38)" },
  { key: "G", label: "G", min: 1, max: 20, color: "bg-rose-600", displayLabel: "(1-20)" },
];

export const NON_DOMESTIC_BANDS: EnergyBand[] = [
  { key: "A+", label: "A+", min: 0, max: 0, color: "bg-emerald-800", displayLabel: "(Net zero)" },
  { key: "A", label: "A", min: 0, max: 25, color: "bg-emerald-700", displayLabel: "(0-25)" },
  { key: "B", label: "B", min: 26, max: 50, color: "bg-emerald-600", displayLabel: "(26-50)" },
  { key: "C", label: "C", min: 51, max: 75, color: "bg-lime-500", displayLabel: "(51-75)" },
  { key: "D", label: "D", min: 76, max: 100, color: "bg-yellow-400", displayLabel: "(76-100)" },
  { key: "E", label: "E", min: 101, max: 125, color: "bg-orange-400", displayLabel: "(101-125)" },
  { key: "F", label: "F", min: 126, max: 150, color: "bg-orange-600", displayLabel: "(126-150)" },
  { key: "G", label: "G", min: 151, max: 999, color: "bg-rose-600", displayLabel: "(150+)" },
];