import Link from "next/link";
import type { Metadata } from "next";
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
        Every upcoming sealed release across {games.length} card games, with the cheapest store to pre-order each one in your
        country. {up.length} sets are coming up and {out.length} came out in the last 60 days.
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
      <h2>Browse by game</h2>
      <div className="games" id="games">
        {games.map((g) => (
          <Link key={g.slug} href={`/${g.slug}`} prefetch={false}>
            {g.short} <span className="muted">{setsOfGame(g).length}</span>
          </Link>
        ))}
      </div>
      <h2>Coming soon</h2>
      <Calendar sets={up} today={today} byMonth />
      <h2>Just released</h2>
      <p className="muted">Sets released in the last 60 days, newest first. Pre-order prices often fall once a set is in stock.</p>
      <Calendar sets={out} today={today} />
    </>
  );
}
