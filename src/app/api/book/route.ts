import { compare } from "@/engine/compare";
import { answered, getFalls, getFields, getHarvests } from "@/product/book";
import { api, download } from "@/server/api";
import { csv } from "@/server/export";

/** The whole book as a spreadsheet: one line for each harvest, or one for each fall's choice. */
export const GET = api(({ ws, req }) => {
  const names = new Map(getFields(ws).map((f) => [f.id, f])), harvests = getHarvests(ws);
  if (new URL(req.url).searchParams.get("what") === "falls") {
    const rows = getFalls(ws).map((f) => { const c = compare(f), h = answered(f, harvests); return { field: names.get(f.fieldId)?.name, acres: names.get(f.fieldId)?.acres, fall: f.year, "probe inches": f.water, price: f.price, choice: { open: "not chosen", again: "plant again", rest: "rest" }[f.choice], by: f.chosenBy, on: f.chosenOn, why: f.why,
      ...Object.fromEntries((["again", "rest"] as const).flatMap((k) => (["poor", "middle", "good"] as const).map((y) => [`${k === "again" ? "plant again" : "rest"}, ${y} year, $ an acre a year`, c[k][y].toFixed(2)]))), "bushels it made": h?.bushels }; });
    return download(csv(Object.keys(rows[0] ?? { field: "", fall: "", choice: "" }), rows), "fall choices.csv", "text/csv; charset=utf-8");
  }
  const rows = harvests.map((h) => ({ field: names.get(h.field_id)?.name, acres: names.get(h.field_id)?.acres, year: h.year, after: h.after, bushels: h.bushels, water: h.water, price: h.price, note: h.note }));
  return download(csv(["field", "acres", "year", "after", "bushels", "water", "price", "note"], rows), "harvests.csv", "text/csv; charset=utf-8");
});
