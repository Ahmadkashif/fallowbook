import { describe, expect, it } from "vitest";
import { afterOf, check, read, toRows } from "@/product/paste";

const known = new Set(["home 80"]);
describe("pasted sheets", () => {
  it("reads columns in any order when they are named", () => {
    const l = read("harvests", "Year\tField\tYield\tPrevious crop\n2024\tHome 80\t31.5 bu\tFallow\n2025\tHome 80\t12\tWheat", known);
    expect(l.map((x) => x.problem)).toEqual(["", ""]);
    expect(toRows("harvests", l)).toMatchObject([{ field: "Home 80", year: 2024, after: "rest", bushels: 31.5 }, { year: 2025, after: "wheat", bushels: 12 }]);
  });
  it("reads them in the order on the page when they are not", () => expect(toRows("fields", read("fields", '"North, 40",40,Section 2,Loam', known))).toEqual([{ name: "North, 40", acres: 40, place: "Section 2", soil: "Loam", notes: "" }]));
  it("says what is wrong with a line", () => {
    const l = read("harvests", "field,year,after,bushels,water\nHome 80,2024,corn,30,\nHome 80,24,wheat,30,\nHome 80,2023,wheat,lots,\nElsewhere,2023,wheat,30,\nHome 80,2022,wheat,30,846\nHome 80,2021,wheat,30,3\nHome 80,2021,rest,30,3", known);
    expect(l.map((x) => x.problem.slice(0, 24))).toEqual(['"corn" is not wheat or a', '"24" is not a harvest ye', '"lots" is not a wheat yi', "This field is new. Give ", '"846" is not inches of s', "", "This field and year are "]);
  });
  it("clears a line once it is corrected", () => {
    const l = read("fields", "field,acres\nNorth,\n", known); expect(l[0]!.problem).toBe("The acres are missing");
    l[0]!.cells.acres = "1,200"; const again = check("fields", l, known); expect(again[0]!.problem).toBe(""); expect(toRows("fields", again)[0]).toMatchObject({ acres: 1200 });
  });
  it("knows the usual words for a rest", () => { expect(["Fallow", "summer fallow", "SF", "rest"].map(afterOf)).toEqual(["rest", "rest", "rest", "rest"]); expect(["W", "winter wheat", "corn"].map(afterOf)).toEqual(["wheat", "wheat", null]); });
});
