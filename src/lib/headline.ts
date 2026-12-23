import { cheapest } from "./data";
import { MARKETS, type Market, type ReleaseProduct, type ReleaseSet } from "./types";

const ORDER = ["Booster Box", "Elite Trainer Box", "Booster Bundle", "Bundle", "Case", "Booster Box Case", "Deck Display", "Collection", "Starter Deck", "Commander Deck", "Booster Pack"];

/**
 * The product a set is best known by: its booster box, else the first type in ORDER. A set with two boxes is known by the one most
 * sellers price: Star Trek by its play boosters, not its collector boosters, and OP18 by its booster box, not a double pack display.
 */
export function headlineProduct(s: ReleaseSet): ReleaseProduct {
  const type = ORDER.find((t) => s.products.some((p) => p.type === t));
  const [first, ...rest] = type ? s.products.filter((p) => p.type === type) : s.products;
  return rest.reduce((best, p) => (p.offers.length > best.offers.length ? p : best), first);
}

export function fromCents(p: ReleaseProduct): Partial<Record<Market, number>> {
  const out: Partial<Record<Market, number>> = {};
  for (const m of MARKETS) {
    const c = cheapest(p, m);
    if (c) out[m] = c[1];
  }
  return out;
}
