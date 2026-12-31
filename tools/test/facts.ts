// @ts-nocheck
import { cases } from "./replay.ts"; import { rows } from "./lib.ts"; import { readFileSync } from "node:fs";
const hrw = JSON.parse(readFileSync(`${process.env.DATA ?? "."}/wb/hrw.json`, "utf8")); const price = (y: number) => hrw[`${y}M07`] / 36.7437 - 0.6; const pay = (y: number, bu: number) => bu * (price(y) - 0.2) - 54.23;
const q = (v: number[], p: number) => { const s = [...v].sort((a, b) => a - b), k = (s.length - 1) * p, i = Math.floor(k); return +(s[i]! + ((s[i + 1] ?? s[i]!) - s[i]!) * (k - i)).toFixed(1); };
const C = cases.map((c) => ({ ...c, f: rows.find((r) => r.site === c.s && r.slope === c.i && r.year === c.y && r.rot === "wcf")!.y! }));
const T = (v: number[]) => [0, .2, .5, .8, 1].map((p) => q(v, p)).join(" / ");
console.log("yield again", T(C.map((c) => c.crop)), "after fallow", T(C.map((c) => c.f)));
const a = C.map((c) => pay(c.y, c.crop)), r = C.map((c) => (pay(c.y, c.f) - 17.41) / 2);
console.log("$ again", T(a), "$ rest", T(r)); console.log("lost: again", a.filter((x) => x < 0).length, "rest", r.filter((x) => x < 0).length, "of", a.length, "again better in", a.filter((x, i) => x > r[i]!).length);
const by = Map.groupBy(C.map((c, i) => ({ k: `${c.y} ${c.s}`, y: c.y, a: a[i]!, r: r[i]!, w: c.sw, yb: c.crop, f: c.f })), (x) => x.k); const m = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
for (const [k, v] of [...by].sort()) console.log(k, "water", m(v.map((x) => x.w)).toFixed(1), "yield", m(v.map((x) => x.yb)).toFixed(0), m(v.map((x) => x.f)).toFixed(0), "$", m(v.map((x) => x.a)).toFixed(0), m(v.map((x) => x.r)).toFixed(0), "price", price(v[0]!.y).toFixed(2));
for (const [t, ok] of [["under 3 in", (w: number) => w < 3], ["3 in or more", (w: number) => w >= 3]] as any) { const i = C.map((c, i) => i).filter((i) => ok(C[i]!.sw)); console.log(t, i.length, "again", m(i.map((j) => a[j]!)).toFixed(2), "rest", m(i.map((j) => r[j]!)).toFixed(2), "again lost", i.filter((j) => a[j]! < 0).length); }
console.log("without 2003"); { const i0 = C.map((_, i) => i).filter((i) => C[i]!.y !== 2003);
for (const [t, ok] of [["under 3 in", (w: number) => w < 3], ["3 in or more", (w: number) => w >= 3]] as any) { const i = i0.filter((i) => ok(C[i]!.sw)); console.log(t, i.length, "again", m(i.map((j) => a[j]!)).toFixed(2), "rest", m(i.map((j) => r[j]!)).toFixed(2), "again lost", i.filter((j) => a[j]! < 0).length); }
const x = i0.map((i) => C[i]!.sw), y = i0.map((i) => C[i]!.crop), mx = m(x), my = m(y); console.log("correlation of water and second wheat yield", (x.reduce((s, v, k) => s + (v - mx) * (y[k]! - my), 0) / Math.sqrt(x.reduce((s, v) => s + (v - mx) ** 2, 0) * y.reduce((s, v) => s + (v - my) ** 2, 0))).toFixed(2)); }
