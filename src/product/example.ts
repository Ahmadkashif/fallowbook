import type { Inputs } from "../engine/compare.ts";
import { costsOf, startBook, startYields } from "./model.ts";

/** The numbers the website opens with: the same starting costs and yields a new account gets. */
export const example: Inputs = { price: startBook.price, costs: costsOf(startBook), again: startYields.again, after: startYields.after };
/** A made-up field, for the pictures on the website. */
export const exampleField = [["w31", "w22", "w38", "w9", "-", "r47", "w29", "w34", "w12", "-", "r41", "w26"]].flatMap((l) => l.flatMap((c, k) => (c === "-" ? [] : [{ year: 2015 + k, after: c[0] === "w" ? ("wheat" as const) : ("rest" as const), bushels: +c.slice(1) }])));
