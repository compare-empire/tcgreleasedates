import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// This site is always light, and the member's banner on /premium takes its text colour from plans.css, so the banner is always light too.
// On 25 Dec 2026 it was not, and a member saw dark words on a dark banner.
test("the member banner is light, like the site", () => {
  const banner = readFileSync("src/components/plans/member.css", "utf8");
  assert.ok(banner.includes(":root .pl-you {"));
  assert.ok(!banner.includes("data-theme"));
});
