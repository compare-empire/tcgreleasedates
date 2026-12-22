// TCGplayer lists a photo for some products before it has one (mostly cases of a set still on pre-order), and that address answers
// 403: a broken picture on our pages. After the daily sync this asks for each photo once and takes the missing ones out of the data,
// so no page and no visitor has to. Only TCGplayer's own image host is asked, never a store.
//
//   npx tsx scripts/check-photos.ts
import fs from "node:fs";
import type { ReleaseData } from "../src/lib/types";

const FILE = "data/releases.json";

/** The photos that are certainly missing. A slow or odd answer keeps the photo; if a third are refused, it is us being refused. */
export async function missingPhotos(urls: string[], status: (url: string) => Promise<number>): Promise<Set<string>> {
  const missing = new Set<string>();
  const queue = [...new Set(urls)];
  const total = queue.length;
  const worker = async () => {
    for (let url = queue.pop(); url; url = queue.pop()) {
      const code = await status(url).catch(() => 0);
      if (code === 403 || code === 404 || code === 410) missing.add(url);
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  return missing.size > total / 3 ? new Set() : missing;
}

async function fetchStatus(url: string): Promise<number> {
  const r = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  await r.body?.cancel();
  return r.status;
}

async function main(): Promise<void> {
  const data = JSON.parse(fs.readFileSync(FILE, "utf8")) as ReleaseData;
  const products = data.sets.flatMap((s) => s.products);
  const missing = await missingPhotos(products.flatMap((p) => (p.image ? [p.image] : [])), fetchStatus);
  for (const p of products) if (p.image && missing.has(p.image)) p.image = null;
  if (missing.size) fs.writeFileSync(FILE, JSON.stringify(data) + "\n");
  console.log(`[photos] ${missing.size} of ${products.length} products: TCGplayer has no photo yet${missing.size ? ` (${[...missing].map((u) => /product\/(\d+)/.exec(u)?.[1]).join(", ")})` : ""}`);
}

if (process.argv[1]?.endsWith("check-photos.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
