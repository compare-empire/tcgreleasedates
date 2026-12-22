import test from "node:test";
import assert from "node:assert/strict";
import { calendarFeed, calendarFile, releaseLink, scheduled, subscribeLinks } from "../src/lib/release-share";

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
test("a calendar to subscribe to: one event per dated release, undated ones left out, a webcal link for calendar apps", () => {
  const text = calendarFeed("Pokémon releases", [
    { name: "Pokémon: A", day: "2027-01-29", path: "/pokemon/a" },
    { name: "Pokémon: B", day: null, path: "/pokemon/b" },
    { name: "Pokémon: C", day: "2027-03-12", path: "/pokemon/c" },
  ]);
  assert.equal(text.match(/BEGIN:VEVENT\r\n/g)?.length, 2);
  assert.equal(text.match(/END:VEVENT\r\n/g)?.length, 2);
  assert.equal(text.match(/BEGIN:VCALENDAR/g)?.length, 1);
  assert.ok(text.endsWith("END:VCALENDAR\r\n"));
  assert.equal(new Set(text.match(/^UID:.*$/gm)).size, 2);
  const { webcal, google } = subscribeLinks("/pokemon/calendar.ics");
  assert.match(webcal, /^webcal:\/\/[a-z.]+\/pokemon\/calendar\.ics$/);
  assert.equal(new URL(google).searchParams.get("cid"), webcal);
});
