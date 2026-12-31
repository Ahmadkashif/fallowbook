# Repeat the test

This folder has our scripts and no data. The bulletins and any table copied from them are not in the project.

1. Download these from Colorado State University, https://webdoc.agsci.colostate.edu/AES/aes/pubs/pdf/ plus the file name, one at a time. "Sustainable Dryland Agroecosystems Management", Colorado Agricultural Experiment Station. The scripts find the tables by their captions, "Available soil water ... WHEAT" and "Grain ... yields ... WHEAT".

| Bulletin | File | Harvests |
|---|---|---|
| TB98-1 | tb98-1.pdf | 1997 |
| TB99-1 | tb99-1.pdf | 1998 |
| TB00-3 | tb00-3.pdf | 1999 |
| TB01-2 | tb01-2.pdf | 2000 |
| TB02-1 | tb02-1.pdf | costs, tables 5 and 6 |
| TB04-5 | tb04-5.pdf | 2001, 2002 |
| TB12-1 | tb12-1.pdf | 2003 to 2005 |
| TB12-2 | tb12-2.pdf | 2006, 2007 |
| TB13-2 | tb13-2.pdf | 2008, 2009; tables 7 and 17 to 19 |

2. Make text of each: `pdftotext -layout tb98-1.pdf`.
3. In your data folder: `python3 -I read_bulletins.py <folder with the text files>`. It writes `cases.csv` and `harvest.csv`, and prints the rows it could not read.
4. Weather, only for our own rule: daily high, low and rain for Sterling, Stratton and Walsh since 1985 from https://www.rcc-acis.org/, saved as `wx/sterling.json`, `wx/stratton.json` and `wx/walsh.json`.
5. Price: monthly "Wheat, US HRW" in dollars a ton from the World Bank commodity price data, saved as `wb/hrw.json` in the form `{"2003M07": 131.5}`. `flat.ts` checks the same result at plain prices from $3 to $7.
6. With Node 24, and `DATA` set to that folder:

```sh
node score.ts 2003 2009 SCORE-ONCE    # the first sums, with the mistake
node recount.ts 2003 2009 SCORE-ONCE  # corrected. "pairs" are the printed tables
node facts.ts 2003 2009 SCORE-ONCE    # starting yields, plots that lost money, water at planting
node flat.ts 2003 2009 SCORE-ONCE     # one flat price
```

`old/` holds the rule that lost. It is not used by the product.
