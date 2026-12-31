import { type FallRow, type FieldRow, fallOf } from "@/product/model";
import { paper } from "@/product/paper";
import { getHarvests } from "@/product/book";
import { api, download } from "@/server/api";

export const GET = api(async ({ ws, params }) => {
  const fall = fallOf(ws.data.get<FallRow>("fall", params.id, "That fall")), field = ws.data.get<FieldRow>("field", fall.fieldId);
  return download(await paper(ws.name, field, fall, getHarvests(ws, field.id), ws.sample) as Uint8Array<ArrayBuffer>, `${field.name}, fall ${fall.year}.pdf`, "application/pdf");
});
