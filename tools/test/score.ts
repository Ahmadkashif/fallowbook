// @ts-nocheck
import { cases, walk, rules } from "./replay.ts";
const show = (t: string, only: any) => { console.log("== " + t); for (const [k, r] of Object.entries(rules)) { const { by, ...w } = walk(r, only); console.log(k.padEnd(14), JSON.stringify(w)); } };
console.log("cases", cases.length, [...new Set(cases.map((c) => c.s + " " + c.y))].join(", "));
show("2003 to 2009", () => true); show("without 2008", (c: any) => c.y !== 2008);
const e = cases.map((c) => rules.engine!(c)); console.log("engine plants", e.filter(Boolean).length, "of", e.length);
