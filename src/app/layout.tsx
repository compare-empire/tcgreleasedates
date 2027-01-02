import "./globals.css";
import "./story.css";
import "./takeover-kit.css";
import "@/components/plans/plans.css";
import "@/components/plans/member.css";
import "@/components/premium/header-premium.css";
import "@/components/plans/day-bar.css";
import type { Metadata } from "next";
import Link from "next/link";
import { HumanAnalytics } from "@/components/HumanAnalytics";
import { MarketSelect, MARKET_SCRIPT } from "@/components/MarketSelect";
import { ClickTracker } from "@/components/BuyLink";
import { HeaderPremium } from "@/components/premium/HeaderPremium";
import { AccountHeaderLink, NoPopupsForPremium } from "@/components/Premium";
import { SiteTakeover } from "@/components/SiteTakeover";
import { SITE } from "@/lib/site";
import { dataInfo, gamesWithPages } from "@/lib/data";
import { longDate } from "@/lib/format";
import { RegionLine } from "@/components/RegionLine";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  // Bing Webmaster Tools ownership (the owner's Bing account), added 2026-12-14 so Bing and Copilot index the site.
  verification: { other: { "msvalidate.01": "9E3EA64D3A88B952B09C8768AA04AECE" } },
  title: { default: "TCG Release Dates and Pre-Order Prices", template: "%s | TCG Release Dates" },
  description: SITE.tagline,
  openGraph: { siteName: SITE.name, type: "website", locale: "en" },
};

const TOP = ["pokemon", "magic-the-gathering", "one-piece", "riftbound", "disney-lorcana", "yugioh"];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const games = gamesWithPages();
  const top = TOP.map((s) => games.find((g) => g.slug === s)).filter(Boolean);
  const checked = dataInfo().generatedAt.slice(0, 10);
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: MARKET_SCRIPT }} />
      </head>
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" prefetch={false} className="brand">
              <i aria-hidden>TRD</i><span>TCG Release Dates</span>
            </Link>
            {/* Phones: one row (owner, 2026-12-26: "I don't want two rows for the header"); the games are the home page's own list. */}
            <Link href="/#games" prefetch={false} className="games-go">
              Games
            </Link>
            <nav className="main" aria-label="Games">
              {top.map((g) => (
                <Link key={g!.slug} href={`/${g!.slug}`} prefetch={false}>
                  {g!.short}
                </Link>
              ))}
              <Link href="/#games" prefetch={false}>
                All games
              </Link>
            </nav>
            <span className="acct-tools">
              <HeaderPremium />
              <AccountHeaderLink />
              <MarketSelect />
            </span>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="foot">
          <div className="wrap">
            <RegionLine place="footer" />
            <p>
              Release dates are TCGplayer&apos;s published dates. Prices are each store&apos;s own, in its own currency, checked{" "}
              {longDate(checked)}. Some links are affiliate links: we may earn a commission, and it never changes a price. As an Amazon Associate we earn from qualifying purchases.{" "}
              <Link href="/about" prefetch={false}>
                How this site works
              </Link>
              .{" "}
              <Link href="/guides/do-tcg-pre-order-prices-drop" prefetch={false}>
                Do pre-order prices drop?
              </Link>{" "}
              <Link href="/contact" prefetch={false}>
                Contact
              </Link>
              .{" "}
              <a href="https://riftcompare.com/giveaway" rel="nofollow noopener">
                Giveaways
              </a>
              .
            </p>
            <p>Card game names and products belong to their publishers. This site is not affiliated with any of them.</p>
          </div>
        </footer>
        <ClickTracker />
        <HumanAnalytics />
        {/* The takeover pop-up (owner, 2026-12-16): browser only (SiteTakeover.tsx, lib/takeover-kit.ts). */}
        <NoPopupsForPremium>
          <SiteTakeover />
        </NoPopupsForPremium>
      </body>
    </html>
  );
}
