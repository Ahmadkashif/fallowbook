import { assertFreeName, getFalls, getHarvests } from "@/product/book";
import { FieldChange, type FieldRow } from "@/product/model";
import { api } from "@/server/api";

export const GET = api(({ ws, params }) => {
  const field = ws.data.get<FieldRow>("field", params.id, "That field");
  return { field, harvests: getHarvests(ws, field.id), falls: getFalls(ws, { field_id: field.id }) };
});
export const PATCH = api(async ({ ws, params, body }) => {
  const before = ws.data.get<FieldRow>("field", params.id, "That field"), change = await body(FieldChange);
  if (change.name) assertFreeName(ws, change.name, before.id);
  const field = ws.data.update<FieldRow>("field", before.id, change);
  ws.record("field.changed", field.name, before, field);
  return { field };
});
export const DELETE = api(({ ws, params }) => {
  const gone = ws.data.remove<FieldRow>("field", params.id, "That field");
  ws.record("field.deleted", gone.name, gone);
});
