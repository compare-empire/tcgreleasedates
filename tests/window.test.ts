import { test } from "node:test";
import assert from "node:assert/strict";
import { DEDICATED_SITE_LINES, growArchive, hasProductPage, inWindow, isUpcoming, productIndexable, setIndexable } from "../src/lib/window";
import type { OfferRow, ReleaseSet } from "../src/lib/types";

const offer = (src: string, cents: number, flags = 2, mk: OfferRow[4] = "US"): OfferRow => [src, cents, flags, `https://x/${src}`, mk];
const set = (over: Partial<ReleaseSet> = {}): ReleaseSet => ({
  id: 1,
  slug: "s",
  name: "S",
  code: null,
  line: "pkm",
  releasedOn: "2027-02-06",
  upcoming: true,
  products: [{ id: 9, slug: "s-box", name: "S Booster Box", type: "Booster Box", image: null, tcgUrl: null, marketCents: null, offers: [offer("a", 100), offer("b", 120)] }],
  ...over,
});

test("the window: upcoming, or released 60 days ago or less", () => {
  assert.equal(inWindow({ upcoming: false, releasedOn: "2027-02-06" }, "2026-12-04"), true);
  assert.equal(inWindow({ upcoming: false, releasedOn: "2026-10-05" }, "2026-12-04"), true); // 60 days
  assert.equal(inWindow({ upcoming: false, releasedOn: "2026-10-04" }, "2026-12-04"), false); // 61 days
  assert.equal(inWindow({ upcoming: true, releasedOn: null }, "2026-12-04"), true);
  assert.equal(inWindow({ upcoming: false, releasedOn: null }, "2026-12-04"), false);
  assert.equal(isUpcoming({ upcoming: true, releasedOn: "2026-12-04" }, "2026-12-04"), false); // out today
});

test("a product page needs a main type and two sellers in one market", () => {
  const p = set().products[0];
  assert.equal(hasProductPage(p), true);
  assert.equal(hasProductPage({ ...p, type: "Booster Pack" }), false);
  assert.equal(hasProductPage({ ...p, offers: [offer("a", 100), offer("b", 120, 2, "UK")] }), false); // one per market
  assert.equal(hasProductPage({ ...p, offers: [offer("a", 100), offer("a", 90)] }), false); // one seller twice
  assert.equal(hasProductPage({ ...p, offers: [offer("a", 100), offer("b", 120, 0)] }), false); // sold out does not count
});

test("a set is indexable only in the window with a product two sellers price", () => {
  assert.equal(setIndexable(set(), "2026-12-04"), true);
  assert.equal(setIndexable(set({ releasedOn: "2026-09-01", upcoming: false }), "2026-12-04"), false);
  const thin = set();
  thin.products[0].offers = [offer("a", 100)];
  assert.equal(setIndexable(thin, "2026-12-04"), false);
});

test("the archive keeps every URL that leaves the site, and frees one that comes back", () => {
  const a = growArchive({ sets: {}, products: {} }, [set()], []);
  assert.ok(a.sets["s"]);
  assert.ok(a.products["s-box"]);
  const back = growArchive(a, [], [set()]);
  assert.equal(back.sets["s"], undefined);
  assert.equal(back.products["s-box"], undefined);
  const thin = set();
  thin.products[0].offers = [offer("a", 100)];
  const dropped = growArchive({ sets: {}, products: {} }, [set()], [thin]);
  assert.equal(dropped.sets["s"], undefined);
  assert.ok(dropped.products["s-box"], "a product page that lost its second seller keeps its URL");
});

test("product pages of games with their own site of ours are noindex; their set pages stay (owner's card, 2026-12-20)", () => {
  for (const line of ["mtg", "pkm", "pkj", "op", "lor", "rb", "cp", "swu", "fab"]) {
    assert.ok(DEDICATED_SITE_LINES.has(line), line);
    assert.equal(setIndexable(set({ line }), "2026-12-04"), true, line);
    assert.equal(productIndexable(set({ line }), "2026-12-04"), false, line);
  }
  for (const line of ["ygo", "gun", "ua", "fw", "dg", "ws", "ga"]) assert.equal(productIndexable(set({ line }), "2026-12-04"), true, line);
  assert.equal(productIndexable(set({ line: "ws", releasedOn: "2026-09-01", upcoming: false }), "2026-12-04"), false, "a set out of the window");
});
