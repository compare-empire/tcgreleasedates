import Link from "next/link";
import type { Metadata } from "next";
import { GameFilter } from "@/components/GameFilter";
import { Subscribe } from "@/components/Subscribe";
import { Calendar } from "@/components/Calendar";
import { FromPrice } from "@/components/PriceTable";
import { fromCents, headlineProduct } from "@/lib/headline";
import { gameOf } from "@/lib/data";
import { longDate } from "@/lib/format";
import { hasProductPage } from "@/lib/window";
import { JsonLd } from "@/components/JsonLd";
import { buildToday, gamesWithPages, releasedSets, setsOfGame, upcomingSets } from "@/lib/data";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "TCG Release Dates 2026–2027 and Pre-Order Prices for Every Card Game" },
  description:
    "Every upcoming trading card game release in one calendar: Pokémon, Magic, One Piece, Riftbound, Lorcana, Yu-Gi-Oh! and more, with the cheapest place to pre-order each booster box today.",
  alternates: { canonical: "/" },
};

export default function Home() {
  const today = buildToday();
  const up = upcomingSets();
  const out = releasedSets();
  const games = gamesWithPages();
  // The four soonest upcoming sets of the biggest games, each with a priced booster box or ETB that has a photo.
  const BIG = ["pkm", "mtg", "op", "rb", "lor", "ygo", "pkj", "gun"];
  const big = up
    .filter((s) => BIG.includes(s.line) && hasProductPage(headlineProduct(s)) && Boolean(headlineProduct(s).image))
    .filter((s, i, all) => all.findIndex((x) => x.line === s.line) === i)
    .slice(0, 4);
  // The filter offers only games with a set on this page, the biggest games first.
  const count = (id: string) => [...up, ...out].filter((s) => s.line === id).length;
  const filterGames = games.filter((g) => count(g.id)).sort((a, b) => (BIG.includes(b.id) ? 100 - BIG.indexOf(b.id) : 0) - (BIG.includes(a.id) ? 100 - BIG.indexOf(a.id) : 0) || count(b.id) - count(a.id)).map((g) => ({ id: g.id, short: g.short }));
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE.name,
          url: SITE.url,
          publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
        }}
      />
      <h1>TCG release dates and pre-order prices</h1>
      <p className="lede">
        {up.length} sets coming up across {games.length} card games, with the cheapest store to pre-order each one in your country.
      </p>
      {big.length ? (
        <>
          <h2>Next big releases</h2>
          <div className="feat">
            {big.map((s) => {
              const head = headlineProduct(s);
              const game = gameOf(s);
              return (
                <Link key={s.slug} href={`/${game.slug}/${s.slug}`} prefetch={false}>
                  {head.image ? <img src={head.image} alt={head.name} width={200} height={200} /> : null}
                  <b>{s.name}</b>
                  <span>
                    {game.short} · {s.releasedOn ? longDate(s.releasedOn) : "Date not announced"}
                  </span>
                  <span className="p">
                    <FromPrice cents={fromCents(head)} />
                  </span>
                </Link>
              );
            })}
          </div>
        </>
      ) : null}
      <h2>Coming soon</h2>
      <GameFilter games={filterGames} />
      <div id="releases">
        <Calendar sets={up} today={today} byMonth />
        <Subscribe feed="/calendar.ics" what="every release date" />
        <h2>Just released</h2>
        <p className="muted">Out in the last 60 days, newest first. Prices often fall once a set is in stock.</p>
        <Calendar sets={out} today={today} limit={8} />
      </div>
      <h2 id="games">Every game</h2>
      <div className="games">
        {games.map((g) => (
          <Link key={g.slug} href={`/${g.slug}`} prefetch={false}>
            {g.short} <span className="muted">{setsOfGame(g).length}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
