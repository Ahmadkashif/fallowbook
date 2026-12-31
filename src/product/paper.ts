import { PDFDocument, type PDFFont, type PDFPage, rgb, StandardFonts } from "pdf-lib";
import { years } from "../engine/compare.ts";
import { sayPrice, sayYield } from "../engine/say.ts";
import { num, usd } from "../engine/words.ts";
import { sums } from "./book.ts";
import type { Fall, FieldRow, HarvestRow } from "./model.ts";

/** The built-in PDF letters cover western European text only. Anything else becomes a question mark instead of an error. */
const safe = (s: string) => s.replace(/\u2060/g, "").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014\u2212]/g, "-").replace(/\s+/g, " ").replace(/[^\x20-\x7e\xa0-\xff]/g, "?");
const ink = rgb(0.13, 0.18, 0.29), soft = rgb(0.36, 0.4, 0.48), rule = rgb(0.78, 0.81, 0.85), wheat = rgb(0.89, 0.7, 0.24), soil = rgb(0.48, 0.33, 0.27);

/** One or two pages for the landlord, the lender or the insurance agent. */
export async function paper(farm: string, field: FieldRow, f: Fall, past: HarvestRow[], sample = false) {
  const doc = await PDFDocument.create(), s = sums(f, past), choice = { open: "Not chosen yet", again: "Plant wheat again", rest: "Rest the field" }[f.choice];
  doc.setTitle(safe(`${field.name}, fall ${f.year}`)); doc.setProducer("Fallowbook"); doc.setCreator("Fallowbook");
  const font = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let page!: PDFPage, y = 0;
  const turn = () => { page = doc.addPage([612, 792]); y = 738; page.drawText(safe(`${farm}, ${field.name}, fall ${f.year}.${sample ? " SAMPLE, made-up farm." : ""} Made with Fallowbook. Page ${doc.getPageCount()}`), { x: 54, y: 34, size: 8, font, color: soft }); };
  const text = (t: string, { size = 10, b = false, x = 54, width = 504, color = ink, gap = 4 } = {}) => {
    const face: PDFFont = b ? bold : font; let line = "";
    const put = () => { if (y < 62) turn(); page.drawText(line, { x, y, size, font: face, color }); y -= size + gap; line = ""; };
    for (let w of safe(t).split(" ")) {
      while (face.widthOfTextAtSize(w, size) > width) { let n = w.length; while (face.widthOfTextAtSize(w.slice(0, n), size) > width) n--; if (line) put(); line = w.slice(0, n); put(); w = w.slice(n); }
      if (line && face.widthOfTextAtSize(`${line} ${w}`, size) > width) put();
      line = line ? `${line} ${w}` : w;
    }
    if (line) put();
  };
  const head = (t: string) => { y -= 12; if (y < 130) turn(); text(t, { size: 12, b: true, gap: 6 }); };
  const row = (cells: string[], xs: number[], b = false, right = true) => { if (y < 62) turn(); cells.forEach((c, k) => { const t = safe(c), face = b ? bold : font; page.drawText(t, { x: k && right ? xs[k]! - face.widthOfTextAtSize(t, 10) : xs[k]!, y, size: 10, font: face, color: ink }); }); y -= 6; page.drawLine({ start: { x: 54, y }, end: { x: 558, y }, thickness: 0.5, color: rule }); y -= 13; };
  turn();
  for (let k = 0; k < 12; k++) page.drawRectangle({ x: 54 + k * 42, y: 762, width: 42, height: 7, color: k % 2 ? soil : wheat });
  text(`${field.name}, fall ${f.year}`, { size: 20, b: true, gap: 8 });
  text([farm, `${num(field.acres, 1)} acres`, field.place, field.soil].filter(Boolean).join(", "), { color: soft });
  head(`Choice: ${choice}`);
  text(f.choice === "open" ? "Nobody has written down a choice for this field yet." : `Made by ${f.chosenBy} on ${f.chosenOn}.${f.why ? ` Why: ${f.why}` : ""}`);
  head("What each choice pays, dollars an acre a year");
  const xs = [54, 330, 440, 558];
  row(["", "Poor year", "Middle year", "Good year"], xs, true);
  row(["Plant wheat again", ...years.map((k) => usd(s.pays.again[k]))], xs, true);
  row(["Rest it, then plant", ...years.map((k) => usd(s.pays.rest[k]))], xs, true);
  row(["Bushels an acre, wheat after wheat", ...years.map((k) => num(f.again[k], 1))], xs);
  row(["Bushels an acre, wheat after a rest", ...years.map((k) => num(f.after[k], 1))], xs);
  text("Resting takes two years and gives one crop, so its money is split over both years. Land is charged every year to both.", { size: 9, color: soft });
  head("Where the answer changes");
  text(sayYield(s.evenYield, f, "middle")); text(sayPrice(s.evenPrice, f.price, "middle"));
  if (Number.isFinite(s.cover)) text(`A crop planted again covers its costs at ${num(s.cover, 1)} bushels an acre.`);
  head("Numbers used");
  text(`Wheat price ${usd(f.price, true)} a bushel. Planting ${usd(f.costs.plant, true)}, harvest ${usd(f.costs.harvest, true)}, a year of rest ${usd(f.costs.rest, true)} and land ${usd(f.costs.land, true)} an acre. Hauling ${usd(f.costs.perBushel, true)} a bushel.`);
  text({ past: "Yields start from this field's own harvests where there are five or more of a kind.", trial: "Yields are the starting ones from published plots at three Colorado sites, 2003 to 2009. They are not from this field.", typed: "Yields were typed in by the farm." }[f.yieldsFrom]);
  text(f.water === null ? "No probe reading was written down." : `Soil water ${num(f.water, 1)} inches${f.waterOn ? `, read on ${f.waterOn}` : ""}${f.waterBy ? ` by ${f.waterBy}` : ""}. It is kept as a fact and changes no figure on this page.`);
  if (past.length) {
    head("Past wheat on this field");
    const px = [54, 120, 330, 440, 558];
    row(["Harvest", "After", "Bushels", "Water, in", "At today's price"], px, true, true);
    for (const h of past.slice(0, 20)) row([String(h.year), h.after === "wheat" ? "wheat" : "a rest", num(h.bushels, 1), h.water === null ? "" : num(h.water, 1), usd(s.today.rows.find((r) => r.year === h.year)!.pays)], px);
    text("The last column is dollars an acre a year at the price and costs on this page.", { size: 9, color: soft });
  }
  y -= 8;
  text("These are the farm's own estimates. Crop insurance payments and government programs are left out. This page is a record of a choice. It does not claim to meet any lender's, landlord's or insurer's rules.", { size: 9, color: soft });
  return doc.save();
}
