// The takeover pop-up's products (components/SiteTakeover.tsx; owner, 2026-12-16: "All sites should have popups"): the window's
// sealed products with a TCGplayer page and photo, most sellers first, as one static file per build (force-static). The browser
// tags each link for the visitor's market (TCGplayer through Impact, eBay a tagged search). No eBay price, never converted.
import { liveSets } from "@/lib/data";
import { PAGE_TYPES, bestMarketSellers, inWindow, todayIso } from "@/lib/window";

export const dynamic = "force-static";

export function GET() {
  const today = todayIso();
  const items = liveSets()
    .filter((s) => inWindow(s, today))
    .flatMap((s) => s.products)
    .filter((p) => p.image && p.tcgUrl && p.type && PAGE_TYPES.has(p.type))
    .sort((a, b) => bestMarketSellers(b) - bestMarketSellers(a) || (b.marketCents ?? 0) - (a.marketCents ?? 0))
    .slice(0, 16)
    .map((p) => ({ id: p.id, name: p.name, image: p.image, tcgUrl: p.tcgUrl, marketCents: p.marketCents }));
  return Response.json({ items });
}
