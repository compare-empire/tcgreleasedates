import test from "node:test";
import assert from "node:assert/strict";
import { calendarFile, releaseLink, scheduled } from "../src/lib/release-share";

test("only published calendar dates, kept in local time", () => {
  assert.equal(scheduled(null), false);
  assert.equal(scheduled("2027-02-29"), false);
  assert.equal(scheduled("2028-02-29"), true);
  const text = calendarFile("Pokémon, set; one\nATTENDEE:fake" + "星".repeat(60), "2027-01-29", "/pokemon/set");
  for (const line of text.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75);
  const body = text.replace(/\r\n /g,"");
  assert.ok(body.includes("DTSTART;VALUE=DATE:20270129\r\n"));
  assert.ok(body.includes("Pokémon\\, set\\; one"));
  assert.doesNotMatch(body,/\r\nATTENDEE/);
  assert.ok(body.includes("utm_source=calendar"));
});
test("release shares don't forward referral or account parameters", () => {
  const url = new URL(releaseLink("/pokemon/set/product?campaign=old#id","share"));
  assert.equal(url.pathname,"/pokemon/set/product");
  assert.equal(url.search,"?utm_source=share&utm_medium=release");
});
