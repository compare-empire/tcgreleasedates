// A month's link picture: its biggest releases (lib/link-picture.tsx). Drawn at the daily build, one file per month.
import { monthDates, setsInMonth } from "@/lib/data";
import { monthFromSlug, monthSlug } from "@/lib/format";
import { homePicture, pickReleases, PICTURE, releasesPicture } from "@/lib/link-picture";

export const alt = "The biggest trading card game releases of the month, with their dates";
export const size = PICTURE;
export const contentType = "image/png";

export const dynamicParams = false;
export function generateStaticParams() {
  return [...new Set(monthDates().map(monthSlug))].map((month) => ({ month }));
}

export default function Image({ params }: { params: { month: string } }) {
  const m = monthFromSlug(params.month);
  const sets = m ? pickReleases(setsInMonth(m.prefix).live, true) : [];
  return m && sets.length ? releasesPicture(`TCG releases in ${m.label}`, sets) : homePicture();
}
