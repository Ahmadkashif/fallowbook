import { afterEach, expect, test, vi } from "vitest";
import { fallNow } from "@/product/model";
import { today } from "@/server/zone";
import { fallFor } from "./isolation-cases";
import { type Person, signUp } from "./helpers";

afterEach(() => { vi.useRealTimers(); });
const clock = (now: string) => vi.useFakeTimers({ toFake: ["Date"], now: new Date(now) });
const zone = (p: Person, name: string) => p.ok("PUT", "/api/workspace/zone", { zone: name });
const field = async (p: Person) => (await p.ok("POST", "/api/fields", { name: "Home 80", acres: 80 })).field.id as string;

// In the first two the day in UTC is one ahead, and in the last one it is one behind.
test.each([["America/New_York", "2027-01-15T01:00:00Z", "2027-01-14"], ["America/Los_Angeles", "2027-01-15T01:00:00Z", "2027-01-14"], ["Asia/Tokyo", "2027-01-14T20:00:00Z", "2027-01-15"]])("%s: a choice carries the day it was made there, and keeps it", async (name, now, day) => {
  clock(now); const p = await signUp(); await zone(p, name); const id = await field(p), save = async (more = {}) => (await p.ok("PUT", "/api/falls", fallFor(id, { choice: "rest", chosenBy: "Dana", ...more }))).fall.chosenOn;
  expect(await save()).toBe(day);
  await zone(p, name === "Asia/Tokyo" ? "America/New_York" : "Asia/Tokyo"); expect(await save({ why: "Too dry" }), "the same choice, another reason").toBe(day);
});

test("the new fall opens on June 1 there, not in UTC", async () => {
  clock("2027-06-01T02:00:00Z"); const p = await signUp(), now = () => fallNow(today({ id: p.ws }));
  expect(now(), "the evening of May 31 in New York").toBe(2026); await zone(p, "Asia/Tokyo"); expect(now(), "June 1 in Tokyo").toBe(2027);
});
