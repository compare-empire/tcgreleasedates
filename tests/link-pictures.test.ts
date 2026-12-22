import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { missingPhotos } from "../scripts/check-photos";
import { photoAt } from "../src/lib/format";
import { headlineProduct } from "../src/lib/headline";
import { pickReleases, setPhoto } from "../src/lib/link-picture";
import type { OfferRow, ReleaseProduct, ReleaseSet } from "../src/lib/types";

// The picture a link shows on Reddit, Discord and X (DECISIONS.md, 2026-12-22): static files drawn at the daily build.
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const pictures = files("src/app").filter((f) => /opengraph-image\.tsx$/.test(f));

let id = 0;
const product = (name: string, type: string | null, sellers: number, image = true): ReleaseProduct => {
  id += 1;
  return { id, slug: `p${id}`, name, type, image: image ? `https://tcgplayer-cdn.tcgplayer.com/product/${id}_200w.jpg` : null, tcgUrl: null, marketCents: null, offers: Array.from({ length: sellers }, (_, i): OfferRow => [`s${i}`, 1000 + i, 1, "https://example.com", "US"]) };
};
const set = (name: string, line: string, releasedOn: string | null, products: ReleaseProduct[]): ReleaseSet => ({ id: (id += 1), slug: name.toLowerCase().replace(/\W+/g, "-"), name, code: null, line, releasedOn, upcoming: true, products });

test("home, a game, a month and a set have a link picture, drawn at the build and never on request", () => {
  assert.deepEqual(pictures.map((f) => f.split(path.sep).join("/")).sort(), ["src/app/[game]/[set]/opengraph-image.tsx", "src/app/[game]/opengraph-image.tsx", "src/app/calendar/[month]/opengraph-image.tsx", "src/app/opengraph-image.tsx"]);
  for (const f of pictures) {
    const src = fs.readFileSync(f, "utf8");
    assert.match(src, /export const contentType = "image\/png"/, f);
    assert.match(src, /export const alt = "/, f);
    assert.doesNotMatch(src, /revalidate|dynamic = |runtime = /, f);
    if (/\[/.test(f)) {
      assert.match(src, /export const dynamicParams = false/, f);
      assert.match(src, /export function generateStaticParams\(/, f);
    }
  }
});

test("no page or component carries the picture drawing", () => {
  for (const f of files("src").filter((x) => /\.tsx?$/.test(x) && !/opengraph-image\.tsx$/.test(x))) assert.doesNotMatch(fs.readFileSync(f, "utf8"), /from "[^"]*link-picture"/, f);
});

test("a product's link shows its own large photo; without one it keeps the set's picture", () => {
  const page = fs.readFileSync("src/app/[game]/[set]/[product]/page.tsx", "utf8");
  assert.match(page, /photoAt\(p\.image, "in_1000x1000"\)/);
  assert.equal(photoAt("https://tcgplayer-cdn.tcgplayer.com/product/12_200w.jpg", "in_1000x1000"), "https://tcgplayer-cdn.tcgplayer.com/product/12_in_1000x1000.jpg");
});

test("a set with two boxes is known by the one most sellers price, and the photo is that box's", () => {
  const trek = set("Star Trek", "mtg", "2026-11-13", [product("Collector Booster Display", "Booster Box", 214), product("Play Booster Display", "Booster Box", 341), product("Play Booster", "Booster Pack", 900)]);
  assert.equal(headlineProduct(trek).name, "Play Booster Display");
  const op = set("OP18", "op", "2026-11-20", [product("Double Pack Set Display", "Booster Box", 3), product("Booster Box", "Booster Box", 128)]);
  assert.equal(headlineProduct(op).name, "Booster Box");
  assert.equal(setPhoto(op), op.products[1].image);
  // A promo card is no picture of a box: the picture shows the release day instead.
  const dg = set("Ignition of X", "dg", "2026-12-11", [product("Booster Box", "Booster Box", 52, false), product("Hinukamuy (Box Promotion Pack)", "Booster Pack", 7)]);
  assert.equal(setPhoto(dg), null);
  assert.equal(headlineProduct(set("Odd", "ac", null, [product("A", null, 1), product("B", null, 4)])).name, "B");
});

test("a row of releases: photos and the big games first, one each on the home page, shown in date order", () => {
  const box = (n: string, photo = true) => [product(n, "Booster Box", 5, photo)];
  const sets = [
    set("Wixoss", "wx", "2027-01-05", box("a")),
    set("Legacy", "rb", "2027-01-29", box("b", false)),
    set("Nauctis Commander", "mtg", "2027-02-05", [product("c", "Case", 1)]),
    set("Nauctis", "mtg", "2027-02-05", box("d")),
    set("Flowing Fists", "pkm", "2027-02-06", box("e")),
    set("Inkdark", "lor", "2027-02-05", box("f")),
  ];
  assert.deepEqual(pickReleases(sets, true).map((s) => s.name), ["Wixoss", "Nauctis", "Inkdark", "Flowing Fists"]);
  assert.equal(pickReleases(sets.slice(0, 2), false).length, 2);
});

test("a photo TCGplayer lists but does not have is taken out; a slow answer or a refusal of everything is not", async () => {
  const urls = Array.from({ length: 12 }, (_, i) => `u${i}`);
  assert.deepEqual([...(await missingPhotos(urls, async (u) => (u === "u3" ? 403 : u === "u5" ? 503 : 200)))], ["u3"]);
  assert.equal((await missingPhotos(urls, async (u) => { if (u === "u1") throw new Error("slow"); return 200; })).size, 0);
  assert.equal((await missingPhotos(urls, async () => 403)).size, 0);
});

test("the words are drawn in the site's own typeface", () => {
  for (const f of ["Geist-SemiBold.woff", "Geist-ExtraBold.woff", "Geist-OFL.txt"]) assert.ok(fs.statSync(path.join("assets", "fonts", f)).size > 1000, f);
});
