"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { type Book, type FieldRow, type HarvestRow, type Item, total } from "@/product/model";
import { check, columns, type Line, read, toRows } from "@/product/paste";
import { usd } from "@/engine/words";
import { Do } from "./account-forms";
import { Field, Form } from "./form";
import { send } from "./send";

const n = (s: string | undefined) => (!s || s.trim() === "" ? null : Number(s.replace(/[$,]/g, "")));
const dec = { inputMode: "decimal" as const };

export function FieldForm({ field, button = "Add field", go = false }: { field?: FieldRow; button?: string; go?: boolean }) {
  const router = useRouter();
  return (
    <Form button={button} action={async (v, f) => {
      const body = { name: v.name, acres: n(v.acres), place: v.place, soil: v.soil, notes: v.notes ?? "" };
      if (field) { await send(`/api/fields/${field.id}`, body, "PATCH"); router.refresh(); return "Saved."; }
      const out = await send<{ field: FieldRow }>("/api/fields", body); f.reset();
      if (go) router.push(`/app/fields/${out.field.id}`); else router.refresh();
      return `${out.field.name} is in the book.`;
    }}>
      <Field label="Field name" name="name" maxLength={80} defaultValue={field?.name} />
      <Field label="Acres" name="acres" {...dec} defaultValue={field?.acres} />
      <Field label="Where it is" name="place" required={false} maxLength={120} defaultValue={field?.place} hint="Section, road or landlord. Can be left empty." />
      <Field label="Soil" name="soil" required={false} maxLength={80} defaultValue={field?.soil} />
      {field && <p data-part="field"><label htmlFor="notes">Notes</label><textarea id="notes" name="notes" rows={3} maxLength={2000} defaultValue={field.notes} /></p>}
    </Form>
  );
}

export function HarvestForm({ fields, fieldId, row, done }: { fields?: { id: string; name: string }[]; fieldId?: string; row?: HarvestRow; done?: () => void }) {
  const router = useRouter(), k = row?.id ?? "new";
  return (
    <Form button={row ? "Save harvest" : "Add harvest"} className="harvest-form" action={async (v, f) => {
      const body = { fieldId: fieldId ?? v.fieldId, year: n(v.year), after: v.after, bushels: n(v.bushels), water: n(v.water), price: n(v.price), note: v.note };
      if (row) await send(`/api/harvests/${row.id}`, body, "PATCH"); else { await send("/api/harvests", body); f.reset(); }
      router.refresh(); done?.();
      return row ? "Saved." : `${v.year} is in the book.`;
    }}>
      {fields && <p data-part="field"><label htmlFor="hf">Field</label><select id="hf" name="fieldId" required>{fields.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></p>}
      <Field label="Harvest year" name="year" inputMode="numeric" defaultValue={row?.year} />
      <p data-part="field"><label htmlFor={`after-${k}`}>The summer before</label><select id={`after-${k}`} name="after" defaultValue={row?.after ?? "wheat"}><option value="wheat">Wheat stood here</option><option value="rest">The field rested</option></select></p>
      <Field label="Bushels an acre" name="bushels" {...dec} defaultValue={row?.bushels} />
      <Field label="Soil water at planting, inches" name="water" {...dec} required={false} defaultValue={row?.water ?? ""} />
      <Field label="Price you got, $ a bushel" name="price" {...dec} required={false} defaultValue={row?.price ?? ""} />
      <Field label="Note" name="note" required={false} maxLength={500} defaultValue={row?.note} />
    </Form>
  );
}

export function HarvestTable({ rows, pays }: { rows: (HarvestRow & { field?: string })[]; pays?: Record<string, number> }) {
  const [edit, setEdit] = useState(""), named = rows.some((r) => r.field);
  return (
    <ul className="lines plain">{rows.map((h) => <li key={h.id}>
      <div className="line"><strong>{named && <>{h.field}, </>}{h.year}</strong><span>{+h.bushels.toFixed(1)} bushels after {h.after === "wheat" ? "wheat" : "a rest"}{pays && <>, {usd(pays[h.id]!)} an acre a year today</>}</span><span className="small">{[h.water !== null && `${h.water} in of water`, h.price !== null && `sold at ${usd(h.price, true)}`, h.note].filter(Boolean).join(", ")}</span>
        <span className="row"><button type="button" className="quiet" aria-expanded={edit === h.id} onClick={() => setEdit(edit === h.id ? "" : h.id)}>{edit === h.id ? "Close" : "Change"}<span className="unseen"> {h.field} {h.year}</span></button><Do path={`/api/harvests/${h.id}`} method="DELETE" confirm={`Delete the ${h.year} harvest?`}>Delete</Do></span></div>
      {edit === h.id && <HarvestForm row={h} fieldId={h.field_id} done={() => setEdit("")} />}
    </li>)}</ul>
  );
}

/** Paste or open a file, see every line, correct the bad ones, then add them all at once. */
export function PasteBox({ kind, known }: { kind: "fields" | "harvests"; known: string[] }) {
  const router = useRouter(), set = new Set(known.map((k) => k.toLowerCase()));
  const [text, setText] = useState(""), [lines, setLines] = useState<Line[] | null>(null), [say, setSay] = useState(""), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const cols = columns[kind], bad = lines?.filter((l) => l.problem).length ?? 0;
  const look = (t: string) => { setSay(""); setError(""); const l = read(kind, t, set); if (!l.length) setError("There is nothing to read yet."); setLines(l.length ? l : null); };
  async function add() {
    setBusy(true); setError("");
    try {
      const out = await send<{ added: number; made?: number }>(`/api/${kind}/import`, { rows: toRows(kind, lines!) });
      setLines(null); setText(""); setSay(`Added ${out.added} ${out.added === 1 ? kind.slice(0, -1) : kind}${out.made ? ` and ${out.made} new ${out.made === 1 ? "field" : "fields"}` : ""}.`); router.refresh();
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  const example = kind === "fields" ? "field, acres, place, soil\nHome 80, 80, Section 12, Silt loam" : "field, acres, year, after, bushels, water, price\nHome 80, 80, 2024, wheat, 27, 4.5, 5.40\nHome 80, 80, 2023, rest, 41, 7, 6.90";
  return (
    <div className="paste">
      {!lines && <><p data-part="field"><label htmlFor={`paste-${kind}`}>Paste rows from your spreadsheet</label><textarea id={`paste-${kind}`} rows={6} value={text} placeholder={example} aria-describedby={`ph-${kind}`} onChange={(e) => setText(e.target.value)} /><small id={`ph-${kind}`}>Columns: {cols.join(", ")}. A header row lets them stand in any order.{kind === "harvests" && " In “after”, write wheat or rest."}</small></p>
        <p className="row"><button type="button" onClick={() => look(text)}>Read the rows</button><label className="button quiet file">Open a CSV file<input type="file" accept=".csv,.txt,text/csv,text/plain" className="unseen" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; if (f.size > 2e6) { setError("That file is over 2 MB. Paste the rows instead."); return; } const t = await f.text(); if (t.includes("\u0000")) { setError("That is not a text file. In Excel, use Save As and choose CSV."); return; } setText(t); look(t); }} /></label></p></>}
      {lines && <>
        <p role="status">{lines.length} {lines.length === 1 ? "row" : "rows"} read. {bad ? `${bad} need${bad === 1 ? "s" : ""} a correction.` : "All of them are ready."}</p>
        <ul className="rows plain">{[...lines].sort((a, b) => +!a.problem - +!b.problem || a.at - b.at).slice(0, 300).map((l) => <li key={l.at} data-bad={!!l.problem || undefined}>
          {l.problem && <p className="problem">Row {l.at}: {l.problem}.</p>}
          <div className="cells">{cols.map((c) => <label key={c}><span>{c}</span><input value={l.cells[c]} onChange={(e) => setLines(check(kind, lines.map((x) => (x.at === l.at ? { ...x, cells: { ...x.cells, [c]: e.target.value } } : x)), set))} /></label>)}</div>
          <button type="button" className="quiet" onClick={() => { const left = check(kind, lines.filter((x) => x.at !== l.at), set); setLines(left.length ? left : null); }}>Leave out<span className="unseen"> row {l.at}</span></button></li>)}</ul>
        <p className="row"><button type="button" disabled={busy || bad > 0} onClick={add}>Add {lines.length} {lines.length === 1 ? kind.slice(0, -1) : kind}</button><button type="button" className="quiet" onClick={() => setLines(null)}>Back to the text</button></p></>}
      <p role="alert" data-part="error">{error}</p><p role="status" data-part="note">{say}</p>
    </div>
  );
}

export function CostsForm({ book }: { book: Book }) {
  type Row = { key: number; name: string; amount: string };
  const rows = (x: Item[], k: number) => x.map((i, j) => ({ key: k + j, name: i.name, amount: String(i.amount) }));
  const [plant, setPlant] = useState<Row[]>(rows(book.plant, 0)), [rest, setRest] = useState<Row[]>(rows(book.rest, 1000)), router = useRouter();
  const items = (r: Row[]) => r.filter((x) => x.name.trim() || x.amount.trim()).map((x) => ({ name: x.name, amount: n(x.amount) ?? NaN }));
  const list = (title: string, r: Row[], set: (r: Row[]) => void, id: string) => (
    <section aria-labelledby={id}><h2 id={id}>{title}</h2><ul className="cost-lines plain">{r.map((x, k) => <li key={x.key}><input aria-label={`Name of cost ${k + 1}, ${title.toLowerCase()}`} value={x.name} maxLength={80} onChange={(e) => set(r.map((y) => (y.key === x.key ? { ...y, name: e.target.value } : y)))} /><span className="dollar"><input aria-label={`${x.name || `Cost ${k + 1}`}, dollars an acre`} inputMode="decimal" value={x.amount} onChange={(e) => set(r.map((y) => (y.key === x.key ? { ...y, amount: e.target.value } : y)))} /></span><button type="button" className="quiet" onClick={() => set(r.filter((y) => y.key !== x.key))}>Remove<span className="unseen"> {x.name}</span></button></li>)}</ul>
      <p className="row"><button type="button" className="quiet" onClick={() => set([...r, { key: Math.max(0, ...r.map((x) => x.key)) + 1, name: "", amount: "" }])}>Add a line</button><strong>Total {usd(total(items(r).filter((x) => Number.isFinite(x.amount))), true)} an acre</strong></p></section>);
  return (
    <Form button="Save costs" className="costs" action={async (v) => {
      const p = items(plant), q = items(rest), blank = [...p, ...q].find((x) => !x.name.trim() || !Number.isFinite(x.amount));
      if (blank) throw new Error(blank.name.trim() ? `Give a dollar amount for ${blank.name}.` : "Name each cost, or remove the empty line.");
      await send("/api/costs", { plant: p, rest: q, harvest: n(v.harvest), perBushel: n(v.perBushel), land: n(v.land), price: n(v.price) }, "PUT"); router.refresh(); return "Saved. New falls start from these. Falls you already saved keep their own.";
    }}>
      <div className="cost-lists">{list("Planting and carrying a wheat crop", plant, setPlant, "cp")}{list("A year of rest", rest, setRest, "cr")}</div>
      <section aria-labelledby="co"><h2 id="co">Harvest, land and price</h2><div className="cols">
        <Field label="Harvest, $ an acre" name="harvest" {...dec} defaultValue={book.harvest} hint="Left out when a crop is too poor to cut." />
        <Field label="Hauling, $ a bushel" name="perBushel" {...dec} defaultValue={book.perBushel} />
        <Field label="Land, $ an acre a year" name="land" {...dec} defaultValue={book.land} hint="Rent or land tax. Charged every year to both choices." />
        <Field label="Wheat price, $ a bushel" name="price" {...dec} defaultValue={book.price} hint="What you expect to get, at your elevator." />
      </div></section>
    </Form>
  );
}
