import { ReleaseShare } from "@/components/ReleaseShare";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { FromPrice, PriceTable } from "@/components/PriceTable";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { allArchivedSets, archivedSet, buildToday, gameOf, isSetIndexable, liveSets, marketsOf, setBySlug } from "@/lib/data";
import { gameBySlug } from "@/lib/games";
import { fromCents, headlineProduct } from "@/lib/headline";
import { daysFrom, hasProductPage, isUpcoming } from "@/lib/window";
import { longDate, plural } from "@/lib/format";
import { MARKET_LABEL, type ReleaseSet } from "@/lib/types";
import { SITE } from "@/lib/site";
import { sealedTier } from "@/lib/sealed-rank";
import { RegionLine } from "@/components/RegionLine";

export const dynamicParams = false;
export function generateStaticParams() {
  return [
    ...liveSets().map((s) => ({ game: gameOf(s).slug, set: s.slug })),
    ...allArchivedSets().map((s) => ({ game: gameOf(s).slug, set: s.slug })),
  ];
}

function sellers(s: ReleaseSet): number {
  return new Set(s.products.flatMap((p) => p.offers.filter((o) => (o[2] & 3) !== 0).map((o) => o[0]))).size;
}

export function generateMetadata({ params }: { params: { game: string; set: string } }): Metadata {
  const g = gameBySlug(params.game);
  const s = setBySlug(params.set);
  const path = `/${params.game}/${params.set}`;
  if (!g) return {};
  if (!s) {
    const a = archivedSet(params.set);
    return a ? { title: `${a.name} (${g.short})`, robots: { index: false, follow: true }, alternates: { canonical: path } } : {};
  }
  const up = isUpcoming(s, buildToday());
  const head = headlineProduct(s);
  const date = s.releasedOn ? longDate(s.releasedOn) : null;
  return {
    title: up ? `${s.name} Release Date and Pre-Order Prices (${g.short})` : `${s.name} Release Date and Where to Buy (${g.short})`,
    description: `${g.name} ${s.name} ${up ? "releases" : "released"} ${date ? `on ${date}` : "on a date not yet announced"}. Compare ${
      up ? "pre-order" : ""
    } prices for the ${(head.type ?? "sealed product").toLowerCase()} and ${plural(s.products.length, "product")} from ${sellers(s)} sellers.`.replace(/\s+/g, " "),
    alternates: { canonical: path },
    robots: isSetIndexable(s) ? undefined : { index: false, follow: true },
  };
}

export default function SetPage({ params }: { params: { game: string; set: string } }) {
  const g = gameBySlug(params.game);
  if (!g) notFound();
  const s = setBySlug(params.set);
  if (!s) {
    const a = archivedSet(params.set);
    if (!a || a.line !== g.id) notFound();
    return (
      <>
        <div className="crumbs">
          <Link href="/" prefetch={false}>
            Home
          </Link>{" "}
          › <Link href={`/${g.slug}`} prefetch={false}>{g.name}</Link> › {a.name}
        </div>
        <h1>{a.name}</h1>
        <p className="lede">
          {g.name} {a.name} {a.releasedOn ? `was released on ${longDate(a.releasedOn)}` : "has been released"}. It has left our release
          calendar, which follows sets until 60 days after release.
        </p>
        <p>
          <Link href={`/${g.slug}`} prefetch={false}>
            See the upcoming {g.short} releases
          </Link>
        </p>
      </>
    );
  }
  if (gameOf(s).id !== g.id) notFound();
  const today = buildToday();
  const up = isUpcoming(s, today);
  const days = s.releasedOn ? daysFrom(today, s.releasedOn) : null;
  const head = headlineProduct(s);
  const markets = [...new Set(s.products.flatMap(marketsOf))];
  const path = `/${g.slug}/${s.slug}`;
  // Boxes and cases (owner, 2026-12-18): the case and the box lead the set's product list; everything else keeps the sync's order.
  const lift = (t: string | null) => Math.min(2, sealedTier(t ?? ""));
  const ordered = [...s.products].sort((a, b) => lift(a.type) - lift(b.type));
  return (
    <>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", url: SITE.url },
          { name: g.name, url: `${SITE.url}/${g.slug}` },
          { name: s.name, url: `${SITE.url}${path}` },
        ])}
      />
      <div className="crumbs">
        <Link href="/" prefetch={false}>
          Home
        </Link>{" "}
        › <Link href={`/${g.slug}`} prefetch={false}>{g.name}</Link> › {s.name}
      </div>
      <h1>{up ? `${s.name} release date and pre-order prices` : `${s.name} release date and where to buy`}</h1>
      <p className="lede">
        {g.name} {s.name}
        {s.code ? ` (${s.code})` : ""} {up ? "releases" : "was released"} {s.releasedOn ? `on ${longDate(s.releasedOn)}` : "on a date not announced yet"}.{" "}
        {sellers(s)} {sellers(s) === 1 ? "seller" : "sellers"} in {markets.length === 1 ? MARKET_LABEL[markets[0]] : `${markets.length} countries`} list its {plural(s.products.length, "product")}
        {up ? " on pre-order" : ""}.
      </p>
      <RegionLine />
      <dl className="facts">
        <div>
          <dt>Release date</dt>
          <dd>{s.releasedOn ? longDate(s.releasedOn) : "Not announced"}</dd>
        </div>
        <div>
          <dt>{up ? "Days to go" : "Released"}</dt>
          <dd>{days == null ? "–" : up ? days : days === 0 ? "Today" : `${-days} days ago`}</dd>
        </div>
        <div>
          <dt>{head.type ?? "Sealed"}</dt>
          <dd>
            <FromPrice cents={fromCents(head)} />
          </dd>
        </div>
        <div>
          <dt>Sellers</dt>
          <dd>{sellers(s)}</dd>
        </div>
      </dl>
      <ReleaseShare name={s.name} path={path} day={up ? s.releasedOn : null} />
      <p className="note">
        The release date is the one TCGplayer lists for this set. Stores sometimes ship pre-orders a few days before or after it.
      </p>

      <h2>{up ? `Where to pre-order ${s.name}` : `Where to buy ${s.name}`}</h2>
      {ordered.map((p) => (
        <section className="prod" key={p.slug} id={p.slug}>
          {p.image ? <img src={p.image} alt={p.name} width={120} height={120} loading="lazy" /> : <div />}
          <div>
            <h3>
              {hasProductPage(p) ? (
                <Link href={`${path}/${p.slug}`} prefetch={false}>
                  {p.name}
                </Link>
              ) : (
                p.name
              )}
            </h3>
            <div className="muted">
              {p.type ?? "Sealed product"} · <FromPrice cents={fromCents(p)} />
            </div>
            <PriceTable product={p} ebayQuery={`${g.ebay} ${s.name} ${p.type ?? ""}`.trim()} placement="set" limit={4} moreHref={hasProductPage(p) ? `${path}/${p.slug}` : undefined} />
          </div>
        </section>
      ))}

      <h2>Questions</h2>
      <dl className="faq">
        <dt>When does {s.name} come out?</dt>
        <dd>
          {s.releasedOn
            ? `${s.name} ${up ? "releases" : "was released"} on ${longDate(s.releasedOn)}, the date TCGplayer lists for it.`
            : `No release date is announced yet. This page shows it as soon as TCGplayer lists one.`}
        </dd>
        <dt>Where is the {(head.type ?? "product").toLowerCase()} cheapest?</dt>
        <dd>
          The price table above lists every store we found{up ? " taking pre-orders" : ""}, cheapest first, for the country chosen at the top of
          the page. Prices are in each store&apos;s own currency and exclude shipping.
        </dd>
        <dt>What products are in this release?</dt>
        <dd>{[...new Set(s.products.map((p) => p.type ?? "Other sealed product"))].join(", ")}.</dd>
      </dl>
      <p>
        <Link href={`/${g.slug}`} prefetch={false}>
          More {g.short} release dates
        </Link>
      </p>
    </>
  );
}
