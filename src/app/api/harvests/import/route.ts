import { assertFreeYear, getFields } from "@/product/book";
import { type FieldRow, HarvestLines } from "@/product/model";
import { api } from "@/server/api";
import { db } from "@/server/db";
import { Oops } from "@/server/errors";
import { assertRoom } from "@/server/plans";

/** Adds past harvests by field name. A field that isn't there yet is made when its acres are given. */
export const POST = api(async ({ ws, body }) => {
  const { rows } = await body(HarvestLines);
  const ids = new Map(getFields(ws).map((f) => [f.name.toLowerCase(), f.id]));
  let made = 0;
  db().transaction(() => {
    for (const { field, acres, ...h } of rows) {
      let id = ids.get(field.toLowerCase());
      if (!id) {
        if (!acres) throw new Oops(400, `There is no field called ${field} yet. Give its acres, or add the field first.`);
        assertRoom(ws.id, "fields");
        id = ws.data.insert<FieldRow>("field", { name: field, acres }).id;
        ids.set(field.toLowerCase(), id); made++;
      }
      try { assertFreeYear(ws, id, h.year); } catch { throw new Oops(409, `${field} already has a harvest for ${h.year}.`); }
      ws.data.insert("harvest", { ...h, field_id: id });
    }
  })();
  ws.record("harvests.pasted", `${rows.length} harvests${made ? `, ${made} new fields` : ""}`);
  return { added: rows.length, made };
});
