// The site's only data: data/releases.json (written daily by scripts/sync.ts) and data/archive.json. Read once per
// build; every page is prerendered from them.
import fs from "node:fs";
import path from "node:path";
import { GAMES, gameById, type Game } from "./games";
import { PRODUCTS_HIDDEN_FROM_GOOGLE, hasProductPage, inWindow, isUpcoming, productIndexable, setIndexable, todayIso } from "./window";
import type { Archive, Market, ReleaseData, ReleaseProduct, ReleaseSet } from "./types";
import { MARKETS } from "./types";

const DIR = path.join(process.cwd(), "data");

let cache: { data: ReleaseData; archive: Archive } | null = null;
function load() {
  if (!cache) {
    const data = JSON.parse(fs.readFileSync(path.join(DIR, "releases.json"), "utf8")) as ReleaseData;
    const archive = JSON.parse(fs.readFileSync(path.join(DIR, "archive.json"), "utf8")) as Archive;
    cache = { data, archive };
  }
  return cache;
}

/** The build's "today": the day the data was written (UTC), so a page never disagrees with its own prices. */
export function buildToday(): string {
  return todayIso(Date.parse(load().data.generatedAt));
}

export const dataInfo = () => ({ generatedAt: load().data.generatedAt, sourceGeneratedAt: load().data.sourceGeneratedAt });
export const storeName = (key: string): string => (key === "tcgplayer" ? "TCGplayer" : load().data.stores[key]?.name ?? key);

export function liveSets(): ReleaseSet[] {
  const today = buildToday();
  return load().data.sets.filter((s) => inWindow(s, today));
}

export const upcomingSets = () => liveSets().filter((s) => isUpcoming(s, buildToday()));
export const releasedSets = () =>
  liveSets()
    .filter((s) => !isUpcoming(s, buildToday()))
    .sort((a, b) => (b.releasedOn ?? "").localeCompare(a.releasedOn ?? ""));

export function setBySlug(slug: string): ReleaseSet | undefined {
  return liveSets().find((s) => s.slug === slug);
}
export const archivedSet = (slug: string) => load().archive.sets[slug];
export const archivedProduct = (slug: string) => load().archive.products[slug];
export const allArchivedSets = () => Object.values(load().archive.sets);
export const allArchivedProducts = () => Object.values(load().archive.products);

export const isSetIndexable = (s: ReleaseSet) => setIndexable(s, buildToday());
export const isProductIndexable = (s: ReleaseSet) => productIndexable(s, buildToday());

/** The product pages every engine but Google may list (lib/window.ts): not in the sitemap, sent to Bing by scripts/indexnow-submit.ts. */
export const productPagesNotForGoogle = (): string[] =>
  PRODUCTS_HIDDEN_FROM_GOOGLE ? liveSets().filter(isProductIndexable).flatMap((s) => productPages(s).map((p) => `/${gameOf(s).slug}/${s.slug}/${p.slug}`)) : [];

/** Games with a page: any game that has (or once had) a set here, so a game URL never 404s once it existed. */
export function gamesWithPages(): Game[] {
  const ids = new Set([...load().data.sets.map((s) => s.line), ...allArchivedSets().map((s) => s.line)]);
  return GAMES.filter((g) => ids.has(g.id));
}

export const setsOfGame = (g: Game) => liveSets().filter((s) => s.line === g.id);

export const productPages = (s: ReleaseSet) => s.products.filter(hasProductPage);

export function productBySlug(setSlug: string, slug: string): { set: ReleaseSet; product: ReleaseProduct } | null {
  const set = setBySlug(setSlug);
  const product = set?.products.find((p) => p.slug === slug && hasProductPage(p));
  return set && product ? { set, product } : null;
}

export const gameOf = (s: { line: string }) => gameById(s.line)!;

/** Markets a product is priced in (in stock or on pre-order), US first. */
export function marketsOf(p: ReleaseProduct): Market[] {
  return MARKETS.filter((m) => p.offers.some((o) => o[4] === m && (o[2] & 3) !== 0));
}

/** The cheapest live row in a market (in stock or pre-order), or null. */
export function cheapest(p: ReleaseProduct, m: Market) {
  return p.offers.filter((o) => o[4] === m && (o[2] & 3) !== 0).sort((a, b) => a[1] - b[1])[0] ?? null;
}

/** Months (YYYY-MM-DD dated) that have a month page: any month a live or archived set releases in. */
export function monthDates(): string[] {
  const dates = [...load().data.sets.map((s) => s.releasedOn), ...allArchivedSets().map((s) => s.releasedOn)].filter((d): d is string => !!d);
  return dates;
}

export function setsInMonth(prefix: string): { live: ReleaseSet[]; archived: ReturnType<typeof allArchivedSets> } {
  return {
    live: load().data.sets.filter((s) => s.releasedOn?.startsWith(prefix)),
    archived: allArchivedSets().filter((s) => s.releasedOn?.startsWith(prefix)),
  };
}
