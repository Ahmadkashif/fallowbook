# Fallowbook

For dry land wheat growers and their consultants. Each fall, field by field: plant wheat again, or rest the field for a year? Fallowbook shows what each choice pays in dollars an acre a year, in a poor, a middle and a good year, on the farm's own costs, price and yields. It shows the yield and price at which the answer changes, keeps the choice with a name on it, and sets the next harvest beside it.

It doesn't say which to choose. A named person decides.

## Run it

Needs Node 24.

```sh
npm ci
npm run build && npm start   # http://127.0.0.1:5244
```

Or `docker compose up --build`. For work on the code: `npm run dev`. The database makes itself on the first start.

- **Sample:** press "Try it with sample data" on the home page, or run `npm run seed` for a sample account. A made-up farm with six fields and twelve years.
- **Settings:** copy `.env.example` to `.env`. Without keys it still works: no payments, and emails go to an outbox that `npm run outbox` prints.
- **Health check:** `/api/health`.
- **Backup:** `npm run backup` copies the database and files while the server runs. To restore, stop the server, put the copy in `DATA_DIR` and start it.

## Test it

```sh
npm run typecheck
npm test                              # engine, API and isolation tests
PW_CHANNEL=chrome npm run test:e2e    # whole journeys on laptop and phone, with axe
```

## Our rule lost, so it isn't in the product

We built a rule that decides from soil water, price and weather. We settled it on harvests 1997 to 2002 and scored it once on 2003 to 2009, on Colorado State University's published plots at Sterling, Stratton and Walsh.

| Main result: 13 site-years, 39 plots | $ an acre a year | Bushels an acre a year |
|---|---|---|
| **Plant again every time** | **56.53** | **22.3** |
| Plant when the soil held 3 inches or more | 53.10 | 17.8 |
| Our own rule | 44.97 | 15.3 |
| Rest every time | 43.01 | 14.6 |

Every figure is per acre per year of the whole rotation. A rested field's one crop is spread over two years.

**At these three sites, planting again paid best on average, and resting every time paid least.** Read it with its limits: wheat after wheat, 16 site-years, 1999 costs. The average says nothing about a dry year, when a grower can lose the most: planting again lost money on 14 of 48 plots, resting on 8 of 48. We make no claim for other places.

The year 2003 was dropped from the main table after we had seen results, because its printed water readings can't be right. The table with it, the mistake in our first sums and everything else that went wrong are in `docs/METHOD.md` and on the site at `/method`. The scripts are in `tools/test/`.

Water at planting didn't tell the good fields from the bad in this test. So the probe reading is kept in the field's record and changes no figure.

## How it is built

- `src/engine/` does the sums. Plain TypeScript with no web or database code, so it also runs in the browser.
- `src/product/` joins it to the database: fields, harvests, falls, the pasted table reader and the PDF.
- `src/server/` is the shared kit for accounts, workspaces, files and plans.

See `STATUS.md` for what is proven and what is missing, `DATA_LICENSES.md` for sources, `docs/PRODUCT.md`, `docs/MARKET.md`, `docs/METHOD.md` and `brand/BRAND.md`.

## Licence

Copyright (c) 2026 Ahmad Kashif. AGPL-3.0, see `LICENSE`: if you host a changed version for others, you must share your changes. Fonts, data and packages by others keep their own licences, listed in `DATA_LICENSES.md`.
