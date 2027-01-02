# Decisions

## 2026-12-04: Why this site exists, and its SEO rules

The owner asked for a new site that follows solid SEO practice, different from the template sites, that earns like
them, and then named the idea: a site only for new releases and pre-orders, priced from our existing sites, with
affiliate links built in. Three of our template sites (OP, YGO, TCG Prices) were demoted site-wide in Nov 2026 with
47-86% of their sitemap URLs earning nothing, so this site is built the other way round:

- About 200 indexable pages at a time, every one with real prices from 2+ sellers. A set drops out of the sitemap 60
  days after release and its page becomes noindex, but stays.
- Titles name the buying decision ("pre-order: cheapest price", "release date and where to buy").
- Static pages, no ads or pop-ups at launch, one tracked buy_click event per outbound click.
- Read dates: 16 Jan 2027 (90% indexed), 13 Feb (60% of pages with impressions, 20 buy clickers per 100 visitors, no
  drop on the sister sites' pre-order pages), 13 Mar (pays for itself). Stop: under 30% indexed by week 6.
- Domain tcgreleasedates.com, bought by the owner on Vercel, auto-renew off (owner: "dont auto renew").

## 2026-12-04: the first release, and the bot's commits are blocked

Vercel blocked the first `data: daily prices [deploy]` commit: this repository is private and its author
(github-actions) is not a member of the team. The first release was made by a merge under the owner's account
(owner: "ignore all limits and deploy unblocked"). The daily release needs its own way past that block.

## 2026-12-16: the takeover pop-up

Owner, 16 Dec: "All sites should have popups", by the programmes each site has (here TCGplayer and eBay), "deploy these urgently".
The shared kit (`lib/takeover-kit.ts`, `components/TakeoverKit.tsx`, the same files on every Compare Empire site; DexCompare's
11-16 Dec rules: every page, 5 s close lock, once more 45 s after a close, at most 12 a visit, never while typing, never Amazon)
through `components/SiteTakeover.tsx`, 16 Dec to 16 Jan 2027. No Tailwind here, so the kit's classes are `app/takeover-kit.css`,
generated and scoped to `[data-tko-scope]`. Products from the static `/takeover.json` (the window's sealed products, most sellers
first); each browser gets TCGplayer (market price in US$, never converted; sub id `trd-<market>-takeover-tcg`) or eBay (a tagged
search, `trd-<market>-takeover-ebay`, no eBay price), 50/50. Off: `SITE_TAKEOVER_ON = false`.

## 2026-12-18: Case and box first on set pages (owner: "boxes and cases everywhere")

Owner, 2026-12-18: "yes we need boxes and cases everywhere please" (plan `/mnt/project-files/strategy/boxes-cases-plan-2026-12-18.md`, W8).
A set page lists its case, then its box (booster box, display), then every other product in the sync's order (`sealedTier`,
`src/lib/sealed-rank.ts`, a byte copy of the network's shared file). `Case` and `Booster Box Case` were already in `PAGE_TYPES`;
a case page still needs 2+ sellers in one market to be indexable. No URL, title, sitemap or structured data change.

## 2026-12-18 — The takeover is TCGplayer only

Owner, 18 Dec: "TCG player is our biggest lever … the pop-up ads should be more focused around TCG player." The takeover kit's arms
were TCGplayer and eBay 50/50 (plus the holdout) from 16 Dec. Takeover tags 12-18 Dec across the network: TCGplayer tiles A$191.56 from
14 orders against eBay tiles A$29.98 from 4; tile clicks per browser shown 16-18 Dec, Rift 3.5% against 1.4% and OP 3.2% against 2.6%.
`SiteTakeover.tsx` now offers TCGplayer only. The holdout stays, so the pop-up's net effect stays readable; a browser that kept "ebay"
is dealt again (`kitArm`). No Amazon, the Ad tag, the close lock and the window are unchanged.

## 2026-12-19: calmer pop-ups (owner)

A visitor wrote that a site of ours was "really annoying … mandatory pop up ads, with countdown timers … avoid it". The owner: "make
the pop-ups less mandatory … like 3 seconds". The takeover pop-up now locks its close button for 3 s (was 5), shows at most every
second page, never comes back on a page after it was closed (the 45-60 s same-page repeat is gone), and shows at most 6 times a visit
(was 8-12). Holdouts, Premium exclusion and the window are unchanged. Events carry a new settings version so the old and new periods
read apart.

## 2026-12-19: Ads and pop-ups wait for traffic (traffic gate)

Owner, 19 Dec 2026: "tone it down, the pop-up ads and like even ads in general on our growing websites, until it reaches ...
consistently 100 visitors a day ... the usual ads. And then pop-ups should be like 200 visitors a day consistently. Whereas our
flagship sites ... can have those pop-up ads." Flagships (RiftCompare, DexCompare, MTG Compare, TCG Prices) are not gated.

- RiftCompare's daily job (TCGEmpire `traffic-gates.yml`, `scripts/traffic-gates.mjs`) reads each growing site's Vercel Web
  Analytics visitors, China left out (script-running bot traffic, no market there), and publishes on/off per site (no counts)
  to TCGEmpire's `traffic-gates` branch. "Consistently" = the median of the last 7 full UTC days at or above the line; once on,
  a switch stays on until the 14-day median falls under 80% of the line.
- This repo reads it once per build in `next.config` (`traffic-gate.cjs`) into `NEXT_PUBLIC_TRAFFIC_ADS` /
  `NEXT_PUBLIC_TRAFFIC_POPUPS`; `src/lib/traffic-gate.ts` gives `ADS_ON` / `POPUPS_ON` (pop-ups never without ads), falling back
  to the committed `src/lib/traffic-gate.json`. Every ad switch (strips, rails, in-content blocks, docks, banners) carries
  `&& ADS_ON`, every pop-up switch `&& POPUPS_ON` (`tests/traffic-gate.test.ts`). The gate only turns things off: a switch that
  is false stays false. Paid price rows, buy buttons and Premium are not ads here and are never gated.
- The site switches on by itself at the first build after it crosses a line. Never hand-edit the JSON to force ads on.

## 2026-12-22: Bing is told when a page changes (IndexNow)

Bing's index also answers Yahoo, DuckDuckGo and Copilot. This site was the only one, with Rip the Box, that never pinged it, so Bing found new
pages in its own time.

- `.github/workflows/indexnow.yml`, daily after the release: every page of the live sitemap that was never sent, and the rest about once
  a week. Bing asks for changes, not the whole sitemap every day (DexCompare, 2026-11-08).
- The key is public by design (`/indexnow.txt`). A refused ping fails the run, which emails the owner. `tests/indexnow.test.ts`.

## 2026-12-22: subscribe to the calendar, choose your games, and a phone pass (owner: "our new sites we need opus to show some love to as well")

A release calendar is worth most inside the reader's own calendar, so that is the reason to come back.

- **`/calendar.ics` and `/<game>/calendar.ics`**: static feeds (`calendarFeed`), rebuilt by the daily release, offered as "Google Calendar" and
  "Apple or Outlook" (`Subscribe.tsx`). An event keeps its id while its page keeps its URL, so a moved date moves. Undated sets are left out:
  never invent a date. Event `calendar_subscribe`.
- **Choose your games** on the home calendar (`GameFilter.tsx`): every release stays in the HTML, the choice is a style rule kept in this
  browser (`trd:games`).
- Long lists fold after 8 sets and 10 stores (`<details>`, still in the page for search engines). "In stock" is said once when it is true of
  every row. TCGplayer's row carries the small Ad tag like eBay's.
- Phones: the header no longer overlaps itself; each release shows its box photo; the home page is 6,500px tall, was 16,100.

## 2026-12-22: Released the same day, on the owner's yes

The owner asked for one urgent release of everything merged on 22 December ("When all pending tasks are done do an urgent deploys of all
these changes"), rather than waiting for the next scheduled build. This entry is that release; no code changes with it.

## 2026-12-22: A link shows the product and its date

Reddit, Discord, X and iMessage draw a picture beside a link. Ours had none, on any page. The posts that brought the network's most
real visitors this autumn were lists and galleries with pictures, and a release date is what people share most, so every page has one.

- `src/lib/link-picture.tsx`: a set shows its box, its date and today's cheapest US price, dated; the home page, a game and a month
  show up to four releases in a row (`pickReleases`: those with a photo and the biggest games first). A product's link is TCGplayer's
  own large photo of it. A set TCGplayer has no photo of yet shows its release day as the calendar draws it.
- **Drawn once, at the daily build** (`opengraph-image.tsx` with `generateStaticParams` and `dynamicParams = false`): 134 static files,
  no image server, nothing drawn on request (owner, 14 October: share images are fixed, or held a day or more).
- **The right product leads.** Drawing them showed that two sets were known by the wrong box, on every page that names one price: Star
  Trek by its collector boosters ($370, not the $104 play box) and OP18 by a double pack display three sellers list, not the booster
  box 128 do. `headlineProduct` now takes the one most sellers price, and the photo is always that same product's.
- **No broken photos.** TCGplayer lists a photo for some products before it has one, and the address answers 403 (8 of 266 today, mostly
  cases of Magic's next two sets). `scripts/check-photos.ts` asks for each once, after the daily sync, and takes the missing ones out;
  it is never fatal, and it changes nothing if a third are refused.
- All 134 were drawn with the real photos and looked at before this shipped. `tests/link-pictures.test.ts`.

## 2026-12-20: Product pages of games with their own site of ours are noindex (owner's card)

The shared-engine SEO check (20 Dec) found this site's product pages duplicate pages our own sites already rank: the same
TCGplayer product, the same store prices, on two of our hosts (Riftbound, Pokémon, Magic above all). Google filters
cross-domain duplicates and picks one, and it may not pick the site we want. The owner picked "Noindex copies, keep engines".

`DEDICATED_SITE_LINES` (`src/lib/window.ts`): mtg, pkm, pkj, op, lor, rb, cp, swu, fab. Yu-Gi-Oh! and Gundam were taken off
before merging (owner's card, 2026-12-23): their own sites get about one Google impression a day, so their pages here stay indexable. Their product pages stay
live for visitors (no URL changes, nothing 404s) but are `noindex, follow` and out of the sitemap (`productIndexable`).
Their set pages, the release news this site exists for, stay indexable. Games with no site of ours keep their product
pages in Google. On 23 Dec's data: 109 product pages in the sitemap before, 45 after. TCG Prices did the same for its own
copies the same day (tcgcompare #456). Pinned by `tests/window.test.ts` and `tests/sitemap.test.ts`. Merged after the
December core update finished rolling out.

## 2026-12-25: Bronze, Silver, Gold and Diamond, and a Premium drop-down

Owner: "for premium, we want something that people actually want and will actually pay for", plans laid out on one page, a drop-down
with every feature on computers and phones, on every site. The same plans, prices and tools as the sister sites (`lib/plans.ts`):
Silver is the old Premium at the old price, Gold adds nine price tools, Diamond adds two reports for shops.

- **Plans** on `/premium` (`components/plans/`), `/account` is only the account now. Checkout, billing and passes stay the shared
  service's. Current members keep what they pay for. Every price on the site stays free.
- **Tools** at `/premium/<tool>`: static, noindex, the first rows free. `scripts/gold.ts` reads this site's own `data/releases.json`
  and folds the day into `data/gold/store-history.json` (seeded with TCG Prices' own 40 days), then writes `public/gold/`. Only
  independent stores' in-stock prices: TCGplayer, eBay and Amazon may not feed a paid tool, and a pre-order is not stock.
- **The daily job never waits for them** (continue-on-error), but its last step fails the run when they are over two days old.
- No price alerts or watch list are claimed: this site has none. `tests/gold.test.ts`.

## 2026-12-25: One full-screen hero, scroll motion and a calendar page

Owner, 25 Dec: the hero should be "just one massive screen, and it filled up the entire screen", with "more scroll animations", graphics
instead of one flat colour, and never a red block. The home page now opens on the same headline and count over a month of the calendar lying under the boxes. "Next big
releases" is the hand itself: up to five sets (four before) in date order, with their date and price, opening as you scroll, and a bar with
the biggest games. The calendar, the filter and every heading are unchanged.

All of the look is one block at the end of `globals.css` (`show:start` to `show:end`): delete it and the hero's markup to undo. Motion is
CSS scroll timelines only: transforms, nothing fades in or hides, no script, and all of it is off for reduced motion.

## 2026-12-25: /premium is a member's dashboard (owner)

Owner: "for users who are already premium ... Can we design the premium dashboard a bit better? And like when they click premium, they
immediately enter the dashboard, and then within the dashboard, they have the option to like change the plan as well."

- **A member's /premium is their home** (`components/plans/MemberHome.tsx`, the same file on every site): their plan and its next date, four
  counts and a board from today's Gold file, their own watches, and every tool their plan opens. A visitor and a free member still see the plans.
- **Premium goes straight there.** In the header the word is a link for a member (hovering still opens the list of tools); the phone menu
  opens with "Premium dashboard".
- **"Change plan" opens the plans in place.** Up to Gold, over to yearly, down from Gold to Silver, and keeping a plan that is set to end all
  happen on the subscription the member already has, behind a second press that says what happens to the money. Never a second checkout.
  RiftCompare's `/api/sister-premium/plan` does the step and says which steps are open; a step it does not offer is not shown.
- A Silver member sees the free top rows of the Gold tools, labelled so. Only shops' own prices and shop counts, as in the tools.

## 2026-12-28: Filters are all in view on a phone

A RiftCompare visitor on a phone could not get at the card filters ("il est plutôt difficile d'accéder aux différents filtres des cartes en
haut"). Checked on every site at 360 and 390px: the rows of pills over the lists scrolled sideways with a hidden scrollbar, so only two or three of them showed and nothing said there were more (on a mouse, some could not be reached at all). Bill asked for the fix on every site at once.

A row that does not fit now ends in a "More" button that opens all of it, wrapped (`src/components/MoreRow.tsx`); a row that fits has none.
Nothing moves on load, every link stays in the HTML, headings and addresses are unchanged. Not chosen: wrapping every row from the start,
which pushed the products down up to 400px. A new row of pills goes inside `MoreRow` (`tests/filters-in-view.test.ts`).

## 2026-12-26: the Premium button on a phone

Owner: "the premium button on mobile is still a bit glitchy". Tapped on every site in an iPhone browser. Rules that came out of it:

- **An open menu survives a small scroll.** It used to shut after 3px, which is a thumb resting on the screen. It shuts after 80px of page scroll, a tap outside, Escape or a second tap on the button.
- **On a phone the menu is a sheet from the header to the foot of the screen.** Its own list scrolls, never the page under it, and "See Premium plans" stays in reach above any bottom bar.
- **A star button opens the same menu;** it does not jump to the plan page. The button never sits on another control or disappears on a common phone size.
- Check it by tapping and scrolling at 360, 393 and 430px, not from a photo. `tests/premium-menu-phone.test.ts` pins the parts a test can read.

## 2026-12-26 · The phone header is one row, and Premium is one steady button

Owner: "Premium is still super glitchy on mobile phones and also I don't want two rows for the header. Fix pls".

- One row on a phone: "Games" goes to the home page's list of games in place of the scrolling second row.
- What glitched: the button was a `<button>` until the account answered, then a wider link in its place, so it moved under the finger
  and a tap in between was lost; and its panel was fixed inside a blurred header, which is the box such a child is placed in.
- `PremiumMenu` is now ONE link for everyone, the same width before and after the account answers (this browser remembers the last
  plan). For a visitor a tap opens the list; a member goes to the dashboard. A tap before the scripts arrive still leads there. The
  list hangs from `<body>` and on a phone is a sheet under the header with its own scroll. `tests/premium-menu-phone.test.ts`.

## 2026-12-28 · Product pages are hidden from Google only; the release news stays

The owner's card, 28 Dec: "Yes, one site per game" (YGO, SWU, Fab, Gundam cards and release-date product pages hidden from Google only;
links between our sites stop counting; all stay open, and it can be undone). Why: a dozen of our sites carry the same prices of the same
products and mostly link to each other, and Google has taken most of them out whole. That this is the cause is our best reading, not proven.

- **`PRODUCTS_HIDDEN_FROM_GOOGLE` (`lib/window.ts`):** a product page that was open to search engines now says noindex to Google by name and
  stays open to the rest. It replaces the 23 December card, which had kept Yu-Gi-Oh! and Gundam products here. Products of a game with its
  own site stay noindex for all, as since 20 December. Set pages, games and the calendar stay in Google.
- The sitemap no longer lists product pages; `scripts/indexnow-submit.ts` still sends Bing those it may show.
- Links to our other sites were `nofollow` already. Undo: set the constant to `false`. `tests/sitemap.test.ts`.

## 2026-12-28 · Premium, quieter (owner)

"i feel like premium has too much now and looks way too flashy. I want it more subtle and the same vibe as mtgstocks". Newer than, and in
place of, the gradients, medals and graphics of 25 Dec. The same change on every site.

- **Header:** plain "Premium" text with a small arrow. The menu is one column of about ten names, a line, then "See Premium plans". The other
  tools are one press away, on the plan page, the dashboard and along the top of every tool.
- **Plan page:** a headline, two lines, the billing switch and four flat cards. Only Gold has a solid button. The full comparison is folded under
  the cards, and the questions are down to four. The art, the photo fan, the ribbon, the medals and "What's inside" are gone.
- **Home page:** one tool, two real rows and two faded ones, one button. No tabs.
- **Dashboard:** a plain heading, and the tools as a list of names.
- Plans, prices, what each plan includes, checkout, and every address are unchanged. `tests/premium-quiet.test.ts` keeps the look.

## 2026-12-29 · One guide: do pre-order prices drop?

Bill, 29 Dec: "put blog posts on pretty much all of our websites", with scroll animations. That is the go-ahead for one page of a new kind
here, `/guides/do-tcg-pre-order-prices-drop`; the site otherwise stays as small as before.

- The falls are a dated record from TCG Prices' daily TCGplayer market prices (`src/lib/preorder-drop.ts`): every booster box released 20 Nov
  to 18 Dec 2026 with a price more than three days before release. The six boxes of 29 January show today's price from the site's own data.
- It must build after those sets leave the calendar: a set no longer live loses its link and its row, never the page (`tests/guide.test.ts`).
- `src/lib/story.ts` and `src/app/story.css`: plain HTML and CSS scroll timelines, no script. The class prefix is `gs` because `st` is
  this site's stock label.

## 2026-12-30 · The item page follows the quick view (owner)

"I want that structure for our item pages as well. Right now we have the best price on the item page. I don't like that ... We don't need to
have that there. Yeah, have the same format, please."

- Left: the photo and the name, TCGplayer's listings, the price alert. Right: eBay's live listings, the price history, then the price rows. A
  block with nothing in it is not drawn. A phone reads one column: product, eBay, TCGplayer, history, alert, rows.
- The best-price box and the jump links are gone. The one-line answer under the name stays (search and AI assistants quote it), with one link
  down to the price rows.
- The listings are the quick view's own blocks and data: no new call to eBay or TCGplayer, never a price row, a rank or "the cheapest".
- Unchanged: addresses, titles, the h1, JSON-LD, the order of the price rows.
- Here: photo and name left, price rows right. This site holds no live listings and no price history, so those blocks are not drawn; the "Lowest price" fact is gone.
- `tests/item-page-order.test.ts`.

## 2026-12-30 · Premium opens at once, a dashboard anyone can see, and a 7-day trial (owner)

"if I hover over it, it should have the drop down, yes, but if I click on it, it should take me to the page"; "Let's give people a 7-day trial ...
we can just say like $0 today"; "a premium dashboard that even non-premium users can see ... a really cool scroll animation"; "it just says my
watches. It doesn't have any details there."

- The header's Premium is a plain link to `/premium` for everyone. A mouse over it still shows the list; a visitor's Silver lines there open that
  feature on the dashboard, which says what it does and how to get it.
- `/premium` opens with the trial button, then every feature with its icon, then the scroll show (`components/plans/PremiumShow.tsx`): one feature
  at a time on a still stage, moved by opacity and transform (soft focus on a computer only), drawn plainly under reduced motion. Its figures are the shops' own prices.
- The trial is 7 days, card required, one per person, on Silver and Gold, given by RiftCompare's shared checkout, which also tells us when an
  account has had it. This replaces "no trials" (11 December).
- Locked controls lead straight to `/premium`. The signed-out alerts page says what alerts do, what is free and both ways in. One line about
  Premium follows a set alert (and the deals list, where there is one). No new pop-up.
- The collection is free, so it is no longer sold as a Premium feature. `tests/premium-open.test.ts`.

## 2026-12-30: Premium in the phone menu opens the page

The live check after the Premium release found that on sites whose phone header has no Premium link, pressing "Premium" in the phone menu
still only opened a list. The owner asked for the page ("if I click on it, it should take me to the page"), so the word is now a link to
`/premium` and only the arrow beside it opens the list (`PremiumMenuList`, `tests/premium-menu-phone.test.ts`).

## 2026-12-30: A free day of Premium for coming back (owner)

Bill: "we need a better loyalty system [...] there should be like a progress bar towards like 1 day of premium, and they can claim it".

- One slim row (`components/plans/DayBar.tsx`) shows the points toward a day of Premium, today's check-in and the claim: on the home page under the
  ads, on the account page and on the Premium pages. 28 points is a day (seven check-ins in a row), one a week at most. The rules live with
  the shared account service (TCGEmpire `lib/loyalty.ts`, DECISIONS.md same date); this site only draws them and keeps no balance.
- `DayBar.tsx` and `day-bar.css` are the same file on every site with accounts; only `day-bar-adapter.ts` differs. Change all of them.
- Nothing opens by itself and nothing is checked in without a press. The page is served with the signed-out row, and every state is as tall.
  The answer is kept in the browser for an hour, so it costs at most one request an hour and only for someone signed in. A dot on the
  account link says today's check-in is waiting.
- Points are never given for pressing an eBay, Amazon or TCGplayer link: Amazon's programme bans it and eBay has not approved it.
- `tests/day-bar.test.ts`.

## 2026-12-30: No page spotlights the best price or the store that has it

Bill: "we should not have like an area ... spotlighting the best price, like buy from, like cheapest at this site ... It should be like a
non-biased price row where you have all the price rows, and we still just have eBay and TCG Play at the very top."

- The product page's answer line named the cheapest US store. It now gives the lowest price, how many sellers have it and the day, and points
  at the table. The same line is the FAQ answer. The site's own description says "every store's price", not "the cheapest store".
- Only the price rows name stores. `tests/no-price-spotlight.test.ts`.

## 2026-12-30 · The Premium page has one order (owner: "the scroll organisation is messy")

Every feature was told twice before the plans, and the plans started more than six screens down on a computer. The page is now, on every site:

- The offer with the price note; "What Premium does"; the four plans; "Not ready for a plan?" (the ways in without one); "Every feature, by plan" with the
  folded comparison under it; the questions. One heading each, one gap between them.
- The scroll show keeps the list of its features in view and changes only what is inside one still card. One feature leaves before the next arrives, and each
  takes about half a screen of scroll. A screen under 620px high, no scripts or reduced motion: plain cards one under the other.
- `PremiumShow.tsx` and `show.css` are the same files on every site (OP Compare's import differs). `tests/premium-open.test.ts` pins the order.

## 2027-01-01: The region row is on the phone home page (owner)

Owner: "On mobile phone we should include the region switcher on the home page to pick a region".

- The home had no region row on a phone. It now has one line under the search: flag and code, every region in view.
- `globals.css` `region-strip` is the same block on every site; the header keeps its own region menu. Nothing changes at 640px and up.
  `tests/phone-region-row.test.ts`.

## 2027-01-01: 20% off the first year of Premium until 10 January (owner)

Owner: "lets give a new year discount for premium".

- 20% off the first 12 months of a new Silver or Gold plan, monthly or yearly, after the free trial. Silver US$4.79 a month or US$39.99 a
  year, Gold US$7.99 or US$63.99, then the normal price. Not Diamond, not passes, not a member's change of plan.
- It ends at midnight US Pacific after 10 January 2027 and switches itself off (`lib/premium-sale.ts`, the same file on every site). Pages
  are stored for hours, so the browser reads the clock (`components/plans/sale.tsx`).
- Why 20%: it brings back last year's yearly price without going under what members who joined before 1 January pay.
- RiftCompare's checkout takes it off for this site, so this must not go live before RiftCompare's. `tests/premium-sale.test.ts`.

## 2027-01-01: Silver's next price rise is 1 March 2027, and product pages say what Premium does (owner)

Owner: "lets get more people to pay for premium. Also the prices should have increased by now. Can we schedule the next price increase for
March 2027 please?" He set the month; the figures and the day are ours, and the 1 January rise (to US$5.99 / 49.99) did happen on time.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$6.99 a month or US$59.99 a year, and a Month Pass is US$7.99 (it must cost more
  than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- It happens by the clock, with no release that day: `lib/plans.ts` (the same file on every site). RiftCompare's checkout charges for this site by the same clock.
- The note about it shows from 1 to 28 February only. Two months of "going up soon" is noise, and January already has the New Year offer.
- Why so few paid: the plan page sells, but hardly anyone saw it (RiftCompare 42, MTG Compare 33, DexCompare 28 visitors in two weeks). Most
  visitors only see a product page, so one quiet line sits under its price rows (`PremiumLine at="item"`). Never above a price, no pop-up, gone
  for a member.
- `premium_press` in Vercel counts a press on any Premium link, with where it was. Google's count misses visitors who refuse its cookies.
- Read two weeks after it goes live: presses, visits to /premium, checkouts. No presses on the line, and it goes. `tests/premium-item-line.test.ts`.

## 2027-01-01: The March rise is 30%, and it is said now with what waiting costs (owner)

Owner: "we should make this price rise quite significant as well. We should make it like a 30% price rise. ... it's called cost of delay. So people are
more incentivized to pay for something now if there is a cost for the delay", and "maybe we should say like, we'll be increasing the price every 3 months,
every quarter". This replaces the figures and the February start in the entry above.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$7.79 a month or US$64.99 a year (30% more on both), and a Month Pass is US$8.99 (it must
  cost more than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- The note on the plan page shows from now until that day: today's price, the March price and day, and what waiting costs over a year (US$21.60 on the
  monthly plan). One quiet line, no countdown, no pop-up. Its figures are worked out from the prices (`RISE_HEADLINE`, `RISE_LINE`).
- It says the price for new members goes up every three months. That must stay true: the next rises are due 1 June, 1 September and 1 December 2027, and each
  is set before the one ahead of it happens. If a rise is ever skipped, take the sentence out the same day.

## 2027-01-01: Hidden from Google no longer means hidden from Brave and Claude

Owner, 1 Jan: "we need to capture all of these AEO opportunities". A page held back from Google alone carried
`<meta name="googlebot" content="noindex, follow">`. Brave, one of the indexes Claude answers from, has no sitemap or IndexNow: it meets
pages through its own browser, and that code (`brave/web-discovery-project`) throws away a page when the letters "noindex" stand anywhere
in its `<head>`, without asking which engine they name. Read live the same day: seen on our other sites; this one builds the same tag.
The tag now says `none`, Google's documented short form of `noindex, nofollow`. Google's answer is the same, the page stays out; the only
difference is that it no longer follows that page's links, and the pages we want in Google are linked from the home page and the
sitemap. Not a header (`X-Robots-Tag: googlebot: noindex`): we could not confirm that Bing reads the name in it. Brave still has to meet
each page, so this opens the door and promises nothing. Undo: write `{ index: false, follow: true }` back.

## 2027-01-02: The free day leads to a plan, and a padlock is one press from the free trial

Bill, 2 Jan 2027: "I like the retention idea ... check in to get like a day of premium. But we also want to try to get more people to pay for
premium because that's our stable source of income ... do everything in our power to, you know, get people to pay for premium."

- **A free day that ends somewhere.** While an earned day or a pass is on, the check-in row names its end and, once today's check-in is done,
  offers "Keep it" with the price after the free days, straight to checkout. When it is over one quiet link stays until the next one opens. The
  member's own Premium page has the same button at its top. Checkout already took these members, with the trial; no page had told them.
- **One press from a padlock.** The offer under a locked chart range starts the free trial itself (`plans/trial-start.tsx`), with "See plans"
  beside it. It used to open /premium, where the same button waited. An account that has had its free days is no longer told "7 days free" there.
- **Nothing more is given away.** The day still takes 28 points, one a week, never for a member on a plan. No pop-up, no email. Presses are
  counted as `nudge:free-day` and `gate:price-history`. `tests/keep-the-day.test.ts`.

## 2027-01-02: TCGplayer, eBay and Amazon always open the price rows; one "View deal" button

Bill, 2 January 2027: "EVEN IF THERE ISNT A PRICE - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY
"CHECK ON XXX"", "ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN", on all our sites.

- The three rows are always drawn, in that order, each a tagged link; with no price the button says where it goes and no number is shown.
- Europe and Singapore had no eBay row at all (we hold no tracking number for eBay there): they now get a tagged eBay.com search. Singapore has no Amazon programme, so no Amazon row.
- Amazon is a tagged search with no price of its own, and the footer now carries Amazon's own disclosure line, which its terms ask for.
- One button, two colours, same words: `lib/buy-button.ts`, pinned by `tests/three-rows.test.ts`.

## 2027-01-02: small region switches where prices are read

Bill: "there should be some more small areas that helps the users switch regions in our websites". The header and the home page had the switch; someone who
landed on a list, an item or a quick view had to scroll back up for it. `src/components/RegionLine.tsx` is one line, a flag and the region's name with the browser's own
menu behind it, and it now stands on lists, by the price rows, in the quick view and in the footer wherever one was missing. It is 5 files here.

- The choices are the site's own `MARKETS`: a region added or closed changes every switch with no edit.
- It uses the header's own way of switching, so the pick is remembered and the page reprices or moves to the same page in that region.
- Never a pop-up, a banner or a heading, and no price is converted. 32px to the eye, 44px to a finger.

## 2027-01-02: Visitor counting starts when a person does something

Bill: "whats going on today? This is a huge issue can we fix please? I cant sustain this amount of cost"; "make sure you fix the other sites too". On 1 January a fleet of
robots running real Chrome opened some 200,000 TCG Prices card pages; each fired paid Vercel Web Analytics events, US$25 in a day. Of its sampled visits 73,000
loaded a page and 177 ever moved a mouse, scrolled, tapped or typed.

- `components/HumanAnalytics.tsx` and `lib/human-visit.ts` (the same files on every site) load Vercel's script only at the first real tap, key, scroll or mouse
  move. What came before (the page view, its source, test exposures) is held and sent then. A tab sends at most 300 events.
- Nobody is blocked and no link, tag, price or page waits for it. A person who leaves without touching anything is no longer counted, so visitor numbers step down
  on the day this goes live; buy clicks do not. Compare rates across that day with care.
- `tests/human-analytics.test.ts` fails a bare `<Analytics>`.

## 2027-01-02: the visitor counting fix went out at once

Owner, 2027-01-02: "make urgent releases just in case our other sites get flooded tomorrow". So the change that makes visitor counting
wait for a real person was released out of turn, with `[owner-now] [urgent] [deploy]`, instead of riding the next price release. That yes
covered this one release only.

## 2027-01-02: Vercel counts buy clicks only

Owner: "I only care about the buy-click events really. So can we remove all of the useless analytics across all of our websites so that it's only the
buy-click events that are showing through Versal analytics?" Vercel bills every page view and event, and buy clicks were under 2% of them.

- `lib/human-visit.ts` `KEEP_EVENTS` (`buy_click`, and `buy_product`, the same click with its product named) is the whole list. `guardCalls` stands in front
  of Vercel's `window.va`, so every other `track()` call is dropped in the browser and costs nothing; the calls themselves were left in the code.
  `COUNT_PAGE_VIEWS` is false: page views and visitors are no longer counted. Turning it on counts people who did something again.
- A server-side `track()` would skip that gate, so there is none (`tests/human-analytics.test.ts`).
- What stops: visitor and page view numbers, A/B test results (they need the "seen" event), visit steps, page speed, AI referrals, search words, ad views.

## 2027-01-02: Premium leads with the price lock

Owner: "Please make it clear that the prices are locked in for premium and it wont go up if you pay today when the prices go up"; "this is a big
selling point". The promise was the last clause of a small grey note.

- Under the plan page's main button there is now one plain box (`components/plans/PriceLock.tsx`): the lock first, then the March rise and what
  waiting costs. Each paid plan says its own price is locked in, and so do the padlock offers.
- It always names the normal price, never the New Year one: that 20% lasts a year, then the joined-at price applies.
- What is true in the billing: a running plan stays on the price it was bought at, monthly or yearly. Changing plan or billing, or cancelling and
  joining again, takes that day's price, and a pass is paid once and locks nothing. The page says so under "Will my price go up?".
- So never move a member's running plan to a dearer price: the page promises it. The dated box goes by the clock on 1 March 2027; the lock stays.
- `tests/price-lock.test.ts`.
