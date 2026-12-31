// @ts-nocheck
import { readFileSync } from "node:fs";
const D = process.env.DATA ?? "."; // the folder with your own copies, see README.md
const { rest, fill } = await import("./old/water.ts");
const rows = readFileSync(`${D}/cases.csv`, "utf8").replaceAll("\r", "").trim().split("\n").slice(1).map((l) => { const [site, year, rot, slope, sw, y] = l.split(","); return { site: site!, year: +year!, rot: rot!, slope: +slope!, sw: sw ? +sw / 25.4 : null, y: y ? +y : null }; });
const LAT: any = { Sterling: 40.63, Stratton: 39.3, Walsh: 37.38 };
export const wx: any = {};
for (const s of Object.keys(LAT)) { const n = (v: string) => v === "M" ? null : v === "T" || v === "S" ? 0 : Number.isFinite(parseFloat(v)) ? parseFloat(v) : null; wx[s] = fill(JSON.parse(readFileSync(`${D}/wx/${s.toLowerCase()}.json`, "utf8")).data.filter((d: any) => d[0] < "2010").map((d: any) => ({ date: d[0], max: n(d[1]), min: n(d[2]), rain: n(d[3]) }))).days; }
const span = (s: string, a: string, b: string) => wx[s].filter((d: any) => d.date >= a && d.date < b);

export const left = readFileSync(`${D}/harvest.csv`, "utf8").replaceAll("\r", "").trim().split("\n").slice(1).map((l) => { const [site, year, rot, slope, v] = l.split(","); return { site: site!, year: +year!, rot: rot!, slope: +slope!, left: +v! / 25.4 }; });
export { rows, LAT, span, rest };
export const pairs = (a: number, b: number) => rows.filter((r) => r.rot === "w2" && r.sw != null && r.year >= a && r.year <= b).flatMap((r) => { const h = left.find((x) => x.site === r.site && x.slope === r.slope && x.rot === "w1" && x.year === r.year - 1); return h ? [{ ...r, start: h.left }] : []; });
