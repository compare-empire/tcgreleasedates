import { cheapest } from "./data";
import { MARKETS, type Market, type ReleaseProduct, type ReleaseSet } from "./types";

const ORDER = ["Booster Box", "Elite Trainer Box", "Booster Bundle", "Bundle", "Case", "Booster Box Case", "Deck Display", "Collection", "Starter Deck", "Commander Deck", "Booster Pack"];

/** The product a set is best known by: its booster box, else the first type in ORDER, else its first product. */
export function headlineProduct(s: ReleaseSet): ReleaseProduct {
  for (const t of ORDER) {
    const p = s.products.find((x) => x.type === t);
    if (p) return p;
  }
  return s.products[0];
}

export function fromCents(p: ReleaseProduct): Partial<Record<Market, number>> {
  const out: Partial<Record<Market, number>> = {};
  for (const m of MARKETS) {
    const c = cheapest(p, m);
    if (c) out[m] = c[1];
  }
  return out;
}
