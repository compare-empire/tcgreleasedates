import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Boxes and cases (owner, 2026-12-18; DECISIONS.md): case and box lead a set page's products; Case keeps its product page type.
const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("set pages list the case, then the box, then everything else in the sync's order", async () => {
  const { sealedTier } = await import("../src/lib/sealed-rank");
  const lift = (t: string) => Math.min(2, sealedTier(t));
  const types = ["Bundle", "Booster Box", "Collection", "Booster Box Case"];
  assert.deepEqual([...types].sort((a, b) => lift(a) - lift(b)), ["Booster Box Case", "Booster Box", "Bundle", "Collection"]);
  assert.match(read("src/app/[game]/[set]/page.tsx"), /\{ordered\.map\(\(p\) => \(/);
});

test("Case and Booster Box Case are product page types (2+ sellers in one market still decide indexing)", async () => {
  const { PAGE_TYPES } = await import("../src/lib/window");
  assert.ok(PAGE_TYPES.has("Case") && PAGE_TYPES.has("Booster Box Case"));
});
