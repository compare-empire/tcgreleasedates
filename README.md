# TCG Release Dates

tcgreleasedates.com: every upcoming trading card game release in one calendar, with every store's price to pre-order each
sealed product in the visitor's country. A Compare Empire site, built SEO-first as a proof of concept (owner, 2026-12-04).

## How it works

- **Data.** `.github/workflows/sync.yml` runs daily. It reads TCG Prices' public data (`Specifxx/tcgcompare`
  `data/public`), which already unites every sister site's store prices (Dex, Rift, MTG, OP, Lorcana, YGO, Gundam,
  Bandai, Cyberpunk and TCG Prices' own crawl) by TCGplayer product id. `scripts/sync.ts` keeps only the release window
  (upcoming sets, and those released in the last 60 days) and writes `data/releases.json`; sets and product pages that
  leave the site go to `data/archive.json` so their URLs never 404.
- **Pages.** Every page is prerendered at the daily build from those files: `/` (calendar), `/<game>`,
  `/<game>/<set>`, `/<game>/<set>/<product>` (a main sealed type priced by 2+ sellers in one market),
  `/calendar/<month-year>`, `/about`. No database, no functions, no ISR.
- **Markets.** Every market's prices are in the HTML; the browser picks one (saved choice, else time zone) and CSS shows it.
- **Money.** TCGplayer rows go through our Impact link, eBay is a tagged search (EPN campaign 5339155912, no eBay price),
  stores get a referral utm. Sub ids start `trd-`.

## Checks

```
npm run typecheck
npm run lint
npm test
TCGPRICES_DIR=../tcgcompare npm run sync   # needs a local tcgcompare checkout
```
