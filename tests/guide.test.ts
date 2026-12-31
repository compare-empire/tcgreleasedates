import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sitemap from "../src/app/sitemap";
import { DROPS, fall, middleFall } from "../src/lib/preorder-drop";

const page = readFileSync("src/app/guides/do-tcg-pre-order-prices-drop/page.tsx", "utf8");

test("the guide's claims match its record: 11 boxes of 11 games, every one cheaper", () => {
  assert.equal(DROPS.length, 11);
  assert.equal(new Set(DROPS.map((d) => d.line)).size, 11);
  for (const d of DROPS) assert.ok(d.now < d.first && d.released >= "2026-11-20" && d.released <= "2026-12-18", d.name);
  assert.deepEqual(DROPS.map(fall), DROPS.map(fall).sort((a, b) => b - a), "biggest fall first");
  assert.ok(middleFall() >= 40 && middleFall() <= 48);
});

test("the guide is in the sitemap, linked from the home page, and shows a real product photo", () => {
  assert.ok(sitemap().some((e) => e.url.endsWith("/guides/do-tcg-pre-order-prices-drop")));
  assert.match(readFileSync("src/app/page.tsx", "utf8"), /\/guides\/do-tcg-pre-order-prices-drop/);
  assert.match(page, /images: \[\{ url: PHOTO/);
  assert.match(page, /tcgplayer-cdn\.tcgplayer\.com\/product\/\d+_in_1000x1000\.jpg/);
});

test("it still builds once the sets have left the calendar: every live block is guarded", () => {
  assert.match(page, /storyShelf\(shelf\)/); // the shelf is the released boxes, whose photos never leave
  assert.match(page, /\{day\.length \? \(/);
});
