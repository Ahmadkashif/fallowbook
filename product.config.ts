/** Everything a product changes first. Safe to import anywhere: no secrets here. */
export type Limits = { members: number; storageMb: number } & Record<string, number>;
export type Plan = {
  id: string;
  name: string;
  /** Shown to buyers as a price a year. Stripe charges what its own price says, so make that one yearly. */
  monthly: number;
  yearly: number;
  currency: string;
  /** Name of the environment variable that holds the Stripe price id. */
  stripePriceEnv?: string;
  limits: Limits;
};

export const product = {
  name: "Fallowbook",
  /** Short, lower case. Used for cookies and file names. */
  slug: "fallowbook",
  port: 5244,
  trialDays: 60,
  /** What a new workspace gets during its trial, and what a sample workspace gets. */
  trial: { id: "trial", name: "Free trial", monthly: 0, yearly: 0, currency: "USD", limits: { members: 5, storageMb: 50, fields: 200 } } as Plan,
  plans: [
    { id: "farm", name: "Farm", monthly: 149 / 12, yearly: 149, currency: "USD", stripePriceEnv: "STRIPE_PRICE_FARM", limits: { members: 5, storageMb: 200, fields: 40 } },
    { id: "adviser", name: "Adviser", monthly: 449 / 12, yearly: 449, currency: "USD", stripePriceEnv: "STRIPE_PRICE_ADVISER", limits: { members: 20, storageMb: 1000, fields: 400 } },
  ] as Plan[],
  uploads: {
    maxMb: 2,
    /** Checked against the bytes of the file, not its name. */
    types: ["application/pdf", "text/csv", "text/plain"],
  },
};
