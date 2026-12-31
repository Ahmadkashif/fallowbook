import { type evenPrices, type evenYield, type Inputs, type Year } from "./compare.ts";
import { num, usd } from "./words.ts";

const kind = { poor: "a poor year", middle: "a middle year", good: "a good year" };
/** The yield at which the answer changes, in a sentence. */
export function sayYield(at: ReturnType<typeof evenYield>, i: Inputs, year: Year): string {
  if (at === null) return `In ${kind[year]}, resting loses more than a failed crop would, so planting again pays more at any yield.`;
  if (!Number.isFinite(at)) return "At this price no yield pays for hauling the grain.";
  const has = i.again[year];
  return `In ${kind[year]}, planting again pays more above ${num(at, 1)} bushels an acre. You entered ${num(has, 1)}, which is ${Math.abs(has - at) < 0.05 ? "the same" : `${num(Math.abs(has - at), 1)} ${has > at ? "over" : "short"}`}.`;
}
/** The price at which the answer changes, in a sentence. */
export function sayPrice(p: ReturnType<typeof evenPrices>, price: number, year: Year): string {
  if (p.always) return p.always === "same" ? `In ${kind[year]}, the two pay the same at every price.` : `In ${kind[year]}, ${p.always === "again" ? "planting again" : "resting"} pays more at every price up to $30.`;
  if (p.at.length === 1) { const e = p.at[0]!; return `In ${kind[year]}, ${e.above === "again" ? "planting again" : "resting"} pays more above ${usd(e.price, true)} a bushel, and ${e.above === "again" ? "resting" : "planting again"} below it. Your price is ${usd(price, true)}.`; }
  const [a, b] = p.at as [(typeof p.at)[0], (typeof p.at)[0]];
  return `In ${kind[year]}, ${a.above === "again" ? "planting again" : "resting"} pays more between ${usd(a.price, true)} and ${usd(b.price, true)} a bushel, and ${a.above === "again" ? "resting" : "planting again"} outside that. Your price is ${usd(price, true)}.`;
}
