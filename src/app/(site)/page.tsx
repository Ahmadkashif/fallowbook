import Link from "next/link";
import { Do } from "@/client/account-forms";
import { PayTable, Strips } from "@/client/ground";
import { Live } from "@/client/live";
import { trial } from "@/engine/trial";
import { usd } from "@/engine/words";
import { example, exampleField } from "@/product/example";

export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return (
    <main className="home">
      <Live start={example}>
        <h1>Wheat again, or a year of rest?</h1>
        <p>See what each one pays you, field by field, in a poor year, a middle year and a good one. Your costs, your price, your own yields.</p>
        <div className="row"><Do path="/api/sample" then="/app">Try it with sample data</Do><Link className="button" href="/sign-up">Start free</Link></div>
      </Live>

      <section className="slice duo wide-right">
        <div><h2>One crop in two years has to pay for two years</h2><p>A rested field often makes the better crop. It also makes only one, and the field still costs you the summer it lies idle. Fallowbook splits that money over both years, so the two choices can be read side by side.</p><p>The poor year stands first, at the same size as the others. That is the one that hurts.</p></div>
        <PayTable i={example} caption="With the starting numbers, dollars an acre a year. Yours will differ." />
      </section>

      <section className="slice straw">
        <div className="duo wide-right top"><div><h2>The field&apos;s own years take over</h2><p>Paste the yields you have. After five harvests of a kind, that field stops using our starting yields and uses its own.</p><p>Each fall you save the probe reading, the choice, who made it and why. The next harvest goes in beside it.</p></div>
          <figure style={{ margin: 0 }}><Strips past={exampleField} to={2026} /><figcaption className="small" style={{ color: "var(--ink)", marginTop: ".6rem" }}>A made-up quarter from the air. Gold is wheat, as long as its bushels. Brown is a year of rest.</figcaption></figure></div>
      </section>

      <section className="slice duo">
        <div className="sheet" aria-label="Part of a printed page, made-up example"><h3 style={{ fontSize: "1.3rem" }}>Windmill quarter, fall 2026</h3><p>Made-up example, 154 acres</p><h3>Choice: Plant wheat again</h3><p>Made by Dana Whitlock. Why: stubble is clean, and the price is worth the chance.</p><PayTable i={example} /><h3>Where the answer changes</h3><p>The yield and the price at which resting would pay more.</p></div>
        <div><h2>A page for the landlord or the lender</h2><p>When someone else has a stake in the field, print one page with the choice, the money and the numbers behind it. It says plainly that these are your estimates. It doesn&apos;t claim to meet a lender&apos;s, a landlord&apos;s or an insurer&apos;s rules.</p><p><a href="/example-page.pdf">Open an example page (PDF)</a></p></div>
      </section>

      <section className="slice soil">
        <div className="duo top"><div><h2>We built a rule that decides for you. It lost.</h2><p className="big">At these three sites, planting again paid best on average, and resting every time paid least.</p></div>
          <div><p>So Fallowbook doesn&apos;t tell you what to do. We tested on Colorado State University&apos;s published plots at Sterling, Stratton and Walsh. The limits matter as much as the result: wheat after wheat, {trial.all.siteYears} site-years, 1999 costs. And an average says nothing about a dry year, when a grower can lose the most.</p><p>Planting again lost money on {trial.lost.again} of {trial.lost.of} plots, resting on {trial.lost.rest} of {trial.lost.of}. The worst plot lost {usd(-trial.worst.again)} an acre a year planted again and {usd(-trial.worst.rest)} rested.</p><p><Link href="/method">Read the whole test, with what went wrong</Link></p></div></div>
      </section>

      <section className="slice duo">
        <h2>$149 a year for a farm, after 60 days free</h2>
        <div><p>For wheat growers on dry land who choose between wheat after wheat and wheat after a rest, and for the consultants who walk their fields. It doesn&apos;t do corn, sorghum or millet yet.</p><p className="row"><Link className="button" href="/sign-up">Start free</Link><Link href="/pricing">See both plans</Link></p></div>
      </section>
    </main>
  );
}
