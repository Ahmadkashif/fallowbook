# Status

Version 0.1, 2026-12-31. Each acceptance criterion in `docs/PRODUCT.md`, with its proof.

| # | What must be true | Proof |
|---|---|---|
| 1 | Dollars per acre per year of the whole cycle | `tests/unit/compare.test.ts`, hand-worked cases and "the two summers add up to the same yearly money" |
| 2 | The poor year is as large as the middle one, laptop and 360 px | `tests/e2e/journey.spec.ts`, the grower's journey measures both columns |
| 3 | Break-evens make both choices equal | `tests/unit/compare.test.ts`, 2,000 random yields, and every price |
| 4 | A crop not worth cutting never loses more than was spent | `tests/unit/compare.test.ts`, "a failed crop costs what was planted and no more" |
| 5 | If no price evens them, the page says which is ahead | `tests/unit/compare.test.ts`; `tests/unit/site.test.ts`, "says the break-even in agreement with the sums" |
| 6 | A field's own yields count from five of a kind, and the page says so | `tests/unit/compare.test.ts`; the grower's journey |
| 7 | Every choice a visitor can pick is tested | `tests/api/book.test.ts`, "every choice can be saved, changed and taken back"; the grower's journey picks each choice, each kind of year and both sources of yields; the home page dials at both ends |
| 8 | The probe reading changes no figure. The 3 inch line is on the method page only | `tests/unit/compare.test.ts`, `tests/api/book.test.ts`, the grower's journey, and `tests/unit/site.test.ts`, "keeps the 3 inch line out of every product screen" |
| 9 | Pasted harvests, with a screen for bad lines | `tests/unit/paste.test.ts`; the grower's journey corrects one |
| 10 | A choice keeps its numbers when costs change | `tests/api/book.test.ts`, "a fall keeps the numbers it was made with" |
| 11 | The PDF has the same numbers and claims to meet nobody's rules | Both use the same function, `sums` in `src/product/book.ts`; `docs/screenshots/page-for-landlord.pdf` |
| 12 | One workspace never sees another's data | `tests/api/isolation.test.ts`, every route |

## Limits

- No grower or agronomist has used it yet.
- One crop: winter wheat, planted again or after a rest. No corn, sorghum or millet.
- The starting yields come from 48 plots at three Colorado sites. Elsewhere, put in your own.
- In those plots the rest followed corn or sorghum, not wheat.
- Crop insurance payments and government programs are left out.
- Starting costs are from 2023 and 2025 Colorado budgets, rounded.
- The World Bank's terms for the price series used in our test could not be read in full (see `DATA_LICENSES.md`). Nothing of the series ships.
- The Docker image and compose file were written but have not been run.

## Before launch, for the owner

- [ ] Lawyer's review of `/privacy` and `/terms`. Both are drafts.
- [ ] Trademark search for "Fallowbook". It is a working name.
- [ ] `AUTH_SECRET`, `APP_URL`, `CONTACT_EMAIL`, `SMTP_URL`, `MAIL_FROM`, the Stripe keys, and two **yearly** prices in Stripe.
- [ ] Without `CONTACT_EMAIL` and `SMTP_URL`, contact messages wait in the outbox. Read them with `npm run outbox`.
- [ ] An agronomist and three growers read the field page.
- [ ] A server with daily backups.

## Changed in the shared kit

`src/server` and `scripts` are unchanged. The kit's tests point at fields, as its guide asks. `tests/api/share.test.ts` was left out, because this product has no share links: the printed page does that job. `/api/shares` answers that there is nothing to share.
