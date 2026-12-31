import type { Metadata } from "next";
import Link from "next/link";
import { Ground, Strips } from "@/client/ground";
import { compare, evenPrices, evenYield } from "@/engine/compare";
import { sayPrice, sayYield } from "@/engine/say";
import { usd } from "@/engine/words";
import { example, exampleField } from "@/product/example";
import { startBook, total } from "@/product/model";

export const metadata: Metadata = { title: "How it works", description: "From your costs to a written choice for each field, in five steps.", alternates: { canonical: "/how-it-works" } };
export default function Page() {
  const c = compare(example);
  return (
    <main className="page">
      <h1>From the seed bill to a written choice</h1>
      <p>The pictures here use the numbers a new account starts with. You replace them with your own.</p>
      <ol className="walk">
        <li><div><h2>Enter your costs once</h2><p>What it takes to plant and carry a crop, to cut it, to haul a bushel, and to keep a field clean for a year. Rent or land tax is charged every year to both choices.</p></div>
          <table className="shot pay"><caption>Starting costs, $ an acre</caption><tbody>{startBook.plant.map((x) => <tr key={x.name}><th scope="row">{x.name}</th><td>{usd(x.amount)}</td></tr>)}<tr><th scope="row">Planting and carrying a crop</th><td>{usd(total(startBook.plant))}</td></tr><tr><th scope="row">A year of rest</th><td>{usd(total(startBook.rest))}</td></tr></tbody></table></li>
        <li><div><h2>Bring in the yields you have</h2><p>Paste them from a spreadsheet or type them in. Rows that can&apos;t be read are shown with the reason, and you fix them on the spot. Five harvests of a kind are enough for a field to use its own poor, middle and good yields.</p></div><div className="shot"><Strips past={exampleField} to={2026} /></div></li>
        <li><div><h2>Look at both choices for one field</h2><p>Set the price you expect. Above the ground line is money made, below it is money lost. A rested field&apos;s money is split over the two years it takes. A crop too poor to cut is left standing, so harvest is not charged.</p></div><Ground i={example} up={190} down={170} /></li>
        <li><div><h2>Find where the answer changes</h2><p>If you sit close to the line, a small surprise changes which choice was right. If you sit far from it, a few cents either way won&apos;t matter.</p></div><div className="shot"><p>{sayYield(evenYield(example, "poor"), example, "poor")}</p><p>{sayYield(evenYield(example, "good"), example, "good")}</p><p style={{ margin: 0 }}>{sayPrice(evenPrices(example, "good"), example.price, "good")}</p></div></li>
        <li><div><h2>Write it down, and see how it came out</h2><p>Save the choice with a name, a reason and the probe reading. The numbers are kept as they were that day. When the harvest is in, it stands beside what you expected.</p><p className="row"><Link className="button" href="/sign-up">Start free</Link></p></div><div className="shot"><p><strong>Fall 2025, plant again.</strong> Middle year said {usd(c.again.middle)}, poor year {usd(c.again.poor)}.</p><p style={{ margin: 0 }}>The 2026 harvest will answer it.</p></div></li>
      </ol>
    </main>
  );
}
