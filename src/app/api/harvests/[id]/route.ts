import { assertFreeYear } from "@/product/book";
import { type FieldRow, HarvestChange, type HarvestRow } from "@/product/model";
import { api } from "@/server/api";

export const PATCH = api(async ({ ws, params, body }) => {
  const before = ws.data.get<HarvestRow>("harvest", params.id, "That harvest"), change = await body(HarvestChange);
  if (change.year) assertFreeYear(ws, before.field_id, change.year, before.id);
  const harvest = ws.data.update<HarvestRow>("harvest", before.id, change);
  ws.record("harvest.changed", `${ws.data.get<FieldRow>("field", before.field_id).name}, ${harvest.year}`, before, harvest);
  return { harvest };
});
export const DELETE = api(({ ws, params }) => {
  const gone = ws.data.remove<HarvestRow>("harvest", params.id, "That harvest");
  ws.record("harvest.deleted", `${ws.data.get<FieldRow>("field", gone.field_id).name}, ${gone.year}`, gone);
});
