import type { Metadata } from "next";
import Link from "next/link";
import { compare } from "@/engine/compare";
import { usd } from "@/engine/words";
import { FieldForm, PasteBox } from "@/client/book-forms";
import { getFalls, getFields, getHarvests, hasCosts, opening } from "@/product/book";
import { fallNow } from "@/product/model";
import { pageWorkspace } from "@/server/page";
import { today } from "@/server/zone";

export const metadata: Metadata = { title: "Fields" };
const said = { again: "Plant again", rest: "Rest", open: "Not decided" };

export default async function Page() {
  const ws = await pageWorkspace(), all = getFields(ws), fields = all.filter((f) => !f.archived), year = fallNow(today(ws)), falls = getFalls(ws, { year }), costs = hasCosts(ws), harvests = getHarvests(ws);
  const rows = fields.map((f) => { const saved = falls.find((x) => x.fieldId === f.id), o = opening(ws, f.id, year, saved), last = harvests.find((h) => h.field_id === f.id); return { f, saved, c: compare(o), choice: saved?.choice ?? "open", rested: last ? last.year < year : false }; });
  const acres = (c: string) => rows.filter((r) => r.choice === c).reduce((s, r) => s + r.f.acres, 0);
  const steps = [["/app/costs", "Enter what a crop and a year of rest cost you", costs], ["#add", "Add your fields", all.length > 0], ["/app/harvests", "Add past wheat harvests, as far back as you have them", harvests.length > 0]] as const;
  return (
    <>
      <h1>Fall {year}</h1>
      {steps.some((s) => !s[2]) && <section aria-labelledby="start" className="start"><h2 id="start">Set up your book</h2><ol>{steps.map(([href, label, done]) => <li key={href} data-done={done || undefined}><a href={href}>{label}</a>{done && ", done"}</li>)}</ol><p>Until you enter your own, the sums use costs from a 2023 Colorado State University budget and yields from its plots.</p></section>}
      {rows.length > 0 && <>
        <p className="tally">{[["again", "to plant again"], ["rest", "to rest"], ["open", "not decided"]].map(([k, t]) => <span key={k} data-kind={k}><strong>{Math.round(acres(k!)).toLocaleString("en-US")}</strong> acres {t}</span>)}</p>
        <div className="wide"><table className="fields"><caption>Dollars an acre a year. Open a field to change its numbers.</caption>
          <thead><tr><th rowSpan={2} scope="col">Field</th><th rowSpan={2} scope="col">Choice</th><th colSpan={2} scope="colgroup">Poor year</th><th colSpan={2} scope="colgroup">Middle year</th></tr><tr>{["Again", "Rest", "Again", "Rest"].map((t, k) => <th key={k} scope="col">{t}</th>)}</tr></thead>
          <tbody>{rows.map(({ f, c, choice, saved, rested }) => <tr key={f.id}><th scope="row"><Link href={`/app/fields/${f.id}`}>{f.name}</Link><small>{f.acres.toLocaleString("en-US")} acres</small></th><td data-label="Choice"><span className="chosen" data-kind={choice}>{said[choice]}</span>{saved && choice !== "open" ? <small>{saved.chosenBy}</small> : rested ? <small>Rested this summer</small> : null}</td>
            {([["again", "poor"], ["rest", "poor"], ["again", "middle"], ["rest", "middle"]] as const).map(([k, y]) => <td key={k + y} data-label={`${k === "again" ? "Again" : "Rest"}, ${y}`} data-loss={c[k][y] < 0 || undefined}>{usd(c[k][y])}</td>)}</tr>)}</tbody></table></div></>}
      {all.length > fields.length && <details><summary>Fields put away ({all.length - fields.length})</summary><ul>{all.filter((f) => f.archived).map((f) => <li key={f.id}><Link href={`/app/fields/${f.id}`}>{f.name}</Link></li>)}</ul></details>}
      <div className="two" id="add"><section aria-labelledby="one"><h2 id="one">Add a field</h2><FieldForm /></section><section aria-labelledby="many"><h2 id="many">Add many at once</h2><PasteBox kind="fields" known={all.map((f) => f.name)} /></section></div>
    </>
  );
}
