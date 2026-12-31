/** Our one test, on Colorado State University's published plots. Totals only. See docs/METHOD.md. */
export const trial = {
  sites: ["Sterling", "Stratton", "Walsh"], from: 2003, to: 2009,
  /** Yields over all 48 plots: one in five this low, the middle, one in five this high. */
  again: { poor: 8, middle: 28, good: 39 }, after: { poor: 22, middle: 31, good: 44 },
  line: 3,
  main: { siteYears: 13, plots: 39, again: 56.53, line: 53.1, ours: 44.97, rest: 43.01, bushels: { again: 22.3, line: 17.8, ours: 15.3, rest: 14.6 } },
  without2008: { siteYears: 10, plots: 30, again: 72.82, line: 52.64, ours: 42.07, rest: 37.96 },
  all: { siteYears: 16, plots: 48, again: 56.74, line: 53.69, ours: 46.34, rest: 39.14 },
  /** As first added up, before we saw that half the runs began with a rest nobody paid for. */
  first: { again: 57.35, line: 57.66, ours: 48.67, rest: 39.14 },
  under: { plots: 21, pays: 62.95, lost: 6 }, over: { plots: 18, pays: 49.06, lost: 8 },
  lost: { again: 14, rest: 8, of: 48 }, worst: { again: -54.23, rest: -34.4 },
  /** The 39 main plots at one flat price in every year. A check added after scoring, so no price series is needed. */
  flat: [{ price: 3, again: 8.12, line: 8.47, rest: 4.97 }, { price: 5, again: 52.66, line: 44.05, rest: 34.1 }, { price: 7, again: 97.19, line: 79.63, rest: 63.24 }],
  costs: { plant: 54.23, rest: 17.41, perBushel: 0.2 },
};
