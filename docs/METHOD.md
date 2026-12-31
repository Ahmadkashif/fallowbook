# Method

The product's arithmetic is in `src/engine/compare.ts`. The test that shaped it is in `tools/test/`. The website prints the same tables at `/method`.

## What the product works out

Dollars an acre a year, for each kind of year.

- **Plant again**, one year: yield times (price less hauling), less harvest, less planting, less land.
- **Rest, then plant**, two years: the same for the crop after the rest, less the cost of the rest year, less land twice. Divided by two.
- **A crop too poor to cut** is left standing, so harvest and hauling are not charged and the loss is what was spent.
- **Break-even yield:** the yield after wheat at which both pay the same. **Break-even price:** every price from $0 to $30 at which they do. There can be none, one or two.
- **A field's own yields** replace the starting ones once it has five harvests of that kind: one year in five as low as "poor", the middle one, and one in five as high as "good".
- **The probe reading changes nothing.** It is kept in the field's history.
- **Left out:** crop insurance payments, government programs, income tax, and the value of the money over the second year.

## The test

We first built a rule that made the choice from soil water, price and weather. It was settled on harvests 1997 to 2002 and scored once on 2003 to 2009. `tools/test/SPLIT.md` was written before scoring.

- **Plots:** Sterling, Stratton and Walsh in eastern Colorado, three slopes each, from bulletins of the Colorado Agricultural Experiment Station. Each case has wheat after wheat and wheat after a rest beside it in the same year.
- **The rest followed corn or sorghum** in those plots, not wheat. A rest straight after wheat may do differently.
- **Money:** $54.23 to plant and harvest, $17.41 for the rest, 20 cents a bushel to haul (1999 dollars, overhead left out). World Bank price for US hard red winter wheat less an assumed 60 cents.

Dollars an acre a year of the whole rotation, for all four ways. Always planting harvests every year. Resting harvests every other year, and its money is spread over both.

| Way of choosing | Main: 13 site-years, 39 plots | With 2003: 16 site-years, 48 plots | Without 2003 and 2008: 30 plots |
|---|---|---|---|
| Plant again every time | **56.53** | **56.74** | **72.82** |
| Plant when the soil held 3 inches or more | 53.10 | 53.69 | 52.64 |
| Our own rule | 44.97 | 46.34 | 42.07 |
| Rest every time | 43.01 | 39.14 | 37.96 |

At these three sites, planting again paid best on average, and resting every time paid least. That covers wheat after wheat, 16 site-years and 1999 costs, and the average says nothing about a dry year, when a grower can lose the most: planting again lost money on 14 of 48 plots, resting on 8 of 48.

## What went wrong, and what we did

1. **2003 was dropped after we saw results.** The bulletin prints 679 to 1,479 mm of soil water where wheat followed wheat. Six feet of that soil hold about 350 mm. Two of the four ways use those readings. The counts of lost money still use all 48 plots, because yields and money don't use the water reading.
2. **2008 was seen by accident** while finding out what the bulletins hold, before the rule was settled.
3. **Five site-years are missing:** Walsh 2004, 2006 and 2007, Stratton 2004 and 2005. The printed water rows can't be read safely. Left out before scoring.
4. **The first sums were wrong.** Half the runs began with a rest nobody paid for. First figures, 48 plots: again 57.35, 3 inches 57.66, our rule 48.67, rest 39.14. We changed the accounting and nothing else.
5. **A flat price check was added afterwards**, so the result doesn't hang on the World Bank series. Resting every time paid least at $3 to $7. Planting every time was best from $4 up. At $3 the 3 inch line was 35 cents ahead.

So the rule, the 3 inch line and a daily water estimate are not in the product.
