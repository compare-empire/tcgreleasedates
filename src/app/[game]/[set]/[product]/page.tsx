import { PremiumLine } from "@/components/plans/PremiumLine";
import { ReleaseShare } from "@/components/ReleaseShare";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { FromPrice, PriceTable } from "@/components/PriceTable";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { allArchivedProducts, archivedProduct, buildToday, gameOf, isProductIndexable, liveSets, productBySlug, productPages, storeName } from "@/lib/data";
import { gameBySlug } from "@/lib/games";
import { fromCents } from "@/lib/headline";
import { PRODUCTS_HIDDEN_FROM_GOOGLE, daysFrom, isUpcoming, sellersIn } from "@/lib/window";
import { longDate, money, photoAt } from "@/lib/format";
import type { ReleaseProduct } from "@/lib/types";
import { SITE } from "@/lib/site";
import { RegionLine } from "@/components/RegionLine";

export const dynamicParams = false;
export function generateStaticParams() {
  return [
    ...liveSets().flatMap((s) => productPages(s).map((p) => ({ game: gameOf(s).slug, set: s.slug, product: p.slug }))),
    ...allArchivedProducts().map((p) => ({ game: gameOf(p).slug, set: p.setSlug, product: p.slug })),
  ];
}

export function generateMetadata({ params }: { params: { game: string; set: string; product: string } }): Metadata {
  const g = gameBySlug(params.game);
  const path = `/${params.game}/${params.set}/${params.product}`;
  if (!g) return {};
  const hit = productBySlug(params.set, params.product);
  if (!hit) {
    const a = archivedProduct(params.product);
    return a ? { title: a.name, robots: { index: false, follow: true }, alternates: { canonical: path } } : {};
  }
  const { set: s, product: p } = hit;
  const up = isUpcoming(s, buildToday());
  const us = p.offers.filter((o) => o[4] === "US" && (o[2] & 3) !== 0).sort((a, b) => a[1] - b[1]);
  const photo = p.image ? photoAt(p.image, "in_1000x1000") : null;
  return {
    title: up ? `${p.name} Pre-Order: Cheapest Price Now` : `${p.name}: Cheapest Price in Stock`,
    description: `${p.name} ${up ? "releases" : "released"} ${s.releasedOn ? `on ${longDate(s.releasedOn)}` : "soon"}.${
      us.length ? ` From ${money(us[0][1], "US")} in the US across ${sellersIn(p, "US")} sellers.` : ""
    } Compare every store${up ? " taking pre-orders" : ""}, cheapest first.`,
    alternates: { canonical: path },
    // "none" is Google's own word for noindex, nofollow, and it is written that way on purpose (2027-01-01): Brave, whose search answers for
    // Claude, finds pages through its browser and drops any page whose <head> holds the letters "noindex", whoever they are addressed to
    // (brave/web-discovery-project, "no-index check"). So never spell it out here. DECISIONS.md, 2027-01-01.
    // Open to every engine but Google (lib/window.ts PRODUCTS_HIDDEN_FROM_GOOGLE); a game with its own site of ours, to none.
    robots: !isProductIndexable(s) ? { index: false, follow: true } : PRODUCTS_HIDDEN_FROM_GOOGLE ? { index: true, follow: true, googleBot: "none" } : undefined,
    // A link shows the product itself, TCGplayer's own photo; without one the page keeps its set's picture (opengraph-image.tsx).
    ...(photo ? { openGraph: { siteName: SITE.name, type: "website", locale: "en", url: path, images: [{ url: photo, alt: p.name }] }, twitter: { card: "summary_large_image", images: [photo] } } : {}),
  };
}

function productJsonLd(p: ReleaseProduct, url: string, upcoming: boolean) {
  const us = p.offers.filter((o) => o[4] === "US" && (o[2] & 3) !== 0);
  const out: Record<string, unknown> = { "@context": "https://schema.org", "@type": "Product", name: p.name, url, ...(p.image ? { image: p.image } : {}) };
  if (us.length) {
    const cents = us.map((o) => o[1]);
    out.offers = {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: (Math.min(...cents) / 100).toFixed(2),
      highPrice: (Math.max(...cents) / 100).toFixed(2),
      offerCount: us.length,
      availability: upcoming ? "https://schema.org/PreOrder" : "https://schema.org/InStock",
    };
  }
  return out;
}

export default function ProductPage({ params }: { params: { game: string; set: string; product: string } }) {
  const g = gameBySlug(params.game);
  if (!g) notFound();
  const hit = productBySlug(params.set, params.product);
  if (!hit) {
    const a = archivedProduct(params.product);
    if (!a || a.setSlug !== params.set || a.line !== g.id) notFound();
    return (
      <>
        <div className="crumbs">
          <Link href="/" prefetch={false}>Home</Link> › <Link href={`/${g.slug}`} prefetch={false}>{g.name}</Link> ›{" "}
          <Link href={`/${g.slug}/${a.setSlug}`} prefetch={false}>{a.setName}</Link> › {a.name}
        </div>
        <h1>{a.name}</h1>
        <p className="lede">Fewer than two stores list this product now, so we no longer compare its price.</p>
        <p>
          <Link href={`/${g.slug}/${a.setSlug}`} prefetch={false}>{a.setName}</Link> ·{" "}
          <Link href={`/${g.slug}`} prefetch={false}>Upcoming {g.short} releases</Link>
        </p>
      </>
    );
  }
  const { set: s, product: p } = hit;
  if (gameOf(s).id !== g.id) notFound();
  const today = buildToday();
  const up = isUpcoming(s, today);
  const days = s.releasedOn ? daysFrom(today, s.releasedOn) : null;
  const setPath = `/${g.slug}/${s.slug}`;
  const path = `${setPath}/${p.slug}`;
  const others = productPages(s).filter((x) => x.slug !== p.slug);
  // GEO (Bill, 18 Dec 2026: "set up for GEO properly"): one quotable sentence under the h1 (the lowest open US price, how many
  // sellers have it and the day the data was built; never one store's name (owner, 2026-12-30), never an eBay price) and the questions the page answers,
  // shown as <details> and sent as FAQPage. No open US row, no sentence.
  const usOpen = p.offers.filter((o) => o[4] === "US" && (o[2] & 3) !== 0).sort((a, b) => a[1] - b[1]);
  const usBest = usOpen[0] ?? null;
  const usSellerCount = new Set(usOpen.map((o) => o[0])).size;
  const answer = usBest
    ? `${p.name} ${up ? "pre-orders cost" : "costs"} from ${money(usBest[1], "US")} in the United States (checked ${longDate(today)}), with ${usSellerCount} ${usSellerCount === 1 ? "seller" : "sellers"} ${up ? "taking pre-orders" : "in stock"}. Every seller's price is in the table on this page.`
    : null;
  const faq: { q: string; a: string }[] = [
    {
      q: `When ${up ? "does" : "did"} ${p.name} release?`,
      a: s.releasedOn
        ? `${up ? "It releases" : "It released"} on ${longDate(s.releasedOn)}, the date TCGplayer publishes for ${s.name}. A store's pre-order can ship a few days either side of it.`
        : `No release date has been announced yet. We show TCGplayer's published date as soon as there is one, and never estimate it.`,
    },
    ...(answer ? [{ q: `How much ${up ? "is" : "does"} ${p.name} ${up ? "to pre-order" : "cost"} right now?`, a: answer }] : []),
    { q: "Do these prices include shipping?", a: "No. Each price is the store's own item price in its own currency, before shipping. We never convert currencies and never show an eBay price." },
  ];
  return (
    <>
      <JsonLd data={productJsonLd(p, `${SITE.url}${path}`, up)} />
      <JsonLd
        data={breadcrumbs([
          { name: "Home", url: SITE.url },
          { name: g.name, url: `${SITE.url}/${g.slug}` },
          { name: s.name, url: `${SITE.url}${setPath}` },
          { name: p.name, url: `${SITE.url}${path}` },
        ])}
      />
      <div className="crumbs">
        <Link href="/" prefetch={false}>Home</Link> › <Link href={`/${g.slug}`} prefetch={false}>{g.name}</Link> ›{" "}
        <Link href={setPath} prefetch={false}>{s.name}</Link> › {p.type ?? "Product"}
      </div>
      {/* The quick view's order (owner, 2026-12-30): photo and name on the left, the price rows on the right, no "lowest price" box.
          No live eBay or TCGplayer listings and no price history here: this site holds none, so those blocks are not drawn. */}
      <div className="item" data-item-page="">
        <div className="item-head" data-item="head">
          {p.image ? <img src={p.image} alt={p.name} width={320} height={320} /> : null}
          <div>
            <h1>{up ? `${p.name} pre-order: cheapest price` : `${p.name}: cheapest price in stock`}</h1>
            <p className="muted">
              {up ? "Releases" : "Released"} {s.releasedOn ? longDate(s.releasedOn) : "on a date not announced yet"}
            </p>
          </div>
        </div>
        <section className="item-main" data-item="main">
          <h2>{up ? "Where to pre-order it" : "Where to buy it"}</h2>
          <RegionLine place="prices" />
          <PriceTable product={p} ebayQuery={`${g.ebay} ${s.name} ${p.type ?? ""}`.trim()} placement="product" limit={10} />
          <PremiumLine at="item" />
          <p className="note">
            Every store we found{up ? " taking pre-orders" : " selling it"}: TCGplayer, eBay and Amazon, then the stores cheapest first. Prices are each store&apos;s item price in its own
            currency, before shipping, from {storeName("tcgplayer")} and the stores we read every day. A store&apos;s pre-order can ship a few
            days either side of the release date.
          </p>
        </section>
        <div className="item-facts" data-item="facts">
          {answer ? <p className="muted" data-answer="">{answer}</p> : null}
          <dl className="facts">
            <div>
              <dt>{up ? "Days to go" : "Released"}</dt>
              <dd>{days == null ? "–" : up ? days : days === 0 ? "Today" : `${-days} days ago`}</dd>
            </div>
            {p.marketCents ? (
              <div>
                <dt>TCGplayer market</dt>
                <dd>{money(p.marketCents, "US")}</dd>
              </div>
            ) : null}
          </dl>
          <ReleaseShare name={p.name} path={path} day={up ? s.releasedOn : null} />
        </div>
      </div>
      {others.length ? (
        <>
          <h2>More from {s.name}</h2>
          <ul>
            {others.map((x) => (
              <li key={x.slug}>
                <Link href={`${setPath}/${x.slug}`} prefetch={false}>{x.name}</Link>{" "}
                <span className="muted"><FromPrice cents={fromCents(x)} /></span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <h2>Questions</h2>
      {faq.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <p>
        <Link href={setPath} prefetch={false}>{s.name}: every product and its release date</Link>
      </p>
    </>
  );
}
