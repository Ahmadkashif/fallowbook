// @ts-nocheck
// Accounting check only: same yields, prices, costs and frozen rules. Nothing tuned.
import { cases, rules } from "./replay.ts"; import { rows } from "./lib.ts"; import { readFileSync } from "node:fs";
const hrw = JSON.parse(readFileSync(`${process.env.DATA ?? "."}/wb/hrw.json`, "utf8")); const pay = (y: number, bu: number) => bu * (hrw[`${y}M07`] / 36.7437 - 0.8) - 54.23, REST = 17.41;
const wcf = (c: any, y = c.y) => rows.find((r) => r.site === c.s && r.slope === c.i && r.year === y && r.rot === "wcf")?.y;
const names = ["always fallow", "cutoff 3 in", "always plant", "engine"];
for (const [t, ok] of [["all years", () => true], ["without 2003", (c: any) => c.y !== 2003], ["without 2003 and 2008", (c: any) => c.y !== 2003 && c.y !== 2008]] as any) {
  const C = cases.filter((c) => ok(c) && wcf(c) != null);
  console.log("==", t, C.length, "plots");
  // A: walk, but a walk that starts rested pays for that rest, and a rest with no crop after it is dropped
  for (const k of names) {
    let m = 0, n = 0, b = 0, crops = 0, free = 0;
    for (const key of new Set(C.map((c) => c.s + c.i))) for (const start of [false, true]) {
      const q = C.filter((c) => c.s + c.i === key).sort((a, b) => a.y - b.y); let rested = start, prev = 0, owed = start;
      for (const c of q) {
        if (c.y !== prev + 1) { rested = k === "always plant" ? false : start; owed = rested; }
        prev = c.y;
        if (rested) { m += pay(c.y, wcf(c)!) - REST; n += 2; b += wcf(c)!; crops++; if (owed) free++; rested = false; owed = false; }
        else if (rules[k]!(c)) { m += pay(c.y, c.crop); n++; b += c.crop; crops++; } else rested = true;
      }
    }
    console.log("walk  ", k.padEnd(14), (m / n).toFixed(2), (b / n).toFixed(1), "acre-years", n, "crops", crops);
  }
  // B: same-year pairs. Planting takes 1 year. Resting takes 2: one rest, one crop after fallow.
  for (const k of names) { let m = 0, n = 0, b = 0, p = 0; for (const c of C) if (rules[k]!(c)) { m += pay(c.y, c.crop); n++; b += c.crop; p++; } else { m += pay(c.y, wcf(c)!) - REST; n += 2; b += wcf(c)!; } console.log("pairs ", k.padEnd(14), (m / n).toFixed(2), (b / n).toFixed(1), "acre-years", n, "planted", p); }
}
