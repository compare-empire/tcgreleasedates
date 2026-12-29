import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { FromPrice } from "@/components/PriceTable";
import { gameOf, liveSets } from "@/lib/data";
import { longDate, money, photoAt } from "@/lib/format";
import { gameById } from "@/lib/games";
import { fromCents, headlineProduct } from "@/lib/headline";
import { DROPS, fall, middleFall } from "@/lib/preorder-drop";
import { SITE } from "@/lib/site";
import { storyBars, storyFigures, storyShelf, storyTimeline } from "@/lib/story";
import type { ReleaseSet } from "@/lib/types";

// The one guide on this site (owner, 2026-12-29: new-year guides on every site; DECISIONS.md). The falls are a dated record
// (lib/preorder-drop.ts); the prices of what is coming are today's, for the visitor's market, like every other page.
const PATH = "/guides/do-tcg-pre-order-prices-drop";
const TITLE = "Do TCG pre-order prices drop? 11 new boxes, before and after release";
const DESCRIPTION = "All 11 booster boxes we could follow got cheaper once they came out, most by over 40%. What that means for the six card games releasing on 29 January 2027.";
const DATE = "2026-12-29";
const BIG_DAY = "2027-01-29";
const PHOTO = "https://tcgplayer-cdn.tcgplayer.com/product/712901_in_1000x1000.jpg";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { siteName: SITE.name, type: "article", title: TITLE, description: DESCRIPTION, url: PATH, images: [{ url: PHOTO, width: 1000, height: 1000, alt: "One Piece The Dominance of God booster box" }] },
  twitter: { card: "summary_large_image", images: [PHOTO] },
};

const Html = ({ html }: { html: string }) => <div dangerouslySetInnerHTML={{ __html: html }} />;
const hrefOf = (s: ReleaseSet) => `/${gameOf(s).slug}/${s.slug}`;

const FAQ = [
  { q: "Is it cheaper to pre-order a booster box or wait for release day?", a: "In our record, waiting was cheaper every time: all 11 boxes cost less after release than when TCGplayer first showed a price for them. A pre-order at or near list price is the exception, because there is little left to fall." },
  { q: "How long after release should I wait?", a: "Two to four weeks covers the busiest part. The boxes here were read between 11 and 39 days after they came out." },
  { q: "Can a pre-order price go up?", a: "Yes. Of 20 boxes due in 2027 that already had a price, one had risen by 29 December: Dragon Ball Super Fusion World Story Booster 02, up 33%." },
];

export default function Guide() {
  const sets = liveSets();
  const setOfProduct = (id: number) => sets.find((s) => s.products.some((p) => p.id === id));
  const day = sets.filter((s) => s.releasedOn === BIG_DAY).sort((a, b) => headlineProduct(b).offers.length - headlineProduct(a).offers.length);
  const usd = (c: number) => money(c, "US");
  // The boxes that are out: TCGplayer has photos of these (it often has none of a box a month before its release).
  const shelf = [712901, 713238, 714850, 719671, 709423].map((id) => {
    const s = setOfProduct(id);
    const d = DROPS.find((x) => x.id === id)!;
    return { src: `https://tcgplayer-cdn.tcgplayer.com/product/${id}_400w.jpg`, alt: `${d.name} booster box`, href: s ? hrefOf(s) : undefined };
  });
  return (
    <article className="guide">
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "Article", headline: TITLE, description: DESCRIPTION, datePublished: DATE, image: PHOTO, author: { "@type": "Organization", name: SITE.name, url: SITE.url }, publisher: { "@type": "Organization", name: SITE.name, url: SITE.url }, mainEntityOfPage: `${SITE.url}${PATH}` },
          { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
        ]}
      />
      <p className="crumbs">
        <Link href="/" prefetch={false}>Release calendar</Link> / Guide, {longDate(DATE)}
      </p>
      <h1>{TITLE}</h1>
      <p className="lede">
        Yes, and by a lot. We followed 11 booster boxes from 11 card games that came out between 20 November and 18 December 2026. Every one was cheaper on
        29 December than on pre-order, and the middle one had lost {middleFall()}%.
      </p>
      <Html html={storyShelf(shelf)} />
      <Html
        html={storyFigures([
          { show: "11 of 11", label: "boxes got cheaper after release" },
          { show: `${middleFall()}%`, label: "off the middle one" },
          { show: `${Math.min(...DROPS.map(fall))}% to ${Math.max(...DROPS.map(fall))}%`, label: "the smallest and the biggest fall" },
        ])}
      />

      <h2>How much did each box fall?</h2>
      <p>The solid bar is TCGplayer&apos;s market price on 29 December. The pale bar behind it is the first price we saw while the box was still on pre-order.</p>
      <Html
        html={storyBars(
          "US market price of one booster box, pre-order and 29 December 2026",
          DROPS.map((d) => {
            const s = setOfProduct(d.id);
            const name = `${gameById(d.line)!.short}: ${d.name}`;
            return { label: s ? `<a href="${hrefOf(s)}">${name}</a>` : name, value: d.now, show: `${usd(d.now)}, down ${fall(d)}%`, before: d.first, beforeShow: `${usd(d.first)} on pre-order`, note: `out ${longDate(d.released)}` };
          }),
        )}
      />

      <h2>Why do pre-orders cost more?</h2>
      <p>
        Early on, only a few sellers list a box, and they don&apos;t know how many they&apos;ll be sent. So they ask high. Closer to the day more shops add it, and once
        the boxes are on shelves everyone is selling the same thing at once.
      </p>
      <p>
        The biggest falls were the boxes that started furthest from a normal price. My Hero Academia opened near $300 and settled at about $72. One Piece&apos;s
        The Dominance of God fell least, at {fall(DROPS[DROPS.length - 1])}%, and it&apos;s still one of the three dearest boxes on the list.
      </p>

      <h2>Are 2027&apos;s pre-orders falling already?</h2>
      <p>
        Many are. Of 20 booster boxes due from January to April 2027 that had a price, 11 had dropped by more than 15% by 29 December. Eight had hardly moved, and one
        had gone up. The early leaders were Palworld Eternal Ascent, down 41%, and Lorcana Into the Inkdark, down 40%, with a month or more still to run.
      </p>
      <p>That matters if you wait. Part of the fall may be behind us by the time a set comes out, so judge today&apos;s price, not the discount.</p>

      <h2>Why 29 January 2027 is the day to plan for</h2>
      <p>
        Six card games put out a new set on the same Friday: Riftbound, One Piece, Gundam, Yu-Gi-Oh!, hololive and Palworld. If you play two or three of them, you
        don&apos;t have to buy them all that week.
      </p>
      {day.length ? (
        <>
          <p className="muted">The cheapest price for one box today, in your country:</p>
          <ul role="list" className="guide-day">
            {day.map((s) => {
              const p = headlineProduct(s);
              return (
                <li key={s.slug}>
                  {p.image ? <img src={photoAt(p.image, "400w")} alt="" width={72} height={72} loading="lazy" decoding="async" /> : null}
                  <span>
                    <Link href={hrefOf(s)} prefetch={false}>{gameOf(s).short}: {s.name}</Link>
                    <small>{p.offers.filter((o) => (o[2] & 3) !== 0).length} sellers worldwide</small>
                  </span>
                  <b><FromPrice cents={fromCents(p)} /></b>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
      <p>The full list for the month is on the <Link href="/calendar/january-2027" prefetch={false}>January 2027 calendar</Link>.</p>

      <h2>What else is coming, week by week</h2>
      <Html
        html={storyTimeline([
          { when: "22 January 2027", title: "Digimon Malevolent VII", text: "Its first pre-order price was on 24 December, and it fell 39% in five days." },
          { when: "29 January 2027", title: "Six games at once", text: "Riftbound Legacy has by far the most shops of the six, so its price has the most competition." },
          { when: "5 and 6 February 2027", title: "Magic Nauctis, then Pokémon Flowing Fists", text: "Two of the biggest games a day apart. Nauctis was down 33% from its first price and Flowing Fists 38%." },
          { when: "12 February 2027", title: "Lorcana, Star Wars and Flesh and Blood", text: "Into the Inkdark, Legacy of Skywalker and Outbreak share the date." },
          { when: "5 March 2027", title: "One Piece OP19", text: "Come In, World had barely moved from its first price of about $220.", soon: true },
          { when: "9 April 2027", title: "Magic Marvel: Darkhold Destiny", text: "Down 22% already, more than three months out.", soon: true },
        ])}
      />

      <h2>When is a pre-order worth it?</h2>
      <ul>
        <li><b>It&apos;s close to list price.</b> A shop charging what the publisher suggests leaves little to fall.</li>
        <li><b>You want to play that weekend.</b> A sealed box on release day has a value of its own. Just know you&apos;re paying for the date.</li>
        <li><b>The set is small or sells out.</b> Extra Boosters and anniversary boxes can go quickly. Even so, the one on our list fell too.</li>
      </ul>

      <h2>What we&apos;d do</h2>
      <ol>
        <li>Pick the one game you&apos;ll open on release day, and pre-order only that box.</li>
        <li>For the others, check the set&apos;s page two to four weeks after it comes out.</li>
        <li>Never pre-order in the first days a box is listed. That&apos;s when only a few sellers set the price.</li>
      </ol>

      <h2>Questions</h2>
      {FAQ.map((f) => (
        <div key={f.q}>
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}

      <h2>Where the numbers come from</h2>
      <p>
        Pre-order and 29 December prices are TCGplayer&apos;s US market price, from the daily record our sister site keeps. It starts on 14 November 2026, so a
        box that went on pre-order earlier may have cost more or less before that. We counted every booster box released from 20 November to 18 December that had a
        price more than three days before release. It&apos;s one season and 11 boxes, so read it as a strong hint, not a law. Release dates are TCGplayer&apos;s.
      </p>
    </article>
  );
}
