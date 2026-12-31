import { assertFreeName } from "@/product/book";
import { FieldLines } from "@/product/model";
import { api } from "@/server/api";
import { db } from "@/server/db";
import { assertRoom } from "@/server/plans";

/** All or nothing, so a mistake on line 40 doesn't leave 39 fields behind. */
export const POST = api(async ({ ws, body }) => {
  const { rows } = await body(FieldLines);
  assertRoom(ws.id, "fields", { adding: rows.length });
  db().transaction(() => { for (const r of rows) { assertFreeName(ws, r.name); ws.data.insert("field", r); } })();
  ws.record("fields.pasted", `${rows.length} fields`);
  return { added: rows.length };
});
