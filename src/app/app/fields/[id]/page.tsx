import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { compare } from "@/engine/compare";
import { atToday } from "@/engine/past";
import { usd } from "@/engine/words";
import { Do } from "@/client/account-forms";
import { FieldForm, HarvestForm, HarvestTable } from "@/client/book-forms";
import { Strips } from "@/client/ground";
import { Planner } from "@/client/planner";
import { answered, getFalls, getHarvests, opening } from "@/product/book";
import { answerYear, fallNow, type FieldRow, pastOf, startYields } from "@/product/model";
import { pageWorkspace } from "@/server/page";
import { today } from "@/server/zone";

export const metadata: Metadata = { title: "Field" };
const said = { again: "Plant again", rest: "Rest", open: "Not decided" };

export default async function Page({ params, searchParams }: PageProps<"/app/fields/[id]">) {
  const ws = await pageWorkspace(), { id } = await params, { fall } = await searchParams, field = ws.data.find<FieldRow>("field", id);
  if (!field) notFound();
  const now = fallNow(today(ws)), asked = Number(fall), year = Number.isInteger(asked) && asked >= 1950 && asked <= now + 1 ? asked : now;
  const harvests = getHarvests(ws, id), falls = getFalls(ws, { field_id: id }), saved = falls.find((f) => f.year === year), first = opening(ws, id, year, saved);
  const atPrice = atToday(pastOf(harvests), first.price, first.costs), pays = Object.fromEntries(harvests.map((h) => [h.id, atPrice.rows.find((r) => r.year === h.year)!.pays]));
  const years = [...new Set([now + 1, now, ...falls.map((f) => f.year)])].sort((a, b) => b - a);
  return (
    <>
      <p className="back"><Link href="/app">All fields</Link></p>
      <div className="field-head"><div><h1>{field.name}</h1><p>{[`${field.acres.toLocaleString("en-US")} acres`, field.place, field.soil].filter(Boolean).join(", ")}</p>{field.notes && <p className="small">{field.notes}</p>}</div>{harvests.length > 0 && <Strips past={harvests} to={Math.max(now, harvests[0]!.year)} />}</div>
      <nav aria-label="Falls" className="falls-nav">{years.map((y) => <Link key={y} href={`/app/fields/${id}?fall=${y}`} aria-current={y === year ? "page" : undefined}>Fall {y}</Link>)}</nav>
      <Planner key={`${id}-${year}`} fieldId={id} first={first} saved={saved?.id ?? null} past={pastOf(harvests)} starting={startYields} me={ws.user.isAnonymous ? "" : ws.user.name} />
      <section aria-labelledby="past"><h2 id="past">Harvests on this field</h2>{harvests.length ? <HarvestTable rows={harvests} pays={pays} /> : <p>No harvest yet. Add the ones you remember. Five after wheat, or five after a rest, are enough for this field&apos;s own yields to take over.</p>}
        <details open={!harvests.length}><summary>Add a harvest</summary><HarvestForm fieldId={id} /></details></section>
      {falls.length > 0 && <section aria-labelledby="done"><h2 id="done">Choices so far</h2><ul className="lines plain">{falls.map((f) => { const h = answered(f, harvests), c = compare(f); return <li key={f.id} className="line"><strong><Link href={`/app/fields/${id}?fall=${f.year}`}>Fall {f.year}</Link></strong><span><span className="chosen" data-kind={f.choice}>{said[f.choice]}</span> {f.choice !== "open" && <>Middle year said {usd(c[f.choice].middle)}, poor year {usd(c[f.choice].poor)}.</>}</span><span className="small">{h ? `It made ${h.bushels} bushels in ${h.year}.` : f.choice === "open" ? "" : `The ${answerYear(f)} harvest will answer it.`} {f.why}</span><Do path={`/api/falls/${f.id}`} method="DELETE" confirm={`Delete fall ${f.year}?`}>Delete</Do></li>; })}</ul></section>}
      <section aria-labelledby="about"><h2 id="about">About this field</h2><details><summary>Change the name, acres or notes</summary><FieldForm field={field} button="Save field" /></details>
        <p className="row">{field.archived ? <Do path={`/api/fields/${id}`} method="PATCH" body={{ archived: false }}>Bring back</Do> : <Do path={`/api/fields/${id}`} method="PATCH" body={{ archived: true }}>Put away</Do>}<Do path={`/api/fields/${id}`} method="DELETE" then="/app" confirm={`Delete ${field.name} with its harvests and choices? This can't be undone.`}>Delete field</Do></p></section>
    </>
  );
}
