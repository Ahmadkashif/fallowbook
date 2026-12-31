import { againPays, type Costs, restPays, type Yields } from "./compare.ts";

/** One harvest on a field. `after`: what stood there the summer before. */
export type Harvest = { year: number; after: "wheat" | "rest"; bushels: number; /** Inches at planting. Kept as a fact, used in no sum. */ water: number | null };
/** How many harvests of a kind are needed before they replace the starting yields. */
export const ENOUGH = 5;

export function share(values: number[], p: number): number {
  const s = [...values].sort((a, b) => a - b), k = (s.length - 1) * p, i = Math.floor(k);
  return s[i]! + ((s[i + 1] ?? s[i]!) - s[i]!) * (k - i);
}
/** Poor: one harvest in five was this low or lower. Good: one in five was this high or higher. */
export const spread = (bushels: number[]): Yields => ({ poor: share(bushels, 0.2), middle: share(bushels, 0.5), good: share(bushels, 0.8) });

export function fromPast(past: Harvest[], start: { again: Yields; after: Yields }) {
  const of = (after: "wheat" | "rest") => past.filter((h) => h.after === after).map((h) => h.bushels);
  const wheat = of("wheat"), rest = of("rest");
  return {
    again: wheat.length >= ENOUGH ? spread(wheat) : start.again, after: rest.length >= ENOUGH ? spread(rest) : start.after,
    own: { again: wheat.length >= ENOUGH, after: rest.length >= ENOUGH }, counts: { again: wheat.length, after: rest.length },
  };
}

/** Each past harvest at today's price and costs. */
export function atToday(past: Harvest[], price: number, costs: Costs) {
  const rows = past.map((h) => ({ ...h, pays: h.after === "wheat" ? againPays(h.bushels, price, costs) : restPays(h.bushels, price, costs) }));
  const sum = (after: "wheat" | "rest") => { const r = rows.filter((x) => x.after === after); return { count: r.length, lost: r.filter((x) => x.pays < 0).length, worst: r.length ? Math.min(...r.map((x) => x.pays)) : null, average: r.length ? r.reduce((a, x) => a + x.pays, 0) / r.length : null }; };
  return { rows, again: sum("wheat"), rest: sum("rest") };
}
