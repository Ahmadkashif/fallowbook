import type { Metadata } from "next";
import { history } from "@/server/audit";
import { pageWorkspace } from "@/server/page";
import { zoneOf } from "@/server/zone";

export const metadata: Metadata = { title: "History" };

const words: Record<string, string> = { "workspace.zone": "changed the time zone", "field.added": "added a field", "field.changed": "changed a field", "field.deleted": "deleted a field", "fields.pasted": "pasted", "harvest.added": "added a harvest", "harvest.changed": "changed a harvest", "harvest.deleted": "deleted a harvest", "harvests.pasted": "pasted", "costs.changed": "changed the costs", "fall.saved": "saved", "fall.chosen": "chose", "fall.deleted": "deleted" };

export default async function Page() {
  const ws = await pageWorkspace(), when = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: zoneOf(ws).zone });
  return (
    <>
      <h1>History</h1>
      <p>The last 200 changes in this workspace. The full record is in the export.</p>
      {history(ws.id, { count: 1 }).length === 0 && <p>Nothing has changed yet.</p>}
      <ul className="log plain">{history(ws.id, { count: 200 }).map((h) => (
        <li key={h.id}><time dateTime={h.at}>{when.format(new Date(h.at))}</time> {h.user_name} {words[h.action] ?? h.action.replace(".", " ")}{h.subject && `: ${h.subject}`}</li>
      ))}</ul>
    </>
  );
}
