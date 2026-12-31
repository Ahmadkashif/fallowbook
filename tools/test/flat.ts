// @ts-nocheck
// The same plots at one plain price for every year, so no price series is needed. Added after scoring, as a check only.
import { cases } from "./replay.ts"; import { rows } from "./lib.ts";
const f = (c: any) => rows.find((r) => r.site === c.s && r.slope === c.i && r.year === c.y && r.rot === "wcf")!.y!;
for (const [t, C] of [["39 plots", cases.filter((c) => c.y !== 2003)], ["48 plots", cases], ["30 plots, no 2003 or 2008", cases.filter((c) => c.y !== 2003 && c.y !== 2008)]] as const) for (const p of [3, 4, 5, 6, 7]) {
  const pay = (b: number) => b * (p - 0.2) - 54.23; const run = (rule: (c: any) => boolean) => { let m = 0, n = 0; for (const c of C) if (rule(c)) { m += pay(c.crop); n++; } else { m += pay(f(c)) - 17.41; n += 2; } return (m / n).toFixed(2); };
  console.log(t, "$" + p, "again", run(() => true), "line", run((c) => c.sw >= 3), "rest", run(() => false), "lost again", C.filter((c) => pay(c.crop) < 0).length, "rest", C.filter((c) => pay(f(c)) - 17.41 < 0).length);
}
