export type Market = "US" | "UK" | "CA" | "AU" | "EU" | "SG";
export const MARKETS: Market[] = ["US", "UK", "CA", "AU", "EU", "SG"];
export const CURRENCY: Record<Market, string> = { US: "USD", UK: "GBP", CA: "CAD", AU: "AUD", EU: "EUR", SG: "SGD" };
export const MARKET_LABEL: Record<Market, string> = {
  US: "United States",
  UK: "United Kingdom",
  CA: "Canada",
  AU: "Australia",
  EU: "Europe",
  SG: "Singapore",
};

/** One price row: [source, cents, flags, url, market]. flags: 1 in stock, 2 pre-order. Never an eBay price. */
export type OfferRow = [string, number, number, string, Market];

export interface ReleaseProduct {
  id: number;
  slug: string;
  name: string;
  type: string | null;
  image: string | null;
  tcgUrl: string | null;
  /** TCGplayer's market price, US cents, when TCGplayer has one. */
  marketCents: number | null;
  offers: OfferRow[];
}

export interface ReleaseSet {
  id: number;
  slug: string;
  name: string;
  code: string | null;
  line: string;
  /** TCGplayer's published release date (YYYY-MM-DD), or null when none is announced. */
  releasedOn: string | null;
  upcoming: boolean;
  products: ReleaseProduct[];
}

export interface ReleaseData {
  generatedAt: string;
  sourceGeneratedAt: string | null;
  stores: Record<string, { name: string; market: Market }>;
  sets: ReleaseSet[];
}

/** A set that has left the release window: kept so its URLs never 404 (noindex, out of the sitemap). */
export interface ArchivedSet {
  id: number;
  slug: string;
  name: string;
  line: string;
  releasedOn: string | null;
}

/** A product page whose product dropped below two sellers or left with its set: its URL keeps working (noindex). */
export interface ArchivedProduct {
  slug: string;
  name: string;
  type: string | null;
  setSlug: string;
  setName: string;
  line: string;
}

export interface Archive {
  sets: Record<string, ArchivedSet>;
  products: Record<string, ArchivedProduct>;
}
