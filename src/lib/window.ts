// Which sets this site carries, and which of its pages Google sees. Pure functions, pinned by tests/window.test.ts.
import type { Archive, Market, ReleaseProduct, ReleaseSet } from "./types";

/** A set stays on the site (and in the sitemap) this many days after its release date. */
export const RELEASED_WINDOW_DAYS = 60;

/** Product types that get their own page (when 2+ sellers price them in one market). The rest live on the set page. */
export const PAGE_TYPES = new Set(["Booster Box", "Elite Trainer Box", "Bundle", "Booster Bundle", "Case", "Booster Box Case", "Collection", "Deck Display", "Booster Display"]);

const DAY = 86_400_000;

/** Today's UTC date as YYYY-MM-DD. */
export function todayIso(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

export function daysFrom(today: string, date: string): number {
  return Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / DAY);
}

/** Upcoming (announced, or dated after today), or released within the window. */
export function inWindow(s: Pick<ReleaseSet, "upcoming" | "releasedOn">, today: string): boolean {
  if (!s.releasedOn) return s.upcoming;
  const d = daysFrom(today, s.releasedOn);
  return d > 0 || s.upcoming || -d <= RELEASED_WINDOW_DAYS;
}

export function isUpcoming(s: Pick<ReleaseSet, "upcoming" | "releasedOn">, today: string): boolean {
  if (!s.releasedOn) return s.upcoming;
  return daysFrom(today, s.releasedOn) > 0;
}

/** Sellers (stores and TCGplayer) that price a product in a market, in stock or on pre-order. */
export function sellersIn(p: Pick<ReleaseProduct, "offers">, market: Market): number {
  return new Set(p.offers.filter((o) => o[4] === market && (o[2] & 3) !== 0).map((o) => o[0])).size;
}

export function bestMarketSellers(p: Pick<ReleaseProduct, "offers">): number {
  const markets = new Set(p.offers.map((o) => o[4]));
  let n = 0;
  for (const m of markets) n = Math.max(n, sellersIn(p, m));
  return n;
}

/** A product gets its own page: a main sealed type, priced by 2+ sellers in one market. */
export function hasProductPage(p: Pick<ReleaseProduct, "type" | "offers">): boolean {
  return !!p.type && PAGE_TYPES.has(p.type) && bestMarketSellers(p) >= 2;
}

/** Games with their own Compare Empire site (owner's card, 2026-12-20): Dex (pkm, pkj), MTG Compare, OP Compare, Lorcana,
 *  RiftCompare, Cyberpunk, SWUCompare, FabCompare. Their product pages here are for no engine, so two of our hosts never
 *  compete for one product. Set pages (the release news) stay. */
export const DEDICATED_SITE_LINES: ReadonlySet<string> = new Set(["mtg", "pkm", "pkj", "op", "lor", "rb", "cp", "swu", "fab"]);

/** One site per game in Google (owner's card, 2026-12-28; replaces the 23 December card that kept Yu-Gi-Oh! and Gundam here):
 *  TCG Prices or a game's own site shows Google the product, this site shows it the release news. No product page here asks Google
 *  to list it. The pages stay live and open to every other engine and assistant. To undo: false. */
export const PRODUCTS_HIDDEN_FROM_GOOGLE: boolean = true;

/** A product page is open to search engines when its set is and its game has no site of ours that prices the same product. */
export function productIndexable(s: ReleaseSet, today: string): boolean {
  return !DEDICATED_SITE_LINES.has(s.line) && setIndexable(s, today);
}

/** A set page is indexable while in the window and at least one of its products is priced by 2+ sellers in one market. */
export function setIndexable(s: ReleaseSet, today: string): boolean {
  return inWindow(s, today) && s.products.some((p) => bestMarketSellers(p) >= 2);
}

/** Grow the archive from yesterday's sets: a set that left the window, and every product page that no longer exists,
 *  keep their URLs (noindex, out of the sitemap). The archive never shrinks, except that a set or product back on the
 *  live site is live again. */
export function growArchive(archive: Archive, prev: ReleaseSet[], cur: ReleaseSet[]): Archive {
  const sets = { ...archive.sets };
  const products = { ...archive.products };
  const liveSets = new Set(cur.map((s) => s.slug));
  const livePages = new Set(cur.flatMap((s) => s.products.filter(hasProductPage).map((p) => p.slug)));
  for (const s of prev) {
    if (!liveSets.has(s.slug)) sets[s.slug] = { id: s.id, slug: s.slug, name: s.name, line: s.line, releasedOn: s.releasedOn };
    for (const p of s.products) {
      if (hasProductPage(p) && !livePages.has(p.slug)) products[p.slug] = { slug: p.slug, name: p.name, type: p.type, setSlug: s.slug, setName: s.name, line: s.line };
    }
  }
  for (const slug of liveSets) delete sets[slug];
  for (const slug of livePages) delete products[slug];
  return { sets, products };
}
