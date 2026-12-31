import type { Metadata } from "next";
import { trial } from "@/engine/trial";
import { usd } from "@/engine/words";

export const metadata: Metadata = { title: "Our test and its limits", description: "We tested a rule for replanting wheat on seven harvests at three Colorado sites. It lost. Here is the whole table.", alternates: { canonical: "/method" } };
const rows = [["again", "Plant again every time"], ["line", "Plant when the soil held 3 inches or more"], ["ours", "Our own rule"], ["rest", "Rest every time"]] as const;
type Four = Record<"again" | "line" | "ours" | "rest", number>;
const Table = ({ caption, cols }: { caption: string; cols: [string, Four, boolean?][] }) => (
  <div className="wide"><table className="result"><caption>{caption}</caption><thead><tr><th scope="col">Way of choosing</th>{cols.map(([h]) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map(([k, label]) => <tr key={k}><th scope="row">{label}</th>{cols.map(([h, v, plain]) => <td key={h}>{plain ? v[k] : usd(v[k], true)}</td>)}</tr>)}</tbody></table></div>);
const Dots = ({ lost, label }: { lost: number; label: string }) => <div><p>{label}: <strong>{lost} of {trial.lost.of} plots lost money</strong></p><div aria-hidden="true">{Array.from({ length: trial.lost.of }, (_, k) => <i key={k} data-lost={k < lost || undefined} />)}</div></div>;

export default function Page() {
  const t = trial;
  return (
    <main className="page">
      <div className="duo top"><div><h1>Our rule lost, so it isn&apos;t in the product</h1><p className="big">At these three sites, planting again paid best on average, and resting every time paid least.</p></div>
        <div className="limits"><h2>Read this with it</h2><ul><li>It covers wheat after wheat only, at Sterling, Stratton and Walsh in eastern Colorado.</li><li>It rests on {t.all.siteYears} site-years, which is few.</li><li>Costs are from 1999, and farm overhead is left out.</li><li>The average says nothing about a dry year, when a grower can lose the most.</li><li>We make no claim for any other place.</li></ul></div></div>

      <section><h2>The main result</h2>
        <Table caption={`Harvests ${t.from} to ${t.to}, ${t.main.siteYears} site-years, ${t.main.plots} plots`} cols={[["$ an acre a year", t.main], ["Bushels an acre a year", t.main.bushels, true]]} />
        <p>Every dollar and bushel is per acre per year of the whole rotation, for all four ways. Planting again takes one year for each crop. Resting takes two, so its one crop is spread over both.</p>
        <p>The 3 inch line was the best fixed line on the earlier years. Used here, it did worse than planting every time.</p></section>

      <section className="duo top"><div><h2>What a bad year did</h2><p>Planted again, the worst plot lost {usd(-t.worst.again, true)} an acre, which was all the money put into the crop. Rested, the worst lost {usd(-t.worst.rest, true)} an acre a year.</p><p>These counts use all {t.lost.of} plots, 2003 included. Yields and money don&apos;t use the soil water readings, so the trouble with those readings, told below, doesn&apos;t touch them.</p></div>
        <div className="dots"><Dots lost={t.lost.again} label="Planted again" /><Dots lost={t.lost.rest} label="Rested" /></div></section>

      <section><h2>Water at planting didn&apos;t sort the fields</h2><p>On the {t.main.plots} main plots, the {t.under.plots} with less than 3 inches made {usd(t.under.pays, true)} an acre when planted again, and {t.under.lost} of them lost money. The {t.over.plots} with 3 inches or more made {usd(t.over.pays, true)}, and {t.over.lost} lost money. That is the opposite of what the line promises. With so few plots it doesn&apos;t prove that water is useless either.</p><p>That is why Fallowbook keeps your probe reading in the field&apos;s record and changes no forecast because of it.</p></section>

      <section><h2>What we left out, and when</h2>
        <h3>2003, dropped after we had seen the results</h3><p>The soil water readings printed for 2003 run from 679 to 1,479 millimeters where wheat followed wheat. Six feet of that soil holds about 350 a crop can use, so they can&apos;t be right. We only noticed after scoring. Two of the four ways use those readings, so the main table leaves the year out. Here is the same table with it, and with 2008 left out as well.</p>
        <Table caption="Dollars an acre a year" cols={[[`With 2003: ${t.all.siteYears} site-years, ${t.all.plots} plots`, t.all], [`Without 2003 and 2008: ${t.without2008.siteYears} site-years, ${t.without2008.plots} plots`, t.without2008]]} />
        <h3>2008, seen by accident</h3><p>We came across the 2008 yields while finding out what the reports hold, before our rule was settled. That could have colored our choices. Without that year, planting again is further ahead.</p>
        <h3>Five site-years that can&apos;t be read</h3><p>Walsh in 2004, 2006 and 2007 and Stratton in 2004 and 2005 are missing, because the printed water rows can&apos;t be read safely. We left them out before scoring.</p></section>

      <section className="duo top"><div><h2>How we did it</h2><ol><li>We settled the rule on harvests from 1997 to 2002.</li><li>We froze it, then scored it once on {t.from} to {t.to}.</li><li>Each plot has wheat after wheat and wheat after a rest beside it in the same year. In these plots the rest came after corn or sorghum, not straight after wheat.</li><li>Choices used the September price before planting. Pay used the July price at harvest.</li><li>Costs: {usd(t.costs.plant, true)} an acre to plant and harvest, {usd(t.costs.rest, true)} for a year of rest, and 20 cents a bushel to haul.</li></ol></div>
        <div><h2>A mistake we made in the sums</h2><p>Our first count began half of its runs with a rest that nobody paid for. That made the ways that rest look better. We corrected the accounting and changed nothing else: same yields, prices, costs and rules.</p><Table caption="As first added up, 48 plots, wrong" cols={[["$ an acre a year", t.first]]} /></div></section>

      <section><h2>Does it hang on the wheat price?</h2><p>We checked afterwards with one flat price in every year. Resting every time paid least at each of them. At $3 the 3 inch line was 35 cents ahead of planting every time.</p>
        <div className="wide"><table className="result"><caption>The {t.main.plots} main plots, $ an acre a year</caption><thead><tr><th scope="col">Way of choosing</th>{t.flat.map((f) => <th key={f.price} scope="col">Wheat at ${f.price}</th>)}</tr></thead><tbody>{([["again", rows[0][1]], ["line", rows[1][1]], ["rest", rows[3][1]]] as const).map(([k, l]) => <tr key={k}><th scope="row">{l}</th>{t.flat.map((f) => <td key={f.price}>{usd(f[k], true)}</td>)}</tr>)}</tbody></table></div></section>

      <section className="duo top"><div><h2>Where the numbers in the product come from</h2><ul><li><strong>Starting yields:</strong> the {t.all.plots} plots of this test. One in five was as low as the poor yield.</li><li><strong>Starting costs:</strong> Colorado State University&apos;s <a href="https://abm.extension.colostate.edu/wp-content/uploads/sites/61/2024/05/2023-NECO-Dryland-Winter-Wheat-Fallow.xls">2023 budget for dryland wheat</a>, rounded. The cost of a rest and the wheat price are our own guesses.</li><li><strong>Your own numbers</strong> replace all of them as you enter them.</li></ul><p>Crop insurance payments and government programs are not in the sums.</p></div>
        <div><h2>Sources</h2><p>Colorado State University, Agricultural Experiment Station, Sustainable Dryland Agroecosystems Management:</p><ul>{["tb98-1", "tb99-1", "tb00-3", "tb01-2", "tb02-1", "tb04-5", "tb12-1", "tb12-2", "tb13-2"].map((b) => <li key={b}><a href={`https://webdoc.agsci.colostate.edu/AES/aes/pubs/pdf/${b}.pdf`}>Technical Bulletin {b.toUpperCase()}</a></li>)}</ul><p>Wheat prices: World Bank commodity prices, US hard red winter, less 60 cents a bushel, which is our own figure for the way to a Colorado elevator.</p></div></section>
    </main>
  );
}
