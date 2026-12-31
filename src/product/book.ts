import { compare, coverYield, evenPrices, evenYield } from "../engine/compare.ts";
import { atToday, fromPast } from "../engine/past.ts";
import { db } from "../server/db.ts";
import { Oops } from "../server/errors.ts";
import type { Workspace } from "../server/workspace.ts";
import { answerYear, bookOf, type CostRow, costsOf, type Fall, type FallRow, fallOf, type FieldRow, type HarvestRow, pastOf, startYields } from "./model.ts";

export const getBook = (ws: Workspace) => bookOf(ws.data.list<CostRow>("costs")[0]);
export const hasCosts = (ws: Workspace) => ws.data.count("costs") > 0;
export const getFields = (ws: Workspace) => ws.data.list<FieldRow>("field", { order: "name", limit: 5000 });
export const getHarvests = (ws: Workspace, fieldId?: string) => ws.data.list<HarvestRow>("harvest", { where: fieldId ? { field_id: fieldId } : {}, order: "year", desc: true, limit: 20_000 });
export const getFalls = (ws: Workspace, where: { field_id?: string; year?: number } = {}) => ws.data.list<FallRow>("fall", { where, order: "year", desc: true, limit: 20_000 }).map(fallOf);

/** What the form opens with: the saved fall, or the farm's costs with the field's own past. */
export function opening(ws: Workspace, fieldId: string, year: number, saved?: Fall): Omit<Fall, "id" | "updated"> {
  if (saved) return saved;
  const book = getBook(ws), y = fromPast(pastOf(getHarvests(ws, fieldId)), startYields);
  return { fieldId, year, water: null, waterBy: "", waterOn: "", price: book.price, costs: costsOf(book), again: y.again, after: y.after, yieldsFrom: y.own.again || y.own.after ? "past" : "trial", choice: "open", chosenBy: "", chosenOn: "", why: "" };
}

export const answered = (f: Fall, harvests: HarvestRow[]) => (f.choice === "open" ? undefined : harvests.find((h) => h.field_id === f.fieldId && h.year === answerYear(f) && h.after === (f.choice === "again" ? "wheat" : "rest")));
export function sums(f: Pick<Fall, "price" | "costs" | "again" | "after">, past: HarvestRow[]) {
  return { pays: compare(f), cover: coverYield(f), evenYield: evenYield(f, "middle"), evenPrice: evenPrices(f, "middle"), today: atToday(pastOf(past), f.price, f.costs) };
}

/** Two fields with one name would make a pasted sheet land on the wrong one. */
export function assertFreeName(ws: Workspace, name: string, except?: string) {
  const row = db().prepare("select id from field where workspace_id = ? and lower(name) = lower(?) and id is not ?").get(ws.id, name, except ?? null);
  if (row) throw new Oops(409, `There is already a field called ${name}.`);
}
export function assertFreeYear(ws: Workspace, fieldId: string, year: number, except?: string) {
  const row = db().prepare("select id from harvest where workspace_id = ? and field_id = ? and year = ? and id is not ?").get(ws.id, fieldId, year, except ?? null);
  if (row) throw new Oops(409, `This field already has a harvest for ${year}. Change that one instead.`);
}
