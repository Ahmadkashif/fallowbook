import type { Metadata } from "next";
import Link from "next/link";
import { product } from "@config";

export const metadata: Metadata = { title: "Pricing", description: "$149 a year for a farm, $449 for an adviser. The first 60 days are free.", alternates: { canonical: "/pricing" } };
const about: Record<string, string> = { farm: "For one farm that chooses for its own fields.", adviser: "For a consultant or a co-op agronomist who walks fields for several growers. One book, with every grower's fields in it." };
export default function Page() {
  return (
    <main className="page">
      <div className="duo top"><h1>Paid by the year, once the first fall is free</h1><div><p>You get {product.trialDays} days free and no card is asked for. Start in August and the trial covers the whole choice for this fall. When it ends you can still read, print and download everything.</p><p><Link className="button" href="/sign-up">Start free</Link></p></div></div>
      <ul className="plans plain">{product.plans.map((p) => <li key={p.id}><div className="acre" aria-hidden="true" /><h2>{p.name}</h2><p className="price">${p.yearly.toLocaleString("en-US")} a year</p><p>{about[p.id]}</p><p>Up to {p.limits.fields} fields and {p.limits.members} people. About ${(p.yearly / p.limits.fields).toFixed(2)} a field when it is full.</p></li>)}</ul>
      <section className="duo top"><div><h2>Set against the crop</h2><p>On 1,000 acres of wheat ground, $149 is 15 cents an acre. We can&apos;t promise it will earn that back. Nobody has yet measured what a written comparison is worth to a farm.</p></div><div><h2>What both plans have</h2><p>The comparison, the record of choices, pasting from spreadsheets, printed pages and full downloads. Prices are in US dollars, before tax.</p></div></section>
    </main>
  );
}
