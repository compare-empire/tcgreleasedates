// Daily: read TCG Prices' published data (Specifxx/tcgcompare data/public, which already unites every Compare Empire
// sister site's store prices by TCGplayer product id) and keep only the release window: upcoming sets and those
// released in the last RELEASED_WINDOW_DAYS. Writes data/releases.json and grows data/archive.json (sets that left the
// window, so their URLs never 404). eBay rows are dropped: this site never shows an eBay price.
//
//   TCGPRICES_DIR=../tcgcompare npx tsx scripts/sync.ts
import fs from "node:fs";
import path from "node:path";
import { gameById } from "../src/lib/games";
import { growArchive, hasProductPage, inWindow, todayIso } from "../src/lib/window";
import type { Archive, Market, OfferRow, ReleaseData, ReleaseProduct, ReleaseSet } from "../src/lib/types";
import { MARKETS } from "../src/lib/types";

const SRC = path.resolve(process.env.TCGPRICES_DIR || "../tcgcompare", "data/public");
const OUT = path.resolve("data");
const today = process.env.TODAY || todayIso();

interface SrcSet { id: number; name: string; code?: string | null; slug: string; releasedOn?: string | null; upcoming?: boolean; line?: string }
interface SrcProduct { id: number; slug: string; name: string; kind: string; setId: number; sealedType?: string | null; image?: string | null; tcgUrl?: string | null; rarity?: string | null }
interface SrcStore { key: string; name: string; base: string; market: string }
type SrcTuple = [string, number, number, string, string?, (number | null)?, string?, string?];
interface SrcEntry { t?: Record<string, { market?: number | null }>; o?: SrcTuple[] }

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

const catalog = readJson<{ generatedAt?: string; sets: SrcSet[]; products: SrcProduct[] }>(path.join(SRC, "catalog.json"));
const storeList = readJson<SrcStore[]>(path.join(SRC, "stores.json"));
const STORE = new Map(storeList.map((s) => [s.key, s]));
const isMarket = (m: unknown): m is Market => typeof m === "string" && (MARKETS as string[]).includes(m);

function decode(t: SrcTuple): OfferRow | null {
  const [source, cents, flags, ref, printing, , mk] = t;
  if (!Number.isFinite(cents) || cents <= 0) return null;
  if (flags & 4) return null; // a stale, last-known price: never shown here
  if ((flags & 3) === 0) return null; // sold out: only rows a visitor can buy now
  if (printing && printing !== "Normal") return null; // sealed only: no foil or special printings
  if (source === "ebay") return null; // never an eBay price
  const store = STORE.get(source);
  if (store) {
    if (!isMarket(store.market)) return null;
    const base = store.base.replace(/\/+$/, "");
    const url = /^https?:\/\//.test(ref) ? ref : `${base}/products/${ref}`;
    return [source, cents, flags & 3, url, store.market];
  }
  if (source === "tcgplayer" && /^https:\/\/www\.tcgplayer\.com\//.test(ref)) return [source, cents, flags & 3, ref, isMarket(mk) ? mk : "US"];
  return null;
}

const bySet = new Map<number, SrcProduct[]>();
for (const p of catalog.products) {
  if (p.kind !== "sealed" || p.rarity) continue;
  const list = bySet.get(p.setId) ?? [];
  list.push(p);
  bySet.set(p.setId, list);
}

const usedStores = new Set<string>();
const sets: ReleaseSet[] = [];
for (const s of catalog.sets) {
  if (!s.line || !gameById(s.line)) continue;
  const info = { upcoming: !!s.upcoming, releasedOn: s.releasedOn ?? null };
  if (!inWindow(info, today)) continue;
  const file = path.join(SRC, "prices", `${s.id}.json`);
  const prices: Record<string, SrcEntry> = fs.existsSync(file) ? readJson(file) : {};
  const products: ReleaseProduct[] = [];
  for (const p of bySet.get(s.id) ?? []) {
    const e = prices[String(p.id)];
    const offers = (e?.o ?? []).map(decode).filter((o): o is OfferRow => !!o);
    if (!offers.length) continue;
    offers.sort((a, b) => a[4].localeCompare(b[4]) || a[1] - b[1]);
    for (const o of offers) if (o[0] !== "tcgplayer") usedStores.add(o[0]);
    const market = e?.t?.Normal?.market;
    products.push({
      id: p.id,
      slug: p.slug,
      name: p.name,
      type: p.sealedType ?? null,
      image: p.image ?? null,
      tcgUrl: p.tcgUrl ?? null,
      marketCents: typeof market === "number" && market > 0 ? market : null,
      offers,
    });
  }
  if (!products.length) continue;
  products.sort((a, b) => Number(hasProductPage(b)) - Number(hasProductPage(a)) || a.name.localeCompare(b.name));
  sets.push({ id: s.id, slug: s.slug, name: s.name, code: s.code ?? null, line: s.line, ...info, products });
}
sets.sort((a, b) => (a.releasedOn ?? "9999").localeCompare(b.releasedOn ?? "9999") || a.name.localeCompare(b.name));

const stores: ReleaseData["stores"] = {};
for (const k of [...usedStores].sort()) {
  const s = STORE.get(k)!;
  stores[k] = { name: s.name, market: s.market as Market };
}

const data: ReleaseData = { generatedAt: new Date().toISOString(), sourceGeneratedAt: catalog.generatedAt ?? null, stores, sets };

// The archive: every set and product page this site ever had that is no longer live. Never shrinks.
const archiveFile = path.join(OUT, "archive.json");
const archive: Archive = fs.existsSync(archiveFile) ? readJson(archiveFile) : { sets: {}, products: {} };
const prevFile = path.join(OUT, "releases.json");
const prev: ReleaseData | null = fs.existsSync(prevFile) ? readJson(prevFile) : null;
const nextArchive = growArchive(archive, prev?.sets ?? [], sets);

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(prevFile, JSON.stringify(data) + "\n");
fs.writeFileSync(archiveFile, JSON.stringify(nextArchive, null, 1) + "\n");
const pages = sets.reduce((n, s) => n + s.products.filter(hasProductPage).length, 0);
console.log(`[sync] ${sets.length} sets, ${sets.reduce((n, s) => n + s.products.length, 0)} products, ${pages} product pages, ${Object.keys(stores).length} stores, ${Object.keys(nextArchive.sets).length} sets and ${Object.keys(nextArchive.products).length} product pages archived (today ${today})`);
