import { compare } from "../engine/compare.ts";
import { fromPast } from "../engine/past.ts";
import { db } from "../server/db.ts";
import type { Scoped } from "../server/scoped.ts";
import { today } from "../server/zone.ts";
import { costsOf, fallNow, type FieldRow, startBook, startYields } from "./model.ts";

/** A made-up farm with twelve years of wheat behind it. Used by "try it with sample data" and by `npm run seed`. */
export function seedSample({ id, data }: { id: string; data: Scoped }) {
  const day = today({ id }), now = fallNow(day), book = { ...startBook, price: 5.6, land: 18, source: "own" };
  data.insert("costs", { plant: book.plant, rest: book.rest, harvest: book.harvest, per_bushel: book.perBushel, land: book.land, price: book.price, source: book.source });
  // The history as it would have grown, so that page is not empty either.
  const lines: string[][] = [], moment = new Date().toISOString(), past = (at: string) => (at < moment ? at : moment), pastDay = (d: string) => (d < day ? d : day); // in early summer the sample's fall is still ahead
  const log = (...line: [at: string, who: string, action: string, subject: string]) => lines.push([past(line[0]), ...line.slice(1)]);
  log(`${now - 5}-08-02T14:10:00.000Z`, "Dana Whitlock", "costs.changed", "Farm costs"); log(`${now - 5}-08-02T14:41:00.000Z`, "Dana Whitlock", "fields.pasted", "6 fields"); log(`${now - 5}-08-02T15:05:00.000Z`, "Dana Whitlock", "harvests.pasted", "past harvests");
  const costs = costsOf(book), prices = [4.1, 3.2, 3.4, 4.9, 4.2, 4.6, 6.8, 8.9, 7.6, 5.6, 5.2, 5.5];
  // Bushels by harvest year, oldest first. w: after wheat, r: after a rest, -: resting that summer.
  const farm: [string, number, string, string, string, string][] = [
    ["Windmill quarter", 154, "Section 14, north of the county road", "Silt loam", "w31 w22 w38 w9 - r47 w29 w34 w12 - r41 w26", "Holds snow along the north fence."],
    ["Schoolhouse strip", 78, "East of the old school", "Loam", "- r39 - r52 - r33 - r28 - r44 - r36", "Always rested every other year until now."],
    ["Dad's eighty", 80, "Section 9, south half", "Silt loam", "w27 w35 w18 w30 w41 w6 w24 w33 w15 w37 w21 w28", "Wheat every year since the pivot came out."],
    ["Hilltop", 112, "Section 22", "Sandy loam, thin on the crown", "- r31 w14 - r26 w8 - r22 w3 - r29 w17", "Blows if it is worked."],
    ["Creek bottom", 46, "Along the dry creek", "Clay loam", "w44 w39 - r58 w36 w41 w20 - r55 w47 w32 w40", ""],
    ["New ground", 160, "Section 3, rented from the Hollis family", "Loam", "- - - - - - - - - - r34 w19", "Third year on this lease."],
  ];
  const water = (y: number, k: number) => +(2 + ((y * 7 + k * 5) % 60) / 10).toFixed(1);
  const fields = farm.map(([name, acres, place, soil, years, notes], k) => {
    const f = data.insert<FieldRow>("field", { name, acres, place, soil, notes }), harvests: { year: number; after: "wheat" | "rest"; bushels: number; water: number }[] = [];
    years.split(" ").forEach((c, i) => { if (c !== "-") harvests.push({ year: now - 11 + i, after: c[0] === "w" ? "wheat" : "rest", bushels: +c.slice(1), water: water(i, k) }); });
    for (const h of harvests) data.insert("harvest", { ...h, field_id: f.id, price: prices[h.year - now + 11], note: h.bushels < 10 ? "Dry from April on. Barely worth cutting." : "" });
    return { f, k, harvests };
  });
  const whys = { again: ["Stubble is clean and we need the grain for the co-op contract.", "Good stand of residue, planted into it.", "Price is worth the chance."], rest: ["Cheat grass is getting ahead of us.", "Used a year to clean it up.", "Too dry to get it out of the ground."] };
  for (let year = now - 5; year <= now; year++) for (const { f, k, harvests } of fields) {
    const next = harvests.find((h) => h.year === year + 1), later = harvests.find((h) => h.year === year + 2), had = harvests.some((h) => h.year === year);
    if (!had) continue; // nothing to choose the fall after a rest: it gets planted
    const choice = year === now ? (["again", "open", "rest", "open", "again", "open"] as const)[k]! : next?.after === "wheat" ? "again" : later?.after === "rest" || year === now - 1 ? "rest" : "open";
    const before = harvests.filter((h) => h.year <= year), y = fromPast(before, startYields), price = year === now ? book.price : prices[year - now + 11]!;
    const pays = compare({ price, costs, again: y.again, after: y.after });
    data.insert("fall", { field_id: f.id, year, water: year === now && choice === "open" && k === 5 ? null : water(year - now + 12, k), water_by: "Sam Ortega", water_on: pastDay(`${year}-08-${String(12 + k).padStart(2, "0")}`), price, costs, again: y.again, after: y.after, yields_from: y.own.again || y.own.after ? "past" : "trial",
      choice, chosen_by: choice === "open" ? "" : k % 2 ? "Sam Ortega" : "Dana Whitlock", chosen_on: choice === "open" ? "" : pastDay(`${year}-09-0${(k % 8) + 1}`), why: choice === "open" ? "" : pays.again.poor < -100 && choice === "rest" ? "Can't carry another poor year on this one." : whys[choice][(year + k) % 3] });
    if (choice !== "open") log(`${year}-09-0${(k % 8) + 1}T1${k}:20:00.000Z`, k % 2 ? "Sam Ortega" : "Dana Whitlock", "fall.chosen", `${f.name}, fall ${year}: ${choice === "again" ? "plant again" : "rest it"}`);
    if (next && year < now) log(`${year + 1}-07-1${k}T09:15:00.000Z`, "Sam Ortega", "harvest.added", `${f.name}, ${year + 1}`);
  }
  const write = db().prepare("insert into audit (workspace_id, user_name, action, subject, at) values (?, ?, ?, ?, ?)");
  for (const [at, who, action, subject] of lines.sort((x, y) => x[0]!.localeCompare(y[0]!))) write.run(id, who, action, subject, at);
}
