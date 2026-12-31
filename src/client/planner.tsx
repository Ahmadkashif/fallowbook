"use client";
import { useMemo, useState } from "react";
import { type Costs, coverYield, evenPrices, evenYield, type Inputs, twoSummers, type Year, type Yields, years } from "@/engine/compare";
import { atToday, ENOUGH, fromPast, type Harvest } from "@/engine/past";
import { sayPrice, sayYield } from "@/engine/say";
import { num, usd } from "@/engine/words";
import type { Choice, Fall, From } from "@/product/model";
import { Ground, PayTable } from "./ground";
import { send } from "./send";

const words: Record<Year, string> = { poor: "Poor", middle: "Middle", good: "Good" };
const costNames: [keyof Costs, string][] = [["plant", "Planting and carrying a crop, $ an acre"], ["harvest", "Harvest, $ an acre"], ["perBushel", "Hauling, $ a bushel"], ["rest", "A year of rest, $ an acre"], ["land", "Land, $ an acre every year"]];
const n = (s: string) => (s.trim() === "" ? NaN : Number(s.replace(/[$,]/g, "")));
const str = (y: Yields) => ({ poor: num(y.poor, 1), middle: num(y.middle, 1), good: num(y.good, 1) });

export function Planner({ fieldId, first, saved, past, starting, me }: { fieldId: string; first: Omit<Fall, "id" | "updated">; saved: string | null; past: Harvest[]; starting: { again: Yields; after: Yields }; me: string }) {
  const [price, setPrice] = useState(first.price.toFixed(2)), [costs, setCosts] = useState(() => Object.fromEntries(costNames.map(([k]) => [k, String(+first.costs[k].toFixed(2))])) as Record<keyof Costs, string>);
  const [again, setAgain] = useState(str(first.again)), [after, setAfter] = useState(str(first.after)), [from, setFrom] = useState<From>(first.yieldsFrom);
  const [water, setWater] = useState(first.water === null ? "" : String(first.water)), [waterBy, setWaterBy] = useState(first.waterBy), [waterOn, setWaterOn] = useState(first.waterOn);
  const [choice, setChoice] = useState<Choice>(first.choice), [chosenBy, setBy] = useState(first.chosenBy || me), [why, setWhy] = useState(first.why);
  const [kind, setKind] = useState<Year>("poor"), [id, setId] = useState(saved), [say, setSay] = useState(""), [error, setError] = useState(""), [busy, setBusy] = useState(false), [dirty, setDirty] = useState(false);
  const own = useMemo(() => fromPast(past, starting), [past, starting]);
  const typed = <T,>(set: (v: T) => void) => (v: T) => { set(v); setDirty(true); setSay(""); };

  const i: Inputs = { price: n(price), costs: Object.fromEntries(costNames.map(([k]) => [k, n(costs[k])])) as Costs, again: { poor: n(again.poor), middle: n(again.middle), good: n(again.good) }, after: { poor: n(after.poor), middle: n(after.middle), good: n(after.good) } };
  const numbers = [i.price, ...Object.values(i.costs), ...Object.values(i.again), ...Object.values(i.after)], bad = numbers.some((v) => !Number.isFinite(v) || v < 0) || i.price <= 0;
  const wrongOrder = [i.again, i.after].some((y) => y.poor > y.middle || y.middle > y.good);
  const t = bad ? null : { cover: coverYield(i), yield: evenYield(i, kind), price: evenPrices(i, kind), money: twoSummers(i, kind), today: atToday(past, i.price, i.costs) };

  const use = (f: "past" | "trial") => { const y = f === "past" ? own : starting; setAgain(str(y.again)); setAfter(str(y.after)); setFrom(f); setDirty(true); };
  async function save() {
    setBusy(true); setError(""); setSay("");
    try {
      const { fall } = await send<{ fall: Fall }>("/api/falls", { fieldId, year: first.year, water: water.trim() === "" ? null : n(water), waterBy, waterOn, price: i.price, costs: i.costs, again: i.again, after: i.after, yieldsFrom: from, choice, chosenBy: choice === "open" ? "" : chosenBy, why }, "PUT");
      setId(fall.id); setDirty(false); setSay("Saved, with the numbers as they are now.");
    } catch (e) { setError((e as Error).message.replace(/^[\w.]+: /, "")); } finally { setBusy(false); }
  }
  const yieldRow = (k: "again" | "after", label: string) => { const v = k === "again" ? again : after, set = k === "again" ? setAgain : setAfter; return (
    <tr><th scope="row">{label}</th>{years.map((y) => <td key={y}><input inputMode="decimal" aria-label={`${words[y]} yield, ${label.toLowerCase()}`} value={v[y]} onChange={(e) => { typed(set)({ ...v, [y]: e.target.value }); setFrom("typed"); }} /></td>)}</tr>); };

  return (
    <div className="planner">
      <div className="planner-see">
        {t ? <><Ground i={i} up={210} down={190} /><PayTable i={i} /></> : <p className="notice" role="status">Every number needs to be filled in, and none can be below zero.</p>}
        {wrongOrder && <p className="notice" role="status">A poor year should not be above a middle one, or a middle one above a good one.</p>}
        {t && <section aria-labelledby="turn"><h2 id="turn">Where the answer changes</h2>
          <fieldset className="pick"><legend>Kind of year</legend>{years.map((y) => <label key={y}><input type="radio" name="kind" checked={kind === y} onChange={() => setKind(y)} />{words[y]}</label>)}</fieldset>
          <p>{sayYield(t.yield, i, kind)}</p><p>{sayPrice(t.price, i.price, kind)}</p>
          {Number.isFinite(t.cover) && <p>A crop planted again covers its costs at {num(t.cover, 1)} bushels an acre.</p>}
          <details><summary>Money in and out over the next two summers</summary><table className="pay"><caption>{words[kind]} years, dollars an acre</caption><thead><tr><td /><th scope="col">Next summer</th><th scope="col">The one after</th></tr></thead><tbody>
            <tr><th scope="row">Plant again, twice</th>{t.money.again.map((v, k) => <td key={k} data-loss={v < 0 || undefined}>{usd(v, true)}</td>)}</tr><tr><th scope="row">Rest, then plant</th>{t.money.rest.map((v, k) => <td key={k} data-loss={v < 0 || undefined}>{usd(v, true)}</td>)}</tr></tbody></table></details>
        </section>}
        {t && past.length > 0 && <section aria-labelledby="before"><h2 id="before">What this field has done, at this price</h2>
          <ul className="facts">{([["again", "wheat after wheat"], ["rest", "wheat after a rest"]] as const).map(([k, label]) => { const s = t.today[k]; return <li key={k}>{s.count ? <><strong>{s.count} {s.count === 1 ? "harvest" : "harvests"} of {label}.</strong> {s.lost === 0 ? "None" : s.lost} would lose money today. The worst {s.worst! < 0 ? "loses" : "makes"} {usd(Math.abs(s.worst!))} an acre a year.</> : <>No harvest of {label} is in the book yet.</>}</li>; })}</ul></section>}
        <p className="small">In our test at three Colorado sites, planting again lost money on 14 of 48 plots and resting on 8 of 48. <a href="/method">How we tested</a></p>
      </div>

      <form className="planner-set" onSubmit={(e) => { e.preventDefault(); if (!busy) void save(); }}>
        <section aria-labelledby="y"><h2 id="y">Yields, bushels an acre</h2>
          <table className="grid"><thead><tr><td />{years.map((y) => <th key={y} scope="col">{words[y]}</th>)}</tr></thead><tbody>{yieldRow("again", "Wheat after wheat")}{yieldRow("after", "Wheat after a rest")}</tbody></table>
          <p className="small">{from === "typed" ? "Typed in by you." : from === "past" ? `From this field's harvests: ${[own.own.again && "wheat after wheat", own.own.after && "wheat after a rest"].filter(Boolean).join(" and ")}.${own.own.again && own.own.after ? "" : " The other row still uses the starting yields."}` : `Starting yields, from plots at three Colorado sites. Once this field has ${ENOUGH} harvests of a kind, its own replace them.`} Poor means one year in five is this low or lower.</p>
          <p className="row">{(own.own.again || own.own.after) && from !== "past" && <button type="button" className="quiet" onClick={() => use("past")}>Use this field&apos;s own yields</button>}{from !== "trial" && <button type="button" className="quiet" onClick={() => use("trial")}>Use the starting yields</button>}</p>
        </section>
        <section aria-labelledby="m"><h2 id="m">Price and costs</h2>
          <p data-part="field"><label htmlFor="p">Wheat price, $ a bushel</label><input id="p" inputMode="decimal" value={price} onChange={(e) => typed(setPrice)(e.target.value)} /></p>
          <details><summary>Costs for this field this fall</summary>{costNames.map(([k, label]) => <p data-part="field" key={k}><label htmlFor={`c-${k}`}>{label}</label><input id={`c-${k}`} inputMode="decimal" value={costs[k]} onChange={(e) => typed(setCosts)({ ...costs, [k]: e.target.value })} /></p>)}<p className="small">They start from <a href="/app/costs">your farm costs</a>. A change here is for this field and fall only.</p></details>
        </section>
        <section aria-labelledby="w"><h2 id="w">Probe reading</h2>
          <div className="cols"><p data-part="field"><label htmlFor="wi">Soil water, inches</label><input id="wi" inputMode="decimal" aria-describedby="wh" value={water} onChange={(e) => typed(setWater)(e.target.value)} /></p><p data-part="field"><label htmlFor="wo">Date</label><input id="wo" type="date" value={waterOn} onChange={(e) => typed(setWaterOn)(e.target.value)} /></p></div>
          <p data-part="field"><label htmlFor="wb">Read by</label><input id="wb" maxLength={80} value={waterBy} onChange={(e) => typed(setWaterBy)(e.target.value)} /></p>
          <p className="small" id="wh">Kept in the field&apos;s record. It changes no figure here, because water at planting did not sort good fields from bad in our test.</p>
        </section>
        <section aria-labelledby="c"><h2 id="c">Your choice for fall {first.year}</h2>
          <fieldset className="pick"><legend className="unseen">Choice</legend>{([["again", "Plant again"], ["rest", "Rest it"], ["open", "Not decided"]] as const).map(([v, l]) => <label key={v}><input type="radio" name="choice" checked={choice === v} onChange={() => typed(setChoice)(v)} />{l}</label>)}</fieldset>
          {choice !== "open" && <p data-part="field"><label htmlFor="by">Who made it</label><input id="by" required maxLength={80} value={chosenBy} onChange={(e) => typed(setBy)(e.target.value)} /></p>}
          <p data-part="field"><label htmlFor="why">Why</label><textarea id="why" rows={2} maxLength={1000} value={why} onChange={(e) => typed(setWhy)(e.target.value)} /></p>
          <p role="alert" data-part="error">{error}</p><p role="status" data-part="note">{say}</p>
          <p className="row"><button type="submit" disabled={busy || bad || wrongOrder}>Save this fall</button>{id && (dirty ? <span className="small">Save first to print these numbers.</span> : <a className="button quiet" href={`/api/falls/${id}/paper`} download>Page for the landlord or lender (PDF)</a>)}</p>
        </section>
      </form>
    </div>
  );
}
