import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Subscribe } from "@/components/Subscribe";
import { Calendar } from "@/components/Calendar";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { allArchivedSets, buildToday, gamesWithPages, setsOfGame } from "@/lib/data";
import { gameBySlug } from "@/lib/games";
import { isUpcoming } from "@/lib/window";
import { longDate } from "@/lib/format";
import { SITE } from "@/lib/site";
import { RegionLine } from "@/components/RegionLine";

export const dynamicParams = false;
export function generateStaticParams() {
  return gamesWithPages().map((g) => ({ game: g.slug }));
}

export function generateMetadata({ params }: { params: { game: string } }): Metadata {
  const g = gameBySlug(params.game);
  if (!g) return {};
  const live = setsOfGame(g);
  const next = live.find((s) => isUpcoming(s, buildToday()) && s.releasedOn);
  return {
    title: `${g.name} Release Dates and Pre-Orders`,
    description: next
      ? `The next ${g.name} release is ${next.name} on ${longDate(next.releasedOn!)}. Every upcoming ${g.short} set, with every store's pre-order price for each one.`
      : `Upcoming and recent ${g.name} releases, with every store's price for each one.`,
    alternates: { canonical: `/${g.slug}` },
    robots: live.length ? undefined : { index: false, follow: true },
  };
}

export default function GamePage({ params }: { params: { game: string } }) {
  const g = gameBySlug(params.game);
  if (!g) notFound();
  const today = buildToday();
  const live = setsOfGame(g);
  const up = live.filter((s) => isUpcoming(s, today));
  const out = live.filter((s) => !isUpcoming(s, today)).reverse();
  const past = allArchivedSets()
    .filter((s) => s.line === g.id)
    .sort((a, b) => (b.releasedOn ?? "").localeCompare(a.releasedOn ?? ""));
  return (
    <>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", url: SITE.url },
          { name: g.name, url: `${SITE.url}/${g.slug}` },
        ])}
      />
      <div className="crumbs">
        <Link href="/" prefetch={false}>
          Home
        </Link>{" "}
        › {g.name}
      </div>
      <h1>{g.name} release dates and pre-orders</h1>
      <p className="lede">
        {up.length
          ? `${up.length} ${g.short} ${up.length === 1 ? "release is" : "releases are"} coming up. Each one links to every store that has it on pre-order, cheapest first.`
          : `No new ${g.short} set is announced with a date yet. Recent releases are below.`}
      </p>
      <RegionLine />
      {up.length ? (
        <>
          <h2>Upcoming {g.short} releases</h2>
          <Calendar sets={up} today={today} showGame={false} />
          <Subscribe feed={`/${g.slug}/calendar.ics`} what={`${g.short} release dates`} />
        </>
      ) : null}
      {out.length ? (
        <>
          <h2>Recently released</h2>
          <Calendar sets={out} today={today} showGame={false} limit={8} />
        </>
      ) : null}
      {past.length ? (
        <>
          <h2>Earlier releases</h2>
          <ul className="plainlist">
            {past.map((s) => (
              <li key={s.slug}>
                <Link href={`/${g.slug}/${s.slug}`} prefetch={false}>
                  {s.name}
                </Link>{" "}
                <span className="muted">{s.releasedOn ? longDate(s.releasedOn) : ""}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </>
  );
}
