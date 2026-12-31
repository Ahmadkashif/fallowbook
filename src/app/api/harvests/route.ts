import { assertFreeYear, getHarvests } from "@/product/book";
import { type FieldRow, type HarvestRow, NewHarvest } from "@/product/model";
import { api } from "@/server/api";

export const GET = api(({ ws }) => ({ harvests: getHarvests(ws) }));
export const POST = api(async ({ ws, body }) => {
  const { fieldId, ...given } = await body(NewHarvest), field = ws.data.get<FieldRow>("field", fieldId, "That field");
  assertFreeYear(ws, field.id, given.year);
  const harvest = ws.data.insert<HarvestRow>("harvest", { ...given, field_id: field.id });
  ws.record("harvest.added", `${field.name}, ${given.year}`, undefined, `${given.bushels} bu an acre after ${given.after}`);
  return { harvest };
});
