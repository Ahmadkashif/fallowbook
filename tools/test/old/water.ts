// @ts-nocheck
/** Daily soil water, in inches, for a field with stubble or a wheat crop on it. */
export type Day = { date: string; max: number | null; min: number | null; rain: number | null }; // °F and inches
export type Soil = { /** Most plant-available water the root zone can hold, inches. */ holds: number };

const doy = (d: string) => Math.floor((Date.parse(d) - Date.UTC(+d.slice(0, 4), 0, 0)) / 864e5);

/** Reference evapotranspiration, inches a day. Hargreaves, FAO Irrigation and Drainage Paper 56, equation 52. */
export function reference(day: { date: string; max: number; min: number }, latitude: number): number {
  const j = doy(day.date), phi = latitude * Math.PI / 180;
  const dr = 1 + 0.033 * Math.cos(2 * Math.PI * j / 365), delta = 0.409 * Math.sin(2 * Math.PI * j / 365 - 1.39);
  const ws = Math.acos(Math.max(-1, Math.min(1, -Math.tan(phi) * Math.tan(delta))));
  const ra = 24 * 60 / Math.PI * 0.082 * dr * (ws * Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.sin(ws));
  const max = (day.max - 32) / 1.8, min = (day.min - 32) / 1.8;
  return Math.max(0, 0.0023 * 0.408 * ra * ((max + min) / 2 + 17.8) * Math.sqrt(Math.max(0, max - min)) / 25.4);
}

/** Rain that soaks in, inches. The rest runs off (NRCS curve number 75, small grain stubble). */
export function soaksIn(rain: number): number {
  const s = 1000 / 75 - 10, over = rain - 0.2 * s;
  return over <= 0 ? rain : rain - over * over / (rain + 0.8 * s);
}

/** Top layer that dries by evaporation, inches of water between field capacity and air dry. */
export const TOP = 1;
/** How fast the top dries against reference evapotranspiration, with stubble on it. */
export const DRY = 0.2;
/** Share of rain below the top layer kept past weeds, deep cracks and drainage. Settled on 1997 to 2000. */
export const KEEP = 0.6;

/**
 * Stored water after a rest, from `start` inches. Rain first fills the top layer, which dries again
 * by evaporation. What passes through is stored, up to what the soil holds.
 */
export function rest(days: Day[], latitude: number, soil: Soil, start: number, keep = KEEP, dry = DRY): number {
  let top = 0, deep = Math.max(0, Math.min(soil.holds, start));
  for (const d of days) {
    top += soaksIn(d.rain ?? 0);
    if (top > TOP) { deep = Math.min(soil.holds, deep + (top - TOP) * keep); top = TOP; }
    if (d.max != null && d.min != null) top -= Math.min(top, reference({ date: d.date, max: d.max, min: d.min }, latitude) * dry * (top / TOP));
  }
  return deep;
}

/** Days with holes filled by the average of the same calendar day in other years. Rain holes count as dry. */
export function fill(days: Day[]): { days: Day[]; missing: number } {
  const at = new Map<string, { max: number; min: number; n: number }>(); let missing = 0;
  for (const d of days) if (d.max != null && d.min != null) {
    const k = d.date.slice(5), a = at.get(k) ?? { max: 0, min: 0, n: 0 };
    a.max += d.max; a.min += d.min; a.n++; at.set(k, a);
  }
  return {
    days: days.map((d) => {
      if (d.max != null && d.min != null && d.rain != null) return d;
      missing++;
      const a = at.get(d.date.slice(5));
      return { date: d.date, max: d.max ?? (a ? a.max / a.n : null), min: d.min ?? (a ? a.min / a.n : null), rain: d.rain ?? 0 };
    }), missing,
  };
}
