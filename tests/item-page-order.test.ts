// The product page keeps the quick view's order (owner, 2026-12-30): photo and name left, price rows right, no best-price box.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("src/app/[game]/[set]/[product]/page.tsx", "utf8");

test("product page: photo and name, then the price rows, then the facts", () => {
  const at = ["head", "main", "facts"].map((k) => page.indexOf(`data-item="${k}"`));
  assert.ok(at.every((i) => i > 0));
  assert.deepEqual([...at].sort((a, b) => a - b), at);
});

test("product page: no lowest-price box", () => {
  const body = page.slice(page.indexOf("data-item-page"), page.indexOf("others.length ? ("));
  assert.doesNotMatch(body, /Lowest price|FromPrice/);
  assert.match(body, /<PriceTable /);
});
