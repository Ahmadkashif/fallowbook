/** Reads a pasted or uploaded table of fields or past harvests. Runs in the browser. Bad lines come back with the reason. */
export type Line = { at: number; cells: Record<string, string>; problem: string };
type Kind = "fields" | "harvests";
const heads: Record<string, string[]> = {
  field: ["field", "name", "field name", "farm", "tract"], acres: ["acres", "ac", "size"], place: ["place", "location", "legal", "county"], soil: ["soil", "soil type"],
  year: ["year", "harvest", "harvest year", "crop year"], after: ["after", "previous crop", "previous", "prior crop", "followed", "following"],
  bushels: ["bushels", "yield", "bu/ac", "bu/a", "bushels an acre", "bu per acre"], water: ["water", "inches", "soil water", "probe", "moisture"], price: ["price", "$/bu", "price per bushel"], note: ["note", "notes", "comment"],
};
export const columns: Record<Kind, string[]> = { fields: ["field", "acres", "place", "soil"], harvests: ["field", "acres", "year", "after", "bushels", "water", "price", "note"] };

export function table(text: string): string[][] {
  const first = text.split(/\r?\n/).find((l) => l.trim()) ?? "", sep = first.includes("\t") ? "\t" : first.includes(";") && !first.includes(",") ? ";" : ",";
  const rows: string[][] = []; let row: string[] = [], cell = "", quoted = false;
  const end = () => { row.push(cell.trim()); cell = ""; };
  for (let k = 0; k < text.length; k++) {
    const c = text[k]!;
    if (quoted) { if (c === '"' && text[k + 1] === '"') { cell += '"'; k++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"' && !cell.trim()) { quoted = true; cell = ""; }
    else if (c === sep) end();
    else if (c === "\n") { end(); if (row.some(Boolean)) rows.push(row); row = []; }
    else if (c !== "\r") cell += c;
  }
  end(); if (row.some(Boolean)) rows.push(row);
  return rows;
}
const number = (s: string) => { const t = s.replace(/[$,\s]/g, "").replace(/(bu|ac|in|inches|acres|bushels)\.?$/i, ""); return t && Number.isFinite(+t) ? +t : null; };
export const afterOf = (s: string): "wheat" | "rest" | null => (/fallow|rest|idle|^f$|^sf$/i.test(s.trim()) ? "rest" : /wheat|^w$|^ww$|again/i.test(s.trim()) ? "wheat" : null);

export function problem(kind: Kind, c: Record<string, string>, known: Set<string>): string {
  if (!c.field) return "The field name is missing";
  const n = (k: string) => (c[k] ? number(c[k]!) : null), bad = (k: string) => !!c[k] && n(k) === null;
  if (bad("acres")) return `"${c.acres}" is not a number of acres`;
  if (kind === "fields") return n("acres") ? (known.has(c.field.toLowerCase()) ? "This field is already in your book" : "") : "The acres are missing";
  if (!known.has(c.field.toLowerCase()) && !n("acres")) return "This field is new. Give its acres, or fix the name";
  const y = n("year"); if (!y || y < 1950 || y > new Date().getUTCFullYear() + 1 || y % 1) return c.year ? `"${c.year}" is not a harvest year` : "The harvest year is missing";
  if (!c.after) return "Say what stood there the summer before: wheat or rest";
  if (!afterOf(c.after)) return `"${c.after}" is not wheat or a rest. Only wheat after wheat and wheat after a rest go in the book`;
  const b = n("bushels"); if (b === null || b < 0 || b > 200) return c.bushels ? `"${c.bushels}" is not a wheat yield in bushels an acre` : "The yield is missing";
  const w = n("water"); if (bad("water") || (w !== null && (w < 0 || w > 16))) return `"${c.water}" is not inches of soil water. Six feet of soil holds about 14`;
  const p = n("price"); if (bad("price") || (p !== null && (p < 0.5 || p > 30))) return `"${c.price}" is not dollars a bushel`;
  return "";
}

/** With a header row the columns may come in any order. Without one they are read in the order shown on the page. */
export function read(kind: Kind, text: string, known: Set<string>): Line[] {
  const rows = table(text); if (!rows.length) return [];
  const named = rows[0]!.map((h) => Object.keys(heads).find((k) => heads[k]!.includes(h.toLowerCase().replace(/[.:*]/g, "").trim())));
  const headed = named.filter(Boolean).length >= 2, order = headed ? named : columns[kind];
  return check(kind, rows.slice(headed ? 1 : 0).map((r, k) => ({ at: k + (headed ? 2 : 1), cells: Object.fromEntries(columns[kind].map((c) => [c, r[order.indexOf(c)] ?? ""])), problem: "" })), known);
}
/** Checks every line again after one is corrected, and finds the same field and year twice. */
export function check(kind: Kind, lines: Line[], known: Set<string>): Line[] {
  const seen = new Set<string>(), all = new Set(known);
  return lines.map((l) => {
    let p = problem(kind, l.cells, all);
    const key = `${l.cells.field!.toLowerCase()}|${kind === "harvests" ? number(l.cells.year ?? "") : ""}`;
    if (!p && seen.has(key)) p = kind === "harvests" ? "This field and year are on an earlier line" : "This field is on an earlier line";
    if (!p) { seen.add(key); if (kind === "harvests") all.add(l.cells.field!.toLowerCase()); }
    return { ...l, problem: p };
  });
}
/** What the server takes. Call it only with lines that have no problem. */
export const toRows = (kind: Kind, lines: Line[]) => lines.map(({ cells: c }) => (kind === "fields"
  ? { name: c.field!, acres: number(c.acres!)!, place: c.place ?? "", soil: c.soil ?? "", notes: "" }
  : { field: c.field!, acres: c.acres ? number(c.acres) : null, year: number(c.year!)!, after: afterOf(c.after!)!, bushels: number(c.bushels!)!, water: c.water ? number(c.water) : null, price: c.price ? number(c.price) : null, note: c.note ?? "" }));
