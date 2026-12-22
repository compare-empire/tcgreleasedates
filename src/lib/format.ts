import { CURRENCY, type Market } from "./types";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function money(cents: number, market: Market): string {
  return new Intl.NumberFormat("en", { style: "currency", currency: CURRENCY[market], currencyDisplay: "narrowSymbol" }).format(cents / 100);
}

/** "6 February 2027" from YYYY-MM-DD, read as a calendar date (no time zone shift). */
export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** "6 Feb" from YYYY-MM-DD. */
export function shortDate(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1].slice(0, 3)}`;
}

/** Month page slug "february-2027" for a YYYY-MM-DD date. */
export function monthSlug(iso: string): string {
  const [y, m] = iso.split("-").map(Number);
  return `${MONTHS[m - 1].toLowerCase()}-${y}`;
}

/** "February 2027" back from a month slug, or null. */
export function monthFromSlug(slug: string): { label: string; prefix: string } | null {
  const m = /^([a-z]+)-(\d{4})$/.exec(slug);
  if (!m) return null;
  const i = MONTHS.findIndex((x) => x.toLowerCase() === m[1]);
  if (i < 0) return null;
  return { label: `${MONTHS[i]} ${m[2]}`, prefix: `${m[2]}-${String(i + 1).padStart(2, "0")}` };
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** TCGplayer's photo at another size of its own: "400w", "in_1000x1000". */
export const photoAt = (image: string, size: string) => image.replace(/_\d+w\.jpg$/, `_${size}.jpg`);
