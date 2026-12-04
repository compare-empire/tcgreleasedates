import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import type { ReleaseData } from "../src/lib/types";
import { gameById } from "../src/lib/games";

const data = JSON.parse(fs.readFileSync("data/releases.json", "utf8")) as ReleaseData;

test("no eBay price, no sold-out or stale row, and every price is positive", () => {
  for (const s of data.sets)
    for (const p of s.products)
      for (const o of p.offers) {
        assert.notEqual(o[0], "ebay", `${p.slug}: an eBay row`);
        assert.ok(o[1] > 0, `${p.slug}: price`);
        assert.ok((o[2] & 3) !== 0, `${p.slug}: sold out`);
        assert.equal(o[2] & 4, 0, `${p.slug}: stale`);
        assert.ok(o[0] === "tcgplayer" || data.stores[o[0]], `${p.slug}: unknown store ${o[0]}`);
      }
});

test("every set belongs to a known game and slugs are unique", () => {
  const sets = new Set<string>();
  const prods = new Set<string>();
  for (const s of data.sets) {
    assert.ok(gameById(s.line), s.line);
    assert.ok(!sets.has(s.slug), s.slug);
    sets.add(s.slug);
    for (const p of s.products) {
      assert.ok(!prods.has(p.slug), p.slug);
      prods.add(p.slug);
    }
  }
});
