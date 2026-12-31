/** Wheat again, or rest the field and plant next fall. All money is dollars an acre a year of the whole cycle. */
export type Year = "poor" | "middle" | "good";
export const years: Year[] = ["poor", "middle", "good"];
export type Yields = Record<Year, number>;
export type Costs = {
  /** $ an acre spent to plant and carry a crop, harvest left out */ plant: number;
  /** $ an acre to run the combine over it */ harvest: number;
  /** $ a bushel to haul and handle */ perBushel: number;
  /** $ an acre for one year of rest: sprays or tillage */ rest: number;
  /** $ an acre every year whatever is done: rent, land tax */ land: number;
};
export type Inputs = { price: number; costs: Costs; /** Bushels an acre if planted again now */ again: Yields; /** Bushels an acre after a year of rest */ after: Yields };

/** What one crop leaves, $ an acre, before land. A crop not worth cutting is left standing. */
export const crop = (bushels: number, price: number, c: Costs) => Math.max(0, bushels * (price - c.perBushel) - c.harvest) - c.plant;
/** Planting again: a crop every year. */
export const againPays = (bushels: number, price: number, c: Costs) => crop(bushels, price, c) - c.land;
/** Resting: one year of cost, then one crop. Two years, so it is halved. */
export const restPays = (bushels: number, price: number, c: Costs) => (crop(bushels, price, c) - c.rest) / 2 - c.land;

export function compare(i: Inputs) {
  const again = {} as Yields, rest = {} as Yields;
  for (const y of years) { again[y] = againPays(i.again[y], i.price, i.costs); rest[y] = restPays(i.after[y], i.price, i.costs); }
  return { again, rest };
}

/** Bushels at which planting again pays the same as resting in that kind of year. Null: it pays more at any yield. */
export function evenYield(i: Inputs, year: Year): number | null {
  const goal = restPays(i.after[year], i.price, i.costs) + i.costs.land, net = i.price - i.costs.perBushel;
  if (goal <= -i.costs.plant) return null;
  return net > 0 ? (goal + i.costs.plant + i.costs.harvest) / net : Infinity;
}
/** Bushels at which a crop planted again covers its own costs, land included. */
export function coverYield(i: Inputs): number {
  const net = i.price - i.costs.perBushel;
  return net > 0 ? (i.costs.plant + i.costs.harvest + i.costs.land) / net : Infinity;
}

export type EvenPrice = { price: number; /** Which pays more just above this price */ above: "again" | "rest" };
/** Prices up to $30 at which the two pay the same, lowest first, and who is ahead if there are none. */
export function evenPrices(i: Inputs, year: Year): { at: EvenPrice[]; always: "again" | "rest" | "same" | null } {
  const gap = (p: number) => againPays(i.again[year], p, i.costs) - restPays(i.after[year], p, i.costs);
  // The gap is made of straight pieces that bend where a crop starts to be worth cutting.
  const bend = (b: number) => (b > 0 ? i.costs.perBushel + i.costs.harvest / b : Infinity);
  const points = [0, bend(i.again[year]), bend(i.after[year]), 30].filter((p) => p >= 0 && p <= 30).sort((a, b) => a - b);
  const at: EvenPrice[] = [];
  for (let k = 1; k < points.length; k++) {
    const a = points[k - 1]!, b = points[k]!, ga = gap(a), gb = gap(b);
    if (ga * gb < 0) at.push({ price: a + ((b - a) * ga) / (ga - gb), above: gb > 0 ? "again" : "rest" });
  }
  if (at.length) return { at, always: null };
  const middle = points.slice(1).map((b, k) => gap((points[k]! + b) / 2)), most = middle.reduce((m, g) => (Math.abs(g) > Math.abs(m) ? g : m), 0);
  return { at, always: Math.abs(most) < 1e-9 ? "same" : most > 0 ? "again" : "rest" };
}

/** Money in and out over the next two summers, $ an acre, land included. Planting again is shown for both years. */
export function twoSummers(i: Inputs, year: Year) {
  const a = againPays(i.again[year], i.price, i.costs), first = -i.costs.rest - i.costs.land, second = crop(i.after[year], i.price, i.costs) - i.costs.land;
  return { again: [a, a] as const, rest: [first, second] as const };
}
