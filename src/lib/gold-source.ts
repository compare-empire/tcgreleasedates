// What the Gold tools read on THIS site (lib/gold-file.ts): every product in data/releases.json, each store's row today, and how a
// product is linked. A pre-order is a price for a box nobody can have yet, so only stock counts. Server-only.
import { gameOf, liveSets, storeName } from "./data";
import type { GoldProduct } from "./gold-file";
import { CURRENCY, MARKETS, type Market } from "./types";
import { hasProductPage } from "./window";

export type GoldMarket = Market;
export interface GoldOffer {
  source: string;
  market: GoldMarket;
  cents: number;
  inStock: boolean;
}
export const GOLD_MARKETS: readonly GoldMarket[] = MARKETS;
export const GOLD_CURRENCY = CURRENCY;
/** A single pack is not what the tools are for. */
export const GOLD_KIND_MIN = 1000;
const hrefOf = new Map<string, string>();
export const GOLD_HREF = (id: string) => hrefOf.get(id) ?? "/";
export const goldStoreName = (key: string) => storeName(key);

export function goldProducts(): GoldProduct[] {
  return liveSets().flatMap((s) => {
    const set = `/${gameOf(s).slug}/${s.slug}`;
    return s.products.map((p) => {
      hrefOf.set(String(p.id), hasProductPage(p) ? `${set}/${p.slug}` : set);
      return {
        id: String(p.id),
        name: p.name,
        image: p.image,
        set: s.name,
        offers: p.offers.map(([source, cents, flags, , market]) => ({ source, market, cents, inStock: (flags & 3) === 1 })),
      };
    });
  });
}
