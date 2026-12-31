# Split, written 2026-12-31 18:20 before any yield or soil water number was put in a file

- Settle the method on harvest years 1997 to 2002. Score once on every later year available (2003 to 2009; TB12-02 for 2006 and 2007 was found through the published list at aes.colostate.edu, still before any scoring).
- Sites: Sterling, Stratton, Walsh, Colorado.
- Seen by accident while finding out what the bulletins hold: the 2008 wheat yields and soil water (TB13-02 tables 7, 17 to 19), and the 1998 to 2001 yield means (TB04-05 tables 7 to 9). So also report the later years without 2008.
- Simple ways to beat: always fallow; one fixed soil water cutoff, chosen on 1997 to 2002.
- Count bushels and money, with fallow costing a year.
- Soil water was not published for 2001 and 2002, so settling uses 1997 to 2000 with measured water, and 2001 and 2002 yields only.
- Replay: at each site and slope, walk through the later years. A field that just had wheat may be planted again (yield of the second wheat plot that year) or rested (no crop, next year the yield of wheat after fallow). Start once in each state, average. Money per acre per year.
## Frozen before scoring (2026-12-31)
- Settled on harvests 1997 to 2002 (measured water 1998 and 2000 for second wheat; 1999 plots at Sterling and Stratton were destroyed on purpose, so left out).
- decide.ts: 2.7 bu per inch up to the usual water after fallow, 2.8 bu per inch of season rain, second wheat 3.6 bu less, scatter 6 bu. water.ts: DRY 0.2, KEEP 0.6; no better than an average gain for the stubble months, so the product asks for a probe reading.
- Money: World Bank US HRW monthly price less $0.60; September before planting to decide, July at harvest to pay. Plant $54.23, rest $17.41, 20 cents a bushel (TB02-1, tables 5 and 6, 1999 dollars, overhead out).
- Baselines: always fallow; always replant also shown; fixed cutoff = the best on the early years, 3 inches.
- Score: harvests 2003 to 2009, once. Then the same without 2008. Walsh 2004, 2006, 2007 and Stratton 2004, 2005 left out because the printed water rows can't be read safely.
## Scored once (2026-12-31), harvests 2003 to 2009, $ per acre per year
engine 48.67, always fallow 39.14, cutoff 3 in 57.66, always replant 57.35. Without 2008: 51.57, 34.36, 46.82, 71.78.
The engine lost to the fixed cutoff. Do not retune on these years.
