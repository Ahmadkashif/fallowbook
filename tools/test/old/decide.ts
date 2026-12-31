// @ts-nocheck
/** Plant wheat now, or rest the field and plant next fall: water, bushels and money for each. */
export type Field = {
  /** What wheat after fallow usually makes here, bushels an acre. */ usual: number;
  /** Stored water usually there when wheat is planted after fallow, inches. */ usualWater: number;
  /** Most the root zone holds, inches. */ holds: number;
};
export type Money = { /** $ a bushel */ price: number; /** $ an acre, spent only if planted */ plant: number; /** $ an acre a year of rest */ rest: number; /** $ a bushel, harvest and hauling that grow with yield */ perBushel?: number };
/** One past year: what the season did. */
export type Year = {
  label: string; /** Inches of rain in the crop's season, less the average */ rain: number;
  /** Water at the next planting if a crop was grown */ afterCrop: number;
  /** Water added by a year of rest */ added: number;
  /** How likely this kind of year is. Default 1. */ weight?: number;
};
/** Bushels for each inch of stored water up to the usual level, and for each inch of season rain. */
export const PER_INCH = 2.7, PER_RAIN = 2.8;
/** Bushels lost when wheat follows wheat, at the same stored water: grassy weeds, disease, a late start. */
export const SECOND = 3.6;
export const SCATTER = 6;

export function yieldFor(f: Field, water: number, rain = 0, second = false): number {
  return Math.max(0, f.usual - (second ? SECOND : 0) + PER_INCH * (Math.min(water, f.usualWater) - f.usualWater) + PER_RAIN * rain);
}
export const margin = (m: Money, bushels: number) => bushels * (m.price - (m.perBushel ?? 0)) - m.plant;

const spread = [-1.28, -0.52, 0, 0.52, 1.28]; // middles of five equal slices of a normal curve
type Policy = { /** $ an acre a year in the long run */ yearly: number; /** Plant at or above this much water, inches. Null: always rest */ cutoff: number | null; lead: (water: number) => number };

function average(years: Year[], f: (y: Year) => number) {
  let s = 0, w = 0; for (const y of years) { const k = y.weight ?? 1; s += k * f(y); w += k; } return s / w;
}
export function expected(f: Field, m: Money, water: number, years: Year[], second = false) {
  return average(years, (y) => spread.reduce((s, e) => s + margin(m, Math.max(0, yieldFor(f, water, y.rain, second) + e * SCATTER)), 0) / spread.length);
}

/**
 * Long-run choice. Planting now uses up the water that next year's crop would start with, and resting costs a year.
 * Works out the best rule by looking ahead over many years (average reward value iteration).
 */
export function plan(f: Field, m: Money, years: Year[], now: Year[] = years, second = true): Policy {
  const step = 0.25, n = Math.round(f.holds / step) + 1, S = Array.from({ length: n }, (_, i) => i * step);
  const at = (v: number[], s: number) => { const x = Math.max(0, Math.min(n - 1, s / step)), i = Math.min(n - 2, Math.floor(x)); return v[i]! + (v[i + 1]! - v[i]!) * (x - i); };
  // Two kinds of field: [0] rested last year, [1] wheat came off it this summer.
  const grow = [false, true].map((second) => S.map((s) => expected(f, m, s, years, second)));
  let v = [S.map(() => 0), S.map(() => 0)], yearly = 0;
  const both = (s: number, g: number, ys: Year[]) => ({
    plant: g + average(ys, (y) => at(v[1]!, Math.min(f.holds, y.afterCrop))),
    rest: -m.rest + average(ys, (y) => at(v[0]!, Math.min(f.holds, s + y.added))),
  });
  for (let k = 0; k < 400; k++) {
    // half steps keep the plant and rest cycle from swinging back and forth
    const next = v.map((row, w) => row.map((old, i) => { const b = both(S[i]!, grow[w]![i]!, years); return 0.5 * old + 0.5 * Math.max(b.plant, b.rest); }));
    const base = next[1]![0]!; let gap = 0;
    for (let w = 0; w < 2; w++) for (let i = 0; i < n; i++) { const x = next[w]![i]! - base; gap = Math.max(gap, Math.abs(x - v[w]![i]!)); next[w]![i] = x; }
    yearly = 2 * base; v = next; if (gap < 1e-4) break;
  }
  const lead = (s: number) => { const b = both(s, expected(f, m, s, now, second), now); return b.plant - b.rest; };
  const first = S.find((s) => lead(s) >= 0);
  return { yearly, cutoff: first ?? null, lead };
}
