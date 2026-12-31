import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { compare, evenPrices, evenYield, years } from "@/engine/compare";
import { sayPrice, sayYield } from "@/engine/say";
import { trial } from "@/engine/trial";
import { num, usd } from "@/engine/words";
import { example } from "@/product/example";

it("writes money and numbers the way the pages do", () => {
  expect([usd(-1234.4), usd(0.004, true), usd(-0.2), usd(12.5, true), num(1234.56, 1), num(28)]).toEqual(["\u2212\u2060$1,234", "$0.00", "$0", "$12.50", "1,234.6", "28"]);
});
it("says the break-even in agreement with the sums, for every kind of year and many prices", () => {
  for (const year of years) for (let price = 1; price <= 29; price += 0.5) {
    const i = { ...example, price }, c = compare(i), at = evenYield(i, year), p = evenPrices(i, year), text = sayPrice(p, price, year);
    if (at !== null && Number.isFinite(at)) expect(sayYield(at, i, year).endsWith(Math.abs(i.again[year] - at) < 0.05 ? "the same." : c.again[year] > c.rest[year] ? "over." : "short.")).toBe(true);
    if (p.at.length === 1) expect(text).toContain(p.at[0]!.above === "again" ? "planting again pays more above" : "resting pays more above");
  }
});
it("keeps the 3 inch line out of every product screen", () => {
  for (const f of ["src/client/planner.tsx", "src/client/book-forms.tsx", "src/app/app/page.tsx", "src/app/app/fields/[id]/page.tsx", "src/product/paper.ts", "src/app/(site)/page.tsx"]) expect(readFileSync(f, "utf8")).not.toMatch(/3 inch|trial\.line/);
});
it("prints every way of the test next to each other", () => {
  for (const t of [trial.main, trial.all, trial.without2008]) { expect(Math.max(t.again, t.line, t.ours, t.rest)).toBe(t.again); expect(Math.min(t.again, t.line, t.ours, t.rest)).toBe(t.rest); }
});
