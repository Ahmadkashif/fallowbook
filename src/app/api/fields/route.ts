import { assertFreeName, getFields } from "@/product/book";
import { type FieldRow, NewField } from "@/product/model";
import { api } from "@/server/api";
import { assertRoom } from "@/server/plans";

export const GET = api(({ ws }) => ({ fields: getFields(ws) }));
export const POST = api(async ({ ws, body }) => {
  const given = await body(NewField);
  assertFreeName(ws, given.name);
  assertRoom(ws.id, "fields");
  const field = ws.data.insert<FieldRow>("field", given);
  ws.record("field.added", field.name);
  return { field };
});
