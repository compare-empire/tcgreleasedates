import { test } from "node:test";
import assert from "node:assert/strict";
import sitemap from "../src/app/sitemap";
import { allArchivedProducts, allArchivedSets, gameOf, isProductIndexable, isSetIndexable, liveSets, productPages } from "../src/lib/data";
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

test("the sitemap lists a product page only when its game has no site of ours (2026-12-20)", () => {
  const urls = new Set(sitemap().map((e) => e.url.replace(SITE.url, "")));
  for (const s of liveSets()) {
    for (const p of productPages(s)) assert.equal(urls.has(`/${gameOf(s).slug}/${s.slug}/${p.slug}`), isProductIndexable(s), p.slug);
  }
});
