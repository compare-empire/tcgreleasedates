# Working in this repo

TCG Release Dates (tcgreleasedates.com): upcoming and just-released sealed products for every TCG, priced from the
Compare Empire sister sites' data. Read `README.md`, then `DECISIONS.md`. It is an SEO proof of concept: keep it small.

## Rules

- **Data only from TCG Prices' public files**, matched by TCGplayer product id (`scripts/sync.ts`). Never visit a store,
  never match by title, never add a database. Never edit `data/` by hand.
- **Never an eBay price**, never a converted price, never a sold-out or stale row. eBay and Amazon are tagged search rows.
- **Never invent a release date.** A date is TCGplayer's published one, or "Date not announced".
- **Small on purpose.** A set is indexable only in the window (upcoming or released 60 days ago or less) with a product
  2+ sellers price in one market; a product page needs a main sealed type (`PAGE_TYPES`) and 2+ sellers in one market.
  Product pages are hidden from Google only (owner, 2026-12-28; `PRODUCTS_HIDDEN_FROM_GOOGLE`): other engines keep them.
  The sitemap lists only the pages Google may show (`tests/sitemap.test.ts`). Don't add page types (tags, filters, per-store
  pages) without the owner.
- **URLs never 404 once live**: `data/archive.json` keeps every set and product page that left; they render noindex.
- **Static only**: `generateStaticParams` + `dynamicParams = false`, no `revalidate`, no request reads, `prefetch={false}`
  (`tests/cost-rules.test.ts`). A link's own picture (what Reddit, Discord and X draw) is a static file too, drawn once at the daily
  build from TCGplayer's photos (`src/lib/link-picture.tsx`, `tests/link-pictures.test.ts`), never on request.
- **Product page (owner, 2026-12-30, the quick view's order):** photo and name left, price rows right, no lowest-price box. `tests/item-page-order.test.ts`.
- **No best-price spotlight (owner, 2026-12-30):** no box, bar, button, sentence or title names ONE store as the cheapest or the place to buy; say
  "From $X, N sellers". Only the price rows name stores. `tests/no-price-spotlight.test.ts`.
- **Links**: buy links go straight to the store, TCGplayer or eBay with our tags (`src/lib/affiliate.ts`). A page
  carries at most ONE link to another Compare Empire site, in the footer. This site is on the trading-card side.

## Deploys are gated: never add `[deploy]` to a commit subject

Production builds only a commit whose SUBJECT carries `[deploy]` (`scripts/vercel-ignore-build.sh`). The daily data
commit (`data: daily prices [deploy]`) is the one build a day. "Push to prod" means land on `main` and ride it.
`claude/*` branches never deploy.

## Three rows first, one button (owner, 2027-01-02)

"CAN WE MAKE THE BUTTON THE SAME - View Deal ... ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN"; "EVEN IF THERE ISNT A
PRICE - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY "CHECK ON XXX"". Every price table opens with
those three rows, always. A price: "View deal". None: a tagged search with "Check on TCGplayer / eBay / Amazon" and no number. Those three buttons are green, every other
store's is grey (`lib/buy-button.ts`). Never an eBay or Amazon price here. `tests/three-rows.test.ts`.

## Visitor counting waits for a person (owner, 2027-01-02)

Vercel bills every page view and event, and a bot flood cost US$25 in a day. `components/HumanAnalytics.tsx` (the same file on every site) sends nothing until the
visitor's first tap, key, scroll or mouse move. Never mount `<Analytics>` itself. `tests/human-analytics.test.ts`.
**Buy clicks only (owner, 2027-01-02: "only the buy-click events"):** `KEEP_EVENTS` in `lib/human-visit.ts` is all Vercel receives, no page views; any other
`track()` is dropped in the browser, and there is no server-side `track()`. Adding one to the list costs money: the owner's call.

## Checks

```
npm run typecheck
npm run lint
npm test
```

Record non-obvious decisions in `DECISIONS.md` (newest at the bottom).
