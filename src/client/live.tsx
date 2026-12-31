"use client";
import { useState } from "react";
import { compare, evenPrices, evenYield, type Inputs } from "@/engine/compare";
import { sayPrice, sayYield } from "@/engine/say";
import { num, usd } from "@/engine/words";
import { Ground } from "./ground";

/** The live comparison on the home page. Same sums as in the product. */
export function Live({ start, children }: { start: Inputs; children: React.ReactNode }) {
  const [price, setPrice] = useState(start.price), [middle, setMiddle] = useState(start.again.middle), [rest, setRest] = useState(start.costs.rest);
  const f = middle / start.again.middle, i: Inputs = { ...start, price, costs: { ...start.costs, rest }, again: { poor: start.again.poor * f, middle, good: start.again.good * f } }, c = compare(i);
  return (
    <section className="hero">
      <div className="hero-words">{children}</div>
      <div className="hero-pic"><Ground i={i} up={330} down={250} bare /></div>
      <div className="hero-dials">
        <p className="hero-lead">Dollars an acre a year. Move the numbers.</p>
        <Dial id="price" label="Wheat price" value={price} min={3} max={12} step={0.1} show={`${usd(price, true)} a bushel`} set={setPrice} />
        <Dial id="yield" label="Middle yield, wheat after wheat" value={middle} min={8} max={60} step={1} show={`${num(middle)} bushels`} set={setMiddle} />
        <Dial id="rest" label="A year of rest costs" value={rest} min={10} max={120} step={5} show={`${usd(rest)} an acre`} set={setRest} />
        <p className="hero-says" aria-live="polite">A poor year leaves {usd(c.again.poor)} an acre if you plant again and {usd(c.rest.poor)} if you rest. {sayYield(evenYield(i, "middle"), i, "middle").replace(/ You entered.*/, "")} <span className="unseen">{sayPrice(evenPrices(i, "middle"), price, "middle")}</span></p>
      </div>
    </section>
  );
}
function Dial({ id, label, show, set, ...r }: { id: string; label: string; show: string; value: number; min: number; max: number; step: number; set: (n: number) => void }) {
  return <p className="dial"><label htmlFor={id}>{label}</label><output htmlFor={id}>{show}</output><input id={id} type="range" aria-valuetext={show} {...r} onChange={(e) => set(+e.target.value)} /></p>;
}
