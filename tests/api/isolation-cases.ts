import { type Person, upload } from "./helpers";

const field = async (p: Person) => (await p.ok("POST", "/api/fields", { name: `SECRET-A ${Math.random()}`, acres: 80 })).field.id as string;
export const fallFor = (fieldId: string, more = {}) => ({ fieldId, year: 2025, price: 6, costs: { plant: 100, rest: 40, harvest: 15, perBushel: 0.2, land: 10 }, again: { poor: 8, middle: 28, good: 39 }, after: { poor: 22, middle: 31, good: 44 }, choice: "again", chosenBy: "SECRET-A", ...more });
const fall = async (p: Person) => (await p.ok("PUT", "/api/falls", fallFor(await field(p)))).fall.id as string;

/**
 * One line for each address with an id in it. `make` creates the thing as its owner and returns its address.
 * The isolation test tries every method on it from another workspace. A route that is missing here fails the test.
 */
export const cases: Record<string, { make: (p: Person) => Promise<string>; change?: unknown }> = {
  "/api/files/[id]": { make: async (p) => `/api/files/${(await p.ok("POST", "/api/files", upload("secret.csv", "a,b"))).file.id}` },
  "/api/fields/[id]": { make: async (p) => `/api/fields/${await field(p)}`, change: { name: "stolen" } },
  "/api/harvests/[id]": { make: async (p) => `/api/harvests/${(await p.ok("POST", "/api/harvests", { fieldId: await field(p), year: 2024, after: "wheat", bushels: 30 })).harvest.id}`, change: { bushels: 1 } },
  "/api/falls/[id]": { make: async (p) => `/api/falls/${await fall(p)}` },
  "/api/falls/[id]/paper": { make: async (p) => `/api/falls/${await fall(p)}/paper` },
};

/** Routes that do not need a workspace. Everything else must answer 401 to a stranger. */
export const open = ["/api/auth/[...all]", "/api/health", "/api/sample", "/api/billing/webhook", "/api/contact"];
