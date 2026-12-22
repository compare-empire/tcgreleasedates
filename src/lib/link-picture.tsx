// The picture Reddit, Discord, X and iMessage draw for a link to this site (DECISIONS.md, 2026-12-22). Every one is drawn once, at
// the daily build, from the same file as the pages (generateStaticParams, no request reads): a static file, never an image server.
// It shows the product itself, TCGplayer's own photo, with the date; a set TCGplayer has no photo of yet shows its date large.
import React from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { buildToday, gameOf, upcomingSets } from "./data";
import { longDate, money, photoAt, shortDate } from "./format";
import { fromCents, headlineProduct } from "./headline";
import type { ReleaseSet } from "./types";
import { isUpcoming } from "./window";

export const PICTURE = { width: 1200, height: 630 };

// globals.css: --ink, --mut, --line, --soft, --acc.
const INK = "#16171d";
const MUTED = "#5d6170";
const LINE = "#e4e6ee";
const SOFT = "#f5f6fa";
const ACCENT = "#3a32c8";

/** The games most visitors come for, in the order the home page's header lists them. */
export const BIG = ["pkm", "mtg", "op", "rb", "lor", "ygo", "pkj", "gun"];

const font = (file: string): ArrayBuffer => {
  const b = readFileSync(join(process.cwd(), "assets", "fonts", file));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
};

/** A photo as a data URL, or null: one that cannot be read is left out, never a broken picture. */
async function photo(url: string | null): Promise<string | null> {
  if (!url) return null;
  for (let go = 0; go < 2; go++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
      const type = (r.headers.get("content-type") ?? "").split(";")[0];
      if (r.ok && /^image\/(jpeg|png)$/.test(type)) return `data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`;
      return null;
    } catch {
      // Once more: a slow answer, not a missing photo.
    }
  }
  return null;
}

/** The set's photo: the product whose price stands beside it, never another one's (a promo card, a different box). */
export const setPhoto = (s: ReleaseSet): string | null => headlineProduct(s).image;

function draw(element: React.ReactElement): ImageResponse {
  return new ImageResponse(element, {
    ...PICTURE,
    fonts: [
      { name: "Geist", data: font("Geist-SemiBold.woff"), weight: 600, style: "normal" },
      { name: "Geist", data: font("Geist-ExtraBold.woff"), weight: 800, style: "normal" },
    ],
    // Lower case on purpose: it replaces next/og's own year-long "cache-control". The file changes with each day's release.
    headers: { "cache-control": "public, max-age=3600, s-maxage=86400" },
  });
}

/** The header's mark and name. */
const Brand = () => (
  <div style={{ display: "flex", alignItems: "center" }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 46, height: 46, borderRadius: 9, background: ACCENT, color: "#ffffff", fontSize: 19, fontWeight: 800 }}>TRD</div>
    <div style={{ display: "flex", marginLeft: 14, fontSize: 30, fontWeight: 800, letterSpacing: -0.6 }}>TCG Release Dates</div>
  </div>
);

const Ground = ({ children }: { children: React.ReactNode }) => (
  <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", background: "#ffffff", fontFamily: "Geist", color: INK }}>{children}</div>
);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** What stands where a photo would: the product on its white ground, or the release day as the calendar shows it. */
function Plate({ art, on, w, h, style }: { art: string | null; on: string | null; w: number; h: number; style?: React.CSSProperties }) {
  const [y, m, d] = (on ?? "").split("-").map(Number);
  const size = Math.min(w, h);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: w, height: h, borderRadius: 18, border: `2px solid ${LINE}`, background: art ? "#ffffff" : SOFT, ...style }}>
      {art && <img src={art} alt="" aria-hidden="true" width={size - 36} height={size - 36} style={{ objectFit: "contain" }} />}
      {!art && on && <div style={{ display: "flex", fontSize: size * 0.5, fontWeight: 800, letterSpacing: -size * 0.025, lineHeight: 1 }}>{String(d)}</div>}
      {!art && <div style={{ display: "flex", marginTop: 6, fontSize: size * (on ? 0.12 : 0.09), fontWeight: 800, color: MUTED }}>{on ? `${MONTHS[m - 1]} ${y}` : "Date not announced"}</div>}
    </div>
  );
}

const when = (s: ReleaseSet) => (!s.releasedOn ? "Date not announced" : `${isUpcoming(s, buildToday()) ? "Releases" : "Released"} ${longDate(s.releasedOn)}`);

const nameSize = (s: string) => {
  const word = Math.max(...s.split(/\s+/).map((w) => w.length));
  const byLength = s.length <= 14 ? 88 : s.length <= 24 ? 74 : s.length <= 38 ? 58 : 48;
  return Math.min(byLength, word <= 9 ? 88 : word <= 11 ? 74 : 58);
};

/** One set: its product large, its date, and today's cheapest US price of the product it is best known by. */
export async function setPicture(s: ReleaseSet, title = s.name, kicker = gameOf(s).name): Promise<ImageResponse> {
  const image = setPhoto(s);
  const art = await photo(image && photoAt(image, "in_1000x1000"));
  const head = headlineProduct(s);
  const us = fromCents(head).US;
  const size = nameSize(title);
  return draw(
    <Ground>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 640, height: 630, padding: "52px 0 48px 60px" }}>
        <Brand />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 32, fontWeight: 600, color: MUTED }}>{kicker}</div>
          <div style={{ display: "flex", marginTop: 6, fontSize: size, fontWeight: 800, letterSpacing: -size * 0.036, lineHeight: 1.04 }}>{title}</div>
          <div style={{ display: "flex", marginTop: 22, fontSize: 38, fontWeight: 800, color: ACCENT, letterSpacing: -0.8 }}>{when(s)}</div>
          {us && <div style={{ display: "flex", marginTop: 8, fontSize: 30, fontWeight: 600 }}>{`${head.type ?? "Sealed product"} from ${money(us, "US")} in the US`}</div>}
        </div>
        <div style={{ display: "flex", fontSize: 24, fontWeight: 600, color: MUTED }}>{`tcgreleasedates.com${us ? ` · price of ${shortDate(buildToday())} ${buildToday().slice(0, 4)}` : ""}`}</div>
      </div>
      <Plate art={art} on={s.releasedOn} w={456} h={456} style={{ position: "absolute", left: 688, top: 87 }} />
    </Ground>,
  );
}

/** Several releases in a row, each with its photo and its day: the home page, a game, a month. One alone gets the whole picture. */
export async function releasesPicture(title: string, sets: ReleaseSet[]): Promise<ImageResponse> {
  if (sets.length === 1) return setPicture(sets[0], sets[0].name, title);
  const row = sets.slice(0, 4);
  const arts = await Promise.all(row.map((s) => photo(setPhoto(s) && photoAt(setPhoto(s)!, "400w"))));
  const gap = 20;
  const w = Math.floor((1080 - gap * (row.length - 1)) / Math.max(row.length, 1));
  return draw(
    <Ground>
      <div style={{ display: "flex", flexDirection: "column", width: 1200, height: 630, padding: "44px 60px" }}>
        <Brand />
        <div style={{ display: "flex", marginTop: 26, fontSize: title.length <= 30 ? 68 : 56, fontWeight: 800, letterSpacing: -2.2, lineHeight: 1.05 }}>{title}</div>
        <div style={{ display: "flex", position: "absolute", left: 60, top: 236, gap }}>
          {row.map((s, i) => (
            <div key={s.slug} style={{ display: "flex", flexDirection: "column", width: w }}>
              <Plate art={arts[i]} on={s.releasedOn} w={w} h={256} />
              <div style={{ display: "flex", marginTop: 14, fontSize: 28, fontWeight: 800, color: ACCENT, letterSpacing: -0.5 }}>{s.releasedOn ? `${shortDate(s.releasedOn)} ${s.releasedOn.slice(0, 4)}` : "No date yet"}</div>
              <div style={{ display: "block", marginTop: 3, fontSize: 23, fontWeight: 600, lineHeight: 1.2, lineClamp: 2 }}>{s.name}</div>
            </div>
          ))}
        </div>
      </div>
    </Ground>,
  );
}

const dated = (s: ReleaseSet) => s.releasedOn ?? "9999";
// A photo first, then the big games, then the set itself before its side products (a Commander release beside the main set).
const rank = (s: ReleaseSet) => (setPhoto(s) ? 0 : 1000) + (BIG.indexOf(s.line) + 1 || 99) * 2 + (headlineProduct(s).type === "Booster Box" ? 0 : 1);

/** The releases to show, at most four: those with a photo and the biggest games first, then put back in date order. */
export function pickReleases(sets: ReleaseSet[], oneEach: boolean): ReleaseSet[] {
  const byRank = [...sets].sort((a, b) => rank(a) - rank(b) || dated(a).localeCompare(dated(b)));
  const first = oneEach ? byRank.filter((s, i) => byRank.findIndex((x) => x.line === s.line) === i) : byRank;
  return [...first, ...byRank.filter((s) => !first.includes(s))].slice(0, 4).sort((a, b) => dated(a).localeCompare(dated(b)));
}

/** The home page's, and every page's without its own: the next release of each of the big games. */
export const homePicture = () => releasesPicture("TCG release dates and pre-orders", pickReleases(upcomingSets(), true));
