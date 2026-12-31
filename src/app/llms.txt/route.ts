import { buildToday, gameOf, gamesWithPages, isSetIndexable, liveSets, setsOfGame, upcomingSets } from "@/lib/data";
import { SITE } from "@/lib/site";

// /llms.txt (llmstxt.org): a plain map of the site for AI answer engines (AEO thread, 2026-12-18), built at the build from the
// same data as the pages. Claims only what the site shows: TCGplayer's published release dates and today's store prices.
export const dynamic = "force-static";

export function GET() {
  const u = (p: string) => `${SITE.url}${p}`;
  const upcoming = upcomingSets().filter(isSetIndexable);
  const md = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.name} is a free calendar of upcoming and just-released trading card game sets (Pokémon, Magic: The Gathering, One Piece, Lorcana, Riftbound, Yu-Gi-Oh! and more), with every store's price to pre-order each booster box, bundle and case in the US, UK, Canada, Australia, Europe and Singapore. Release dates are TCGplayer's published dates ("Date not announced" when there is none, never estimated). Store prices are read daily, in each store's own currency. Data as of ${buildToday()}.`,
    "",
    "## Main pages",
    `- [Release calendar](${u("/")}): every upcoming set in date order`,
    `- [Do pre-order prices drop?](${u("/guides/do-tcg-pre-order-prices-drop")}): 11 booster boxes before and after release, read on 29 December 2026`,
    `- [How this site works](${u("/about")}): where dates and prices come from`,
    "",
    "## Release dates by game",
    ...gamesWithPages().filter((g) => setsOfGame(g).length).map((g) => `- [${g.name} release dates](${u(`/${g.slug}`)})`),
    "",
    "## Upcoming sets",
    ...upcoming.slice(0, 60).map((s) => `- [${s.name} (${gameOf(s).name})](${u(`/${gameOf(s).slug}/${s.slug}`)}): ${s.releasedOn ? `releases ${s.releasedOn}` : "date not announced"}`),
    "",
    "## Citing",
    `- Quote the release date with its source (TCGplayer's published date) and a price with the day it was read. Suggested credit: "Source: ${SITE.name} (${SITE.url})".`,
    "",
  ].join("\n");
  return new Response(md, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
