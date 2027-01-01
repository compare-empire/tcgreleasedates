import { DayBar } from "@/components/plans/DayBar";
import Link from "next/link";
import type { CSSProperties } from "react";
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
import { RegionStrip } from "@/components/RegionStrip";

export const metadata: Metadata = {
  title: { absolute: "TCG Release Dates 2026–2027 and Pre-Order Prices for Every Card Game" },
  description:
    "Every upcoming trading card game release in one calendar: Pokémon, Magic, One Piece, Riftbound, Lorcana, Yu-Gi-Oh! and more, with every store's pre-order price for each booster box today.",
  alternates: { canonical: "/" },
};

export default function Home() {
  const today = buildToday();
  const up = upcomingSets();
  const out = releasedSets();
  const games = gamesWithPages();
  const BIG = ["pkm", "mtg", "op", "rb", "lor", "ygo", "pkj", "gun"];
  // The hand: the soonest upcoming set of each of the biggest games, each with a priced booster box or ETB that has a photo; with
  // fewer than five games, their next sets make it up. In date order, and an odd number so it has a middle.
  const priced = up.filter((s) => BIG.includes(s.line) && hasProductPage(headlineProduct(s)) && Boolean(headlineProduct(s).image));
  const first = priced.filter((s, i) => priced.findIndex((x) => x.line === s.line) === i);
  const big = [...first, ...priced.filter((s) => !first.includes(s))].slice(0, 5);
  const hand = priced.filter((s) => big.includes(s)).slice(0, big.length >= 5 ? 5 : big.length >= 3 ? 3 : 0);
  const ways = BIG.flatMap((id) => games.filter((g) => g.id === id)).slice(0, 6);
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
      {/* One full screen (owner, 2026-12-25; DECISIONS.md): the words, the next big release of up to five games as a hand of cards
          that opens as you scroll, and the big games. The light and the motion are globals.css `show:start`. */}
      <section className="hero-full">
        <div className="show-stage" aria-hidden="true">
          <div className="show-beam" />
          <div className="show-table" />
        </div>
        <div className="hero-in">
          <h1 className="hero-h1">
            TCG release dates and <span className="show-ink">pre-order prices</span>
          </h1>
          <p className="hero-sub">
            {up.length} sets coming up across {games.length} card games, with every store&apos;s pre-order price for each one in your country.
          </p>
          {/* The region row, phones only (owner, 2027-01-01): one line under the search, globals.css `region-strip`. */}
          <RegionStrip />
          <p className="hero-cta">
            <a className="btn" href="#coming">
              See what is coming
            </a>
          </p>
        </div>
        {hand.length ? (
          <>
            <h2>Next big releases</h2>
            <ul role="list" className="show-hand">
              {hand.map((s, n) => {
                const head = headlineProduct(s);
                const game = gameOf(s);
                const mid = (hand.length - 1) / 2;
                return (
                  <li key={s.slug} style={{ "--i": n - mid, "--a": Math.abs(n - mid) } as CSSProperties}>
                    <Link href={`/${game.slug}/${s.slug}`} prefetch={false} className="show-card">
                      <img src={head.image!} alt={head.name} width={240} height={240} decoding="async" />
                      <span className="show-name">{s.name}</span>
                      <span className="show-when">
                        {game.short} · {s.releasedOn ? longDate(s.releasedOn) : "Date not announced"}
                      </span>
                      <span className="show-price">
                        <FromPrice cents={fromCents(head)} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}
        <nav className="ways" aria-label="Biggest games" style={{ "--n": ways.length } as CSSProperties}>
          {ways.map((g) => {
            const n = setsOfGame(g).length;
            return (
              <Link key={g.slug} href={`/${g.slug}`} prefetch={false} className="way">
                {g.short}
                <span className="way-line">
                  {n} {n === 1 ? "set" : "sets"}
                </span>
              </Link>
            );
          })}
        </nav>
      </section>
      <div className="home-flow">
      {/* A free day of Premium for coming back (owner, 2026-12-30; components/plans/DayBar.tsx): one slim row, as tall in every state. */}
      <DayBar place="home" className="pl-daily-home pl-daily-gap" />
      <h2 id="coming">Coming soon</h2>
      <GameFilter games={filterGames} />
      <div id="releases">
        <Calendar sets={up} today={today} byMonth />
        <Subscribe feed="/calendar.ics" what="every release date" />
        <h2>Just released</h2>
        <p className="muted">Out in the last 60 days, newest first. Prices often fall once a set is in stock: <Link href="/guides/do-tcg-pre-order-prices-drop" prefetch={false}>see how far 11 new boxes dropped</Link>.</p>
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
      </div>
    </>
  );
}
