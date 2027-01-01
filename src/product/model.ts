import { z } from "zod";
import type { Costs, Yields } from "../engine/compare.ts";
import type { Harvest } from "../engine/past.ts";
import { trial } from "../engine/trial.ts";

export type Item = { name: string; amount: number };
export type CostRow = { id: string; plant: string; rest: string; harvest: number; per_bushel: number; land: number; price: number; source: string };
export type Book = { plant: Item[]; rest: Item[]; harvest: number; perBushel: number; land: number; price: number; source: string };
export type FieldRow = { id: string; name: string; acres: number; place: string; soil: string; notes: string; archived: number };
export type HarvestRow = { id: string; field_id: string; year: number; after: "wheat" | "rest"; bushels: number; water: number | null; price: number | null; note: string };
export type FallRow = { id: string; field_id: string; year: number; water: number | null; water_by: string; water_on: string; price: number; costs: string; again: string; after: string; yields_from: string; choice: Choice; chosen_by: string; chosen_on: string; why: string; updated_at: string };
export type Choice = "open" | "again" | "rest";
export type From = "past" | "trial" | "typed";
export type Fall = { id: string; fieldId: string; year: number; water: number | null; waterBy: string; waterOn: string; price: number; costs: Costs; again: Yields; after: Yields; yieldsFrom: From; choice: Choice; chosenBy: string; chosenOn: string; why: string; updated: string };

/** Colorado State University's 2023 dryland wheat budget for the northeast of the state, rounded. A place to start, to be replaced. */
export const startBook: Book = {
  plant: [
    { name: "Seed", amount: 8 }, { name: "Fertilizer", amount: 27 }, { name: "Weed and disease sprays", amount: 31 }, { name: "Custom application", amount: 7 },
    { name: "Crop insurance", amount: 32 }, { name: "Fuel, repairs and labor", amount: 26 }, { name: "Interest", amount: 7 },
  ],
  rest: [{ name: "Sprays or tillage over the year", amount: 40 }],
  harvest: 13, perBushel: 0.2, land: 0, price: 5.5, source: "start",
};
export const startYields = { again: { ...trial.again }, after: { ...trial.after } };

export const total = (items: Item[]) => items.reduce((s, x) => s + x.amount, 0);
export const costsOf = (b: Book): Costs => ({ plant: total(b.plant), rest: total(b.rest), harvest: b.harvest, perBushel: b.perBushel, land: b.land });
export const parse = <T,>(s: string | null, or: T): T => { try { return s ? (JSON.parse(s) as T) : or; } catch { return or; } };
export const bookOf = (r: CostRow | undefined): Book => (r ? { plant: parse(r.plant, []), rest: parse(r.rest, []), harvest: r.harvest, perBushel: r.per_bushel, land: r.land, price: r.price, source: r.source } : startBook);
const none = { poor: 0, middle: 0, good: 0 };
export const fallOf = (r: FallRow): Fall => ({ id: r.id, fieldId: r.field_id, year: r.year, water: r.water, waterBy: r.water_by, waterOn: r.water_on, price: r.price, costs: parse(r.costs, costsOf(startBook)), again: parse(r.again, none), after: parse(r.after, none), yieldsFrom: r.yields_from as From, choice: r.choice, chosenBy: r.chosen_by, chosenOn: r.chosen_on, why: r.why, updated: r.updated_at });
export const pastOf = (rows: HarvestRow[]): Harvest[] => rows.map((h) => ({ year: h.year, after: h.after, bushels: h.bushels, water: h.water }));
/** The harvest that answers a fall's choice: next summer if planted, the one after if rested. */
export const answerYear = (f: { year: number; choice: Choice }) => (f.choice === "rest" ? f.year + 2 : f.year + 1);

/** The fall being planned: from June on this year's, before that last year's is still the open one. `today` is the workspace's day. */
export const fallNow = (today: string) => (+today.slice(5, 7) >= 6 ? +today.slice(0, 4) : +today.slice(0, 4) - 1);

const money = (what: string, max: number) => z.number({ error: `${what} must be a number` }).min(0, `${what} can't be below zero`).max(max, `${what} looks too high. The most we take is ${max.toLocaleString("en-US")}`);
const text = (max: number) => z.string().trim().max(max).default("");
const year = z.number({ error: "Give the year" }).int("Give a whole year").min(1950, "That year is too early").refine((y) => y <= new Date().getUTCFullYear() + 1, "That year has not come yet");
const bushels = money("Bushels an acre", 200);
/** Six feet of soil holds about 14 inches a crop can use. */
const water = z.number().min(0, "Inches can't be below zero").max(16, "Six feet of soil holds about 14 inches a crop can use. Check that this is inches, not millimeters or percent").nullable().default(null);
const price = z.number({ error: "Price must be a number" }).min(0.5, "The price is in dollars a bushel, so 5.50 and not 0.05").max(30, "The price is in dollars a bushel. The most we take is 30");
const items = z.array(z.object({ name: z.string().trim().min(1, "Name each cost").max(80), amount: money("Each cost", 2000) })).max(30, "Thirty lines is the most");
const day = z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "Give the date as year, month and day").default("");
const yields = z.object({ poor: bushels, middle: bushels, good: bushels }).refine((y) => y.poor <= y.middle && y.middle <= y.good, "A poor year can't be above a middle one, or a middle one above a good one");

export const NewField = z.object({ name: z.string().trim().min(1, "Give the field a name").max(80), acres: z.number({ error: "Give the acres" }).positive("Acres must be more than zero").max(20_000, "Acres look too high"), place: text(120), soil: text(80), notes: text(2000) });
export const FieldChange = z.object({ name: NewField.shape.name, acres: NewField.shape.acres, place: z.string().trim().max(120), soil: z.string().trim().max(80), notes: z.string().trim().max(2000), archived: z.boolean() }).partial();
export const NewHarvest = z.object({ fieldId: z.string(), year, after: z.enum(["wheat", "rest"], "Say if it followed wheat or a year of rest"), bushels, water, price: price.nullable().default(null), note: text(500) });
export const HarvestChange = z.object({ year, after: NewHarvest.shape.after, bushels, water: water.unwrap(), price: price.nullable(), note: z.string().trim().max(500) }).partial();
export const CostsChange = z.object({ plant: items, rest: items, harvest: money("Harvest", 500), perBushel: money("Hauling a bushel", 5), land: money("Land", 1000), price });
const costs = z.object({ plant: money("Planting", 5000), rest: money("A year of rest", 5000), harvest: money("Harvest", 500), perBushel: money("Hauling a bushel", 5), land: money("Land", 1000) });
export const FallChange = z.object({ fieldId: z.string(), year, water, waterBy: text(80), waterOn: day, price, costs, again: yields, after: yields, yieldsFrom: z.enum(["past", "trial", "typed"]).default("typed"), choice: z.enum(["open", "again", "rest"]).default("open"), chosenBy: text(80), why: text(1000) })
  .refine((f) => f.choice === "open" || f.chosenBy, { message: "Write who made the choice", path: ["chosenBy"] });
export const FieldLines = z.object({ rows: z.array(NewField).min(1, "There is nothing to add").max(400) });
export const HarvestLines = z.object({ rows: z.array(NewHarvest.omit({ fieldId: true }).extend({ field: z.string().trim().min(1), acres: z.number().positive().max(20_000).nullable().default(null) })).min(1, "There is nothing to add").max(4000) });
