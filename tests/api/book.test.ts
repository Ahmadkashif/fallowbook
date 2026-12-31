import { expect, test } from "vitest";
import { compare } from "@/engine/compare";
import { Browser, join, signUp } from "./helpers";
import { fallFor } from "./isolation-cases";

const farm = async () => { const p = await signUp(); const { field } = await p.ok("POST", "/api/fields", { name: "Home 80", acres: 80 }); return { p, id: field.id as string }; };

test("a fall keeps the numbers it was made with when the farm's costs change later", async () => {
  const { p, id } = await farm();
  const { fall } = await p.ok("PUT", "/api/falls", fallFor(id));
  await p.ok("PUT", "/api/costs", { plant: [{ name: "Seed", amount: 500 }], rest: [], harvest: 1, perBushel: 0, land: 0, price: 9 });
  const { fall: later } = await p.ok("GET", `/api/falls/${fall.id}`);
  expect(later).toEqual(fall); expect(later.costs.plant).toBe(100);
});

test("every choice can be saved, changed and taken back, with a name on it", async () => {
  const { p, id } = await farm();
  for (const choice of ["again", "rest", "open"] as const) {
    const { fall } = await p.ok("PUT", "/api/falls", fallFor(id, { choice, chosenBy: choice === "open" ? "" : "Dana" }));
    expect([fall.choice, fall.chosenBy, !!fall.chosenOn]).toEqual([choice, choice === "open" ? "" : "Dana", choice !== "open"]);
  }
  expect((await p.ok("GET", "/api/falls")).falls).toHaveLength(1);
  const res = await p.post("/api/fields", { name: "home 80", acres: 5 }); expect(res.status).toBe(409);
  const none = await p.call("PUT", "/api/falls", fallFor(id, { chosenBy: "" })); expect([none.status, (await none.json()).error]).toEqual([400, "chosenBy: Write who made the choice"]);
  const { history } = await import("@/server/audit"); expect(history(p.ws).filter((h) => h.action === "fall.chosen").map((h) => h.subject)).toEqual(["Home 80, fall 2025: not chosen yet", "Home 80, fall 2025: rest it", "Home 80, fall 2025: plant again"]);
});

test("the water reading changes no dollar on the server either", async () => {
  const { p, id } = await farm(), pay = [];
  for (const water of [null, 0.5, 12]) pay.push(compare((await p.ok("PUT", "/api/falls", fallFor(id, { water }))).fall));
  expect(pay[1]).toEqual(pay[0]); expect(pay[2]).toEqual(pay[0]);
});

test("numbers that can't be right are refused with a reason", async () => {
  const { p, id } = await farm();
  const bad = async (more: object, words: string) => { const r = await p.call("PUT", "/api/falls", fallFor(id, more)); expect([r.status, (await r.json()).error]).toEqual([400, expect.stringContaining(words)]); };
  await bad({ water: 846 }, "about 14 inches"); await bad({ price: 0.05 }, "dollars a bushel"); await bad({ again: { poor: 30, middle: 20, good: 40 } }, "poor year can't be above"); await bad({ year: 1900 }, "too early");
  expect((await p.post("/api/harvests", { fieldId: id, year: 2024, after: "corn", bushels: 30 })).status).toBe(400);
});

test("pasted harvests go in together or not at all", async () => {
  const { p } = await farm(), line = (year: number, more = {}) => ({ field: "Home 80", year, after: "wheat", bushels: 30, ...more });
  const bad = await p.post("/api/harvests/import", { rows: [line(2020), line(2021), line(2020)] });
  expect([bad.status, (await bad.json()).error]).toEqual([409, "Home 80 already has a harvest for 2020."]);
  expect((await p.ok("GET", "/api/harvests")).harvests).toHaveLength(0);
  expect(await p.ok("POST", "/api/harvests/import", { rows: [line(2020), line(2021, { field: "New place", acres: 40 })] })).toEqual({ added: 2, made: 1 });
  expect((await p.post("/api/harvests/import", { rows: [line(2022, { field: "Nowhere" })] })).status).toBe(400);
  expect((await p.post("/api/harvests", { fieldId: (await p.ok("GET", "/api/fields")).fields[0].id, year: 2020, after: "rest", bushels: 9 })).status).toBe(409);
});

test("the PDF and the spreadsheets come out, also with names a PDF can't write", async () => {
  const { p } = await farm(), { field } = await p.ok("POST", "/api/fields", { name: "\u5c0f\u9ea6 \u201cnorth\u201d", acres: 12.5 });
  await p.ok("POST", "/api/harvests", { fieldId: field.id, year: 2024, after: "rest", bushels: 41 });
  const { fall } = await p.ok("PUT", "/api/falls", fallFor(field.id, { why: "Long reason ".repeat(60) }));
  const res = await p.get(`/api/falls/${fall.id}/paper`); expect(res.headers.get("content-type")).toBe("application/pdf");
  expect(Buffer.from(await res.arrayBuffer()).subarray(0, 5).toString()).toBe("%PDF-");
  const falls = await (await p.get("/api/book?what=falls")).text(), pays = compare(fall);
  expect(falls).toContain("plant again"); expect(falls).toContain(pays.again.poor.toFixed(2)); expect(await (await p.get("/api/book")).text()).toContain("2024,rest,41");
});

test("a member can do the work, and deleting a field takes its harvests and falls along", async () => {
  const { p, id } = await farm(), m = await join(p);
  await m.ok("POST", "/api/harvests", { fieldId: id, year: 2023, after: "wheat", bushels: 22 }); await m.ok("PUT", "/api/falls", fallFor(id));
  await m.ok("DELETE", `/api/fields/${id}`);
  expect([(await p.ok("GET", "/api/harvests")).harvests, (await p.ok("GET", "/api/falls")).falls]).toEqual([[], []]);
});

test("the sample farm fills every screen", async () => {
  const b = new Browser(); await b.ok("POST", "/api/sample");
  const { fields } = await b.ok("GET", "/api/fields"), { harvests } = await b.ok("GET", "/api/harvests"), { falls } = await b.ok("GET", "/api/falls");
  expect(fields).toHaveLength(6); expect(harvests.length).toBeGreaterThan(35); expect(new Set(falls.map((f: { choice: string }) => f.choice))).toEqual(new Set(["again", "rest", "open"]));
  const last = Math.max(...falls.map((f: { year: number }) => f.year)); expect(falls.filter((f: { year: number }) => f.year === last).length).toBeGreaterThanOrEqual(5);
  for (const f of falls) expect((await b.get(`/api/falls/${f.id}/paper`)).status).toBe(200);
});
