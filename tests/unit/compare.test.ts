import { describe, expect, it } from "vitest";
import { againPays, compare, coverYield, evenPrices, evenYield, type Inputs, restPays, twoSummers, years } from "@/engine/compare";
import { atToday, fromPast, type Harvest, spread } from "@/engine/past";
import { trial } from "@/engine/trial";

const costs = { plant: 100, harvest: 20, perBushel: 0.5, rest: 40, land: 10 };
const base: Inputs = { price: 6.5, costs, again: { poor: 10, middle: 30, good: 45 }, after: { poor: 20, middle: 40, good: 60 } };

describe("the two choices, worked by hand", () => {
  const { again, rest } = compare(base);
  it("planting again: 30 bu at $6 net is $180, less 20, 100 and 10", () => expect(again.middle).toBeCloseTo(50));
  it("resting: 40 bu at $6 is $240, less 20, 100 and 40, halved, less land", () => expect(rest.middle).toBeCloseTo(30));
  it("poor year", () => { expect(again.poor).toBeCloseTo(-70); expect(rest.poor).toBeCloseTo(-30); });
  it("good year", () => { expect(again.good).toBeCloseTo(140); expect(rest.good).toBeCloseTo(90); });
  it("the two summers add up to the same yearly money", () => {
    for (const y of years) { const t = twoSummers(base, y); expect((t.rest[0] + t.rest[1]) / 2).toBeCloseTo(rest[y]); expect((t.again[0] + t.again[1]) / 2).toBeCloseTo(again[y]); }
  });
  it("land costs both choices the same", () => {
    const more = compare({ ...base, costs: { ...costs, land: 60 } });
    for (const y of years) expect(more.again[y] - more.rest[y]).toBeCloseTo(again[y] - rest[y]);
  });
  it("a failed crop costs what was planted and no more", () => { expect(againPays(0, 6.5, costs)).toBe(-110); expect(againPays(2, 6.5, costs)).toBe(-110); expect(restPays(0, 6.5, costs)).toBe(-80); });
});

describe("where the answer changes", () => {
  let seed = 7; const rnd = (a: number, b: number) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
  const random = (): Inputs => {
    const poor = rnd(0, 20), middle = poor + rnd(0, 25), p2 = rnd(0, 30), m2 = p2 + rnd(0, 25);
    return { price: rnd(2, 12), costs: { plant: rnd(30, 200), harvest: rnd(0, 40), perBushel: rnd(0, 0.8), rest: rnd(0, 90), land: rnd(0, 60) }, again: { poor, middle, good: middle + rnd(0, 25) }, after: { poor: p2, middle: m2, good: m2 + rnd(0, 25) } };
  };
  it("the break-even yield makes both pay the same, in 2,000 random cases", () => {
    let checked = 0;
    for (let n = 0; n < 2000; n++) { const i = random(); for (const y of years) { const b = evenYield(i, y); const rest = compare(i).rest[y]; if (b === null) expect(againPays(0, i.price, i.costs)).toBeGreaterThanOrEqual(rest - 1e-9); else { checked++; expect(againPays(b, i.price, i.costs)).toBeCloseTo(rest, 6); } } }
    expect(checked).toBeGreaterThan(5000);
  });
  it("every break-even price makes both pay the same, and none is missed", () => {
    let found = 0, none = 0;
    for (let n = 0; n < 2000; n++) {
      const i = random();
      for (const y of years) {
        const r = evenPrices(i, y), gap = (p: number) => { const c = compare({ ...i, price: p }); return c.again[y] - c.rest[y]; };
        for (const e of r.at) { found++; expect(gap(e.price)).toBeCloseTo(0, 6); expect(Math.sign(gap(e.price + 1e-4))).toBe(e.above === "again" ? 1 : -1); }
        let turns = 0; for (let p = 0.05, last = Math.sign(gap(0)); p <= 30; p += 0.05) { const s = Math.sign(gap(p)); if (s && last && s !== last) turns++; if (s) last = s; }
        expect(r.at.length).toBeGreaterThanOrEqual(turns);
        if (r.always) { none++; expect(turns).toBe(0); }
      }
    }
    expect(found).toBeGreaterThan(1000); expect(none).toBeGreaterThan(50);
  });
  it("the yield that covers its costs", () => expect(againPays(coverYield(base), base.price, costs)).toBeCloseTo(0));
  it("a price under the hauling cost never breaks even", () => { expect(coverYield({ ...base, price: 0.4 })).toBe(Infinity); });
});

describe("what the field has done", () => {
  const h = (year: number, after: Harvest["after"], bushels: number, water: number | null = null): Harvest => ({ year, after, bushels, water });
  const start = { again: trial.again, after: trial.after };
  it("keeps the starting yields until there are five of a kind", () => {
    const four = [10, 20, 30, 40].map((b, k) => h(2015 + k, "wheat", b));
    expect(fromPast(four, start)).toMatchObject({ again: trial.again, own: { again: false, after: false }, counts: { again: 4, after: 0 } });
    const five = [...four, h(2020, "wheat", 50)];
    expect(fromPast(five, start)).toMatchObject({ again: { poor: 18, middle: 30, good: 42 }, after: trial.after, own: { again: true, after: false } });
  });
  it("orders the three years", () => { const s = spread([44, 3, 21, 30, 12, 9]); expect(s.poor).toBeLessThanOrEqual(s.middle); expect(s.middle).toBeLessThanOrEqual(s.good); });
  it("counts losses at today's price", () => {
    const t = atToday([h(2019, "wheat", 5), h(2020, "wheat", 40), h(2021, "rest", 5), h(2022, "rest", 50)], 6.5, costs);
    expect(t.again).toMatchObject({ count: 2, lost: 1 }); expect(t.rest).toMatchObject({ count: 2, lost: 1 }); expect(t.again.worst).toBeCloseTo(-100);
  });
  it("the water reading changes nothing", () => {
    const at = (w: number | null) => [12, 22, 31, 35, 40, 41].map((b, k) => h(2015 + k, k % 2 ? "rest" : "wheat", b, w));
    expect(fromPast(at(1), start)).toEqual(fromPast(at(12), start));
    expect(atToday(at(1), 6, costs).again).toEqual(atToday(at(null), 6, costs).again);
  });
});
