import { getBook } from "@/product/book";
import { type CostRow, CostsChange } from "@/product/model";
import { api } from "@/server/api";

export const GET = api(({ ws }) => ({ costs: getBook(ws) }));
export const PUT = api(async ({ ws, body }) => {
  const { perBushel, ...given } = await body(CostsChange), old = ws.data.list<CostRow>("costs")[0], row = { ...given, per_bushel: perBushel, source: "own" };
  const now = old ? ws.data.update<CostRow>("costs", old.id, row) : ws.data.insert<CostRow>("costs", row);
  ws.record("costs.changed", "Farm costs", old, now);
  return { costs: getBook(ws) };
});
