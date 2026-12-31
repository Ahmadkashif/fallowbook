import { type FallRow, type FieldRow, fallOf } from "@/product/model";
import { api } from "@/server/api";

export const GET = api(({ ws, params }) => ({ fall: fallOf(ws.data.get<FallRow>("fall", params.id, "That fall")) }));
export const DELETE = api(({ ws, params }) => {
  const gone = ws.data.remove<FallRow>("fall", params.id, "That fall");
  ws.record("fall.deleted", `${ws.data.get<FieldRow>("field", gone.field_id).name}, fall ${gone.year}`, gone);
});
