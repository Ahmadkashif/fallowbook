// @ts-nocheck
import { readFileSync } from "node:fs";
import { rows, LAT, span, rest, wx } from "./lib.ts";
const D = await import("./old/decide.ts");
const [from, to] = [+process.argv[2]!, +process.argv[3]!]; if (to > 2002 && process.argv[4] !== "SCORE-ONCE") throw Error("later years are hidden");
const hrw = JSON.parse(readFileSync(`${process.env.DATA ?? "."}/wb/hrw.json`, "utf8"));
const BASIS = 0.6, price = (y: number, m: string) => hrw[`${y}M${m}`] / 36.7437 - BASIS; // farm price about 60 cents under the Gulf
const PLANT = 54.23, REST = 17.41, PER = 0.2; // Colorado TB02-1 tables 5 and 6, overhead left out, flat harvest charge in
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const get = (s: string, y: number, rot: string, i: number) => rows.find((r) => r.site === s && r.year === y && r.rot === rot && r.slope === i);
const rainOf = (s: string, y: number) => span(s, `${y - 1}-09-25`, `${y}-06-20`).reduce((a: number, d: any) => a + (d.rain ?? 0), 0);
export type Case = { s: string; i: number; y: number; sw: number; crop: number; after: number | null; field: any; money: any; years: any[] };
export const cases: Case[] = [];
for (const s of Object.keys(LAT)) for (const i of [0, 1, 2]) for (let y = from; y <= to; y++) {
  const w = get(s, y, "w2", i); if (!w || w.sw == null || w.y == null) continue;
  const past = rows.filter((r) => r.site === s && r.slope === i && r.rot === "wcf" && r.year < y && r.y != null);
  if (!past.length) continue;
  const water = past.filter((r) => r.sw != null).map((r) => r.sw!);
  const field = { usual: mean(past.map((r) => r.y!)), usualWater: mean(water), holds: 14 };
  const R: number[] = []; const Y: number[] = []; for (let k = 1987; k < y; k++) { Y.push(k); R.push(rainOf(s, k)); }
  const ar = mean(R), years = Y.map((k, j) => ({ label: String(k), rain: R[j]! - ar, afterCrop: rest(span(s, `${k}-07-05`, `${k}-09-25`), LAT[s], { holds: 14 }, 2.5), added: rest(span(s, `${k - 1}-09-25`, `${k}-09-25`), LAT[s], { holds: 14 }, 4) - 4 }));
  cases.push({ s, i, y, sw: w.sw, crop: w.y, after: get(s, y + 1, "wcf", i)?.y ?? null, field, money: { price: price(y - 1, "09"), plant: PLANT, rest: REST, perBushel: PER }, years });
}
const pay = (y: number, bu: number) => bu * (price(y, "07") - PER) - PLANT;
export type Rule = (c: Case) => boolean; // true: plant
// Walk each slope. Any year without a measured second wheat plot ends the walk and starts another.
export function walk(rule: Rule, only: (c: Case) => boolean = () => true) {
  let money = 0, bu = 0, n = 0, plants = 0, calls = 0; const by: Record<string, number[]> = {};
  for (const s of Object.keys(LAT)) for (const i of [0, 1, 2]) for (const startResting of [false, true]) {
    let resting = startResting;
    for (let y = from; y <= to; y++) {
      const c = cases.find((c) => c.s === s && c.i === i && c.y === y), f = get(s, y, "wcf", i); if (!c || !f || f.y == null || !only(c)) { resting = startResting; continue; }
      let m: number;
      if (resting) { m = pay(y, f.y); bu += f.y; resting = false; }
      else { calls++; if (rule(c)) { plants++; m = pay(y, c.crop); bu += c.crop; } else { m = -REST; resting = true; } }
      money += m; n++; (by[`${s} ${y}`] ??= []).push(m);
    }
  }
  return { perAcreYear: +(money / n).toFixed(2), bushels: +(bu / n).toFixed(1), acreYears: n, calls, plants, by };
}
export const rules: Record<string, Rule> = { "always fallow": () => false, "always plant": () => true, engine: (c) => D.plan(c.field, c.money, c.years).lead(c.sw) >= 0 };
for (const k of [3, 4, 5, 6, 7, 8, 9]) rules[`cutoff ${k} in`] = (c) => c.sw >= k;
if (process.argv[1]!.endsWith("replay.ts")) {
  for (const c of cases) { const p = D.plan(c.field, c.money, c.years); console.log(c.y, c.s, c.i, "water", c.sw.toFixed(1), "usual", c.field.usual.toFixed(0), c.field.usualWater.toFixed(1), "$" + c.money.price.toFixed(2), "cutoff", p.cutoff, "says", D.yieldFor(c.field, c.sw, 0, true).toFixed(0), "got", c.crop.toFixed(0), p.lead(c.sw) >= 0 ? "PLANT" : "rest"); }
  for (const [k, r] of Object.entries(rules)) { const { by, ...w } = walk(r); console.log(k.padEnd(14), JSON.stringify(w)); }
}
