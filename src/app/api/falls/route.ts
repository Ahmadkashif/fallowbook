import { getFalls } from "@/product/book";
import { FallChange, type FallRow, fallOf, type FieldRow } from "@/product/model";
import { api } from "@/server/api";
import { today } from "@/server/zone";

const words = { open: "not chosen yet", again: "plant again", rest: "rest it" };
export const GET = api(({ ws }) => ({ falls: getFalls(ws) }));
/** Saves one fall for one field. The costs and yields are kept with it, so later changes don't rewrite it. */
export const PUT = api(async ({ ws, body }) => {
  const g = await body(FallChange), field = ws.data.get<FieldRow>("field", g.fieldId, "That field");
  const old = ws.data.list<FallRow>("fall", { where: { field_id: field.id, year: g.year } })[0];
  const same = old && old.choice === g.choice && old.chosen_by === g.chosenBy;
  const row = { water: g.water, water_by: g.waterBy, water_on: g.waterOn, price: g.price, costs: g.costs, again: g.again, after: g.after, yields_from: g.yieldsFrom, choice: g.choice, chosen_by: g.choice === "open" ? "" : g.chosenBy, chosen_on: g.choice === "open" ? "" : same ? old.chosen_on : today(ws), why: g.why };
  const now = old ? ws.data.update<FallRow>("fall", old.id, row) : ws.data.insert<FallRow>("fall", { ...row, field_id: field.id, year: g.year });
  ws.record(old && old.choice === g.choice ? "fall.saved" : "fall.chosen", `${field.name}, fall ${g.year}: ${words[g.choice]}`, old, now);
  return { fall: fallOf(now) };
});
