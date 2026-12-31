import type { Metadata } from "next";
import Link from "next/link";
import { HarvestForm, HarvestTable, PasteBox } from "@/client/book-forms";
import { getFields, getHarvests } from "@/product/book";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "Harvests" };
export default async function Page() {
  const ws = await pageWorkspace(), fields = getFields(ws), rows = getHarvests(ws), name = new Map(fields.map((f) => [f.id, f.name]));
  return (
    <>
      <h1>Wheat harvests</h1>
      <p>The more years a field has, the more its poor, middle and good yields are its own.</p>
      <div className="two">
        <section aria-labelledby="one"><h2 id="one">Add one</h2>{fields.length ? <HarvestForm fields={fields.map(({ id, name }) => ({ id, name }))} /> : <p><Link href="/app#add">Add a field first</Link>, or paste rows with the acres and the fields are made for you.</p>}</section>
        <section aria-labelledby="many"><h2 id="many">Add many at once</h2><PasteBox kind="harvests" known={fields.map((f) => f.name)} /></section>
      </div>
      <section aria-labelledby="all"><h2 id="all">In the book</h2>{rows.length ? <><p><a href="/api/book" download>Download all {rows.length} as a spreadsheet</a></p><HarvestTable rows={rows.map((r) => ({ ...r, field: name.get(r.field_id) }))} /></> : <p>Nothing yet. Settlement sheets and insurance records are a good place to find old yields.</p>}</section>
    </>
  );
}
