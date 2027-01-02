import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How TCG Release Dates Works",
  description: "Where our release dates and prices come from, how often they are checked, and how the site earns.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <>
      <h1>How this site works</h1>
      <p className="lede">One calendar of trading card game releases, and what every store in your country charges to pre-order each one.</p>
      <h2>Release dates</h2>
      <p>
        Every date is the release date TCGplayer publishes for the set. When no date is published, the set shows &quot;Date not
        announced&quot;: we never estimate one. A set stays on the calendar until 60 days after its release.
      </p>
      <h2>Prices</h2>
      <p>
        Prices come from the independent card stores and TCGplayer listings that the Compare Empire price sites read every day. A
        listing is matched to a product only by its TCGplayer product id, never by its title. Each price is the store&apos;s own item
        price, in its own currency, before shipping. We never convert currencies and never show an eBay or Amazon price: those rows are searches.
      </p>
      <h2>How the site earns</h2>
      <p>
        Some links are affiliate links (TCGplayer, eBay, Amazon and some stores). As an Amazon Associate we earn from qualifying purchases. If you buy through one, we may earn a commission at no cost
        to you. TCGplayer, eBay and Amazon open every table; the stores under them are always sorted by price.
      </p>
      <h2>Mistakes</h2>
      <p>
        If a price or date looks wrong, the store&apos;s own page is the final word. <Link href="/" prefetch={false}>Back to the calendar</Link>.
      </p>
    </>
  );
}
