import { compare, type Inputs, type Year, years } from "@/engine/compare";
import { usd } from "@/engine/words";

const names: Record<Year, string> = { poor: "Poor year", middle: "Middle year", good: "Good year" };
/**
 * The one picture of this product. The line of the ground is zero. Money made stands above it, money lost is cut into the soil.
 * All three years have the same width, so a poor year is as easy to see as a middle one.
 */
export function Ground({ i, up = 170, down = 150, bare = false }: { i: Inputs; up?: number; down?: number; bare?: boolean }) {
  const c = compare(i), all = years.flatMap((y) => [c.again[y], c.rest[y]]), high = Math.max(1, ...all), low = Math.max(1, ...all.map((v) => -v));
  // Worked out by the style sheet, so the picture still fits when a phone makes it lower.
  const tall = (v: number) => `max(2px, min((var(--up) - 62px) / ${high.toFixed(2)}, (var(--down) - 46px) / ${low.toFixed(2)}) * ${Math.abs(v).toFixed(2)})`;
  return (
    <figure className="ground" data-bare={bare || undefined} style={{ "--up": `${up}px`, "--down": `${down}px` } as React.CSSProperties}>
      <div aria-hidden="true" className="ground-pic">{years.map((y) => (
        <div key={y} className="ground-year"><b>{names[y]}</b>{(["again", "rest"] as const).map((k) => {
          const v = c[k][y], h = tall(v), side = v < 0 ? "loss" : "gain";
          return <div key={k} className="bar" data-kind={k} data-side={side}><i style={{ height: h }} /><span className="bar-money" style={{ [v < 0 ? "top" : "bottom"]: `calc(var(${v < 0 ? "--up" : "--down"}) + ${h} + 3px)` }}>{usd(v)}</span><span className="bar-name">{k === "again" ? "Again" : "Rest"}</span></div>;
        })}</div>))}</div>
      <figcaption className="unseen">{years.map((y) => `${names[y]}: planting again ${usd(c.again[y])}, resting ${usd(c.rest[y])} an acre a year.`).join(" ")}</figcaption>
    </figure>
  );
}

/** The same six figures as a table, poor year first. */
export function PayTable({ i, caption = "Dollars an acre a year" }: { i: Inputs; caption?: string }) {
  const c = compare(i);
  return (
    <table className="pay"><caption>{caption}</caption><thead><tr><td />{years.map((y) => <th key={y} scope="col">{names[y]}</th>)}</tr></thead>
      <tbody>{(["again", "rest"] as const).map((k) => <tr key={k}><th scope="row"><span className="swatch" data-kind={k} />{k === "again" ? "Plant again" : "Rest, then plant"}</th>{years.map((y) => <td key={y} data-loss={c[k][y] < 0 || undefined}>{usd(c[k][y], true)}</td>)}</tr>)}</tbody></table>
  );
}

/** A field's years from the air: a gold strip for each crop, as long as its yield, and a bare one for each rest. */
export function Strips({ past, to }: { past: { year: number; after: "wheat" | "rest"; bushels: number }[]; to: number }) {
  if (!past.length) return null;
  const first = Math.min(...past.map((h) => (h.after === "rest" ? h.year - 1 : h.year))), from = Math.max(first, to - 13), most = Math.max(...past.map((h) => h.bushels), 1);
  const cells = Array.from({ length: to - from + 1 }, (_, k) => { const year = from + k, h = past.find((x) => x.year === year), next = past.find((x) => x.year === year + 1); return { year, h, rest: !h && next?.after === "rest" }; });
  return (
    <ol className="strips plain">{cells.map(({ year, h, rest }) => (
      <li key={year} data-kind={h ? "crop" : rest ? "rest" : "none"}><span className="strip"><i style={{ height: h ? `${Math.max(3, (h.bushels / most) * 100)}%` : "100%" }} /></span><b>{h ? +h.bushels.toFixed(1) : rest ? "Rest" : ""}<span className="unseen">{h ? ` bushels an acre after ${h.after === "wheat" ? "wheat" : "a rest"}, ` : rest ? ", " : "No record, "}</span></b><small>{year}</small></li>))}</ol>
  );
}
