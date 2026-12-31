import type { Metadata } from "next";
import Link from "next/link";
import { compare } from "@/engine/compare";
import { againPays, restPays } from "@/engine/compare";
import { usd } from "@/engine/words";
import { answerYear } from "@/product/model";
import { answered, getFalls, getFields, getHarvests } from "@/product/book";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "Choices" };
export default async function Page() {
  const ws = await pageWorkspace(), fields = new Map(getFields(ws).map((f) => [f.id, f])), harvests = getHarvests(ws), falls = getFalls(ws).filter((f) => f.choice !== "open");
  const rows = falls.map((f) => { const h = answered(f, harvests), said = compare(f)[f.choice as "again" | "rest"]; return { f, h, said, made: h && (f.choice === "again" ? againPays : restPays)(h.bushels, h.price ?? f.price, f.costs) }; });
  const known = rows.filter((r) => r.made !== undefined), sum = (k: string) => { const r = known.filter((x) => x.f.choice === k); return { count: r.length, average: r.reduce((s, x) => s + x.made!, 0) / r.length, poor: r.filter((x) => x.made! <= x.said.poor).length }; };
  return (
    <>
      <h1>Choices and how they came out</h1>
      {!rows.length ? <p>No choices yet. Open a <Link href="/app">field</Link>, choose for this fall and save. The harvest that follows shows up here beside it.</p> : <>
        <div className="outcomes">{(["again", "rest"] as const).map((k) => { const s = sum(k); return <section key={k} data-kind={k}><h2>{k === "again" ? "Planted again" : "Rested"}</h2>{s.count ? <p><strong>{usd(s.average)}</strong> an acre a year on average, over {s.count} {s.count === 1 ? "choice" : "choices"} with a harvest. {s.poor} came out at or below the poor year in the book.</p> : <p>No harvest has answered one of these yet.</p>}</section>; })}</div>
        <p className="small">Counted at the costs saved with each fall, and at the price you got or, without one, the price you expected. These fields and years were not picked at random, so this does not prove which choice is better.</p>
        <p><a href="/api/book?what=falls" download>Download as a spreadsheet</a></p>
        <ul className="lines plain">{rows.map(({ f, h, said, made }) => <li key={f.id} className="line"><strong><Link href={`/app/fields/${f.fieldId}?fall=${f.year}`}>{fields.get(f.fieldId)?.name}, fall {f.year}</Link></strong><span><span className="chosen" data-kind={f.choice}>{f.choice === "again" ? "Plant again" : "Rest"}</span> by {f.chosenBy}. Expected {usd(said.middle)}, poor year {usd(said.poor)}.</span><span>{h ? <>Made {h.bushels} bushels in {h.year}: <strong>{usd(made!)}</strong></> : `Waiting for the ${answerYear(f)} harvest`}</span>{f.why && <span className="small">{f.why}</span>}</li>)}</ul></>}
    </>
  );
}
