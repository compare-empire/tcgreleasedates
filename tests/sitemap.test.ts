import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sitemap from "../src/app/sitemap";
import { allArchivedProducts, allArchivedSets, gameOf, isProductIndexable, isSetIndexable, liveSets, productPages, productPagesNotForGoogle } from "../src/lib/data";
import { PRODUCTS_HIDDEN_FROM_GOOGLE } from "../src/lib/window";
import { SITE } from "../src/lib/site";

test("the sitemap lists only indexable pages and no archived URL", () => {
  const urls = new Set(sitemap().map((e) => e.url.replace(SITE.url, "")));
  for (const s of liveSets()) {
    const listed = [...urls].some((u) => u.endsWith(`/${s.slug}`));
    assert.equal(listed, isSetIndexable(s), s.slug);
  }
  for (const a of allArchivedSets()) assert.ok(![...urls].some((u) => u.endsWith(`/${a.slug}`)), a.slug);
  for (const a of allArchivedProducts()) assert.ok(![...urls].some((u) => u.endsWith(`/${a.slug}`)), a.slug);
  assert.equal(urls.size, sitemap().length, "no duplicates");
});

test("no product page is on Google's list; the ones other engines may list go to Bing instead (2026-12-28)", () => {
  assert.equal(PRODUCTS_HIDDEN_FROM_GOOGLE, true);
  const urls = new Set(sitemap().map((e) => e.url.replace(SITE.url, "")));
  const bing = new Set(productPagesNotForGoogle());
  for (const s of liveSets()) {
    for (const p of productPages(s)) {
      const path = `/${gameOf(s).slug}/${s.slug}/${p.slug}`;
      assert.ok(!urls.has(path), path);
      assert.equal(bing.has(path), isProductIndexable(s), path);
    }
  }
  assert.match(readFileSync("src/app/[game]/[set]/[product]/page.tsx", "utf8"), /googleBot: \{ index: false, follow: true \}/);
  assert.match(readFileSync("scripts/indexnow-submit.ts", "utf8"), /productPagesNotForGoogle\(\)/);
});
