import { SITE } from "./site";

export function releaseLink(path: string, via: "calendar" | "share") {
  const link = new URL(SITE.url + path.split(/[?#]/)[0]);
  link.searchParams.set("utm_source", via);
  link.searchParams.set("utm_medium", "release");
  return link.href;
}

// Keep an all-day date in the collector's local calendar, including across midnight UTC.
export function scheduled(day: string | null) {
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(day);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === day;
}

function escapeText(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/[\r\n]+/g, " ").replace(/[,;]/g, m => "\\" + m);
}

function fold(line: string) {
  const encoder = new TextEncoder();
  let bytes = 0, result = "";
  for (const ch of Array.from(line)) {
    const size = encoder.encode(ch).length;
    if (bytes + size > 75) { result += "\r\n "; bytes = 1; }
    result += ch;
    bytes += size;
  }
  return result;
}

export function calendarFile(name: string, day: string, path: string, now = new Date()) {
  if (!scheduled(day)) throw new Error("No published release date");
  const url = releaseLink(path, "calendar");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TCG Release Dates//Launch//EN", "BEGIN:VEVENT",
    "UID:" + encodeURIComponent(path) + "@" + SITE.domain,
    "DTSTAMP:" + now.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z",
    "DTSTART;VALUE=DATE:" + day.replace(/-/g, ""),
    "SUMMARY:" + escapeText(name) + " release",
    "DESCRIPTION:" + escapeText("Check current offers and availability at " + url),
    "URL:" + url, "TRANSP:TRANSPARENT", "END:VEVENT", "END:VCALENDAR", "",
  ].map(fold).join("\r\n");
}
