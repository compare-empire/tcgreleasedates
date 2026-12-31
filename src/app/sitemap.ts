import type { MetadataRoute } from "next";
import { buildToday, gameOf, gamesWithPages, isProductIndexable, isSetIndexable, liveSets, productPages, setsInMonth, setsOfGame, monthDates } from "@/lib/data";
import { monthSlug, monthFromSlug } from "@/lib/format";
import { PRODUCTS_HIDDEN_FROM_GOOGLE } from "@/lib/window";
import { SITE } from "@/lib/site";

/** Only indexable pages: live sets with 2+ sellers somewhere, games with live sets, and the current
 *  and coming months. Archived and noindex pages never appear, nor product pages, which are hidden from Google alone (lib/window.ts): scripts/indexnow-submit.ts sends Bing those (tests/sitemap.test.ts). */
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${SITE.url}${p}`;
  const out: MetadataRoute.Sitemap = [{ url: u("/") }, { url: u("/guides/do-tcg-pre-order-prices-drop") }, { url: u("/about") }, { url: u("/contact") }];
  for (const g of gamesWithPages()) if (setsOfGame(g).length) out.push({ url: u(`/${g.slug}`) });
  for (const s of liveSets()) {
    if (!isSetIndexable(s)) continue;
    const base = `/${gameOf(s).slug}/${s.slug}`;
    out.push({ url: u(base) });
    if (!PRODUCTS_HIDDEN_FROM_GOOGLE && isProductIndexable(s)) for (const p of productPages(s)) out.push({ url: u(`${base}/${p.slug}`) });
  }
  const thisMonth = buildToday().slice(0, 7);
  for (const slug of [...new Set(monthDates().map(monthSlug))]) {
    const m = monthFromSlug(slug)!;
    if (m.prefix >= thisMonth && setsInMonth(m.prefix).live.length) out.push({ url: u(`/calendar/${slug}`) });
  }
  return out;
}
