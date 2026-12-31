# Sources and licenses

No data file from anyone else is in this folder. The repository holds only our totals and our scripts.

| What | Where | Terms, as we found them | Used for |
|---|---|---|---|
| Wheat yields and soil water, 1997 to 2009 | Colorado Agricultural Experiment Station bulletins TB98-1, TB99-1, TB00-3, TB01-2, TB02-1, TB04-5, TB12-1, TB12-2, TB13-2. Links in `tools/test/README.md` | **No terms are printed in them.** We used measured numbers for our own test. No table, text or picture was copied | The test on `/method`, and the starting yields (our own summary of 48 plots) |
| Starting costs | Colorado State University Extension, [2023 northeast Colorado dryland winter wheat after fallow budget](https://abm.extension.colostate.edu/wp-content/uploads/sites/61/2024/05/2023-NECO-Dryland-Winter-Wheat-Fallow.xls) and [2025 custom rates](https://abm.extension.colostate.edu/wp-content/uploads/sites/61/2026/04/2025-CustomRates-Final.pdf) | No terms printed. We use single rounded figures as facts and link to them | Starting costs, which each farm replaces |
| Wheat price, 2002 to 2009 | World Bank commodity price data ("Pink Sheet"), US hard red winter wheat | **Not settled.** The commodity page links to the CC BY 4.0 section of the data catalog's licenses. The World Bank's general site terms are non-commercial. Their license page answered 403, so we could not read the final word | The dollar figures of the test only. Nothing of it ships. The flat price table on `/method` gives the same order without it, from $4 up |
| Daily weather, 1985 to 2009 | Applied Climate Information System, NOAA Regional Climate Centers | US government station records | Only for our rule that lost. Not in the product |
| Hepta Slab | npm `@fontsource-variable/hepta-slab` | SIL Open Font License 1.1, in `brand/fonts` | Headings |
| Hanken Grotesk | npm `@fontsource-variable/hanken-grotesk` | SIL Open Font License 1.1, in `brand/fonts` | Text |

The sample farm, its people, fields and yields are made up.

Code libraries and their licenses are in `package-lock.json`.
