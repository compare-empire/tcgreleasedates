// A set's link picture: its product, its day and today's price (lib/link-picture.tsx). Drawn at the daily build, one file per set.
import { allArchivedSets, gameOf, liveSets, setBySlug } from "@/lib/data";
import { homePicture, PICTURE, setPicture } from "@/lib/link-picture";

export const alt = "The set's main sealed product, its release date and the cheapest US price today";
export const size = PICTURE;
export const contentType = "image/png";

export const dynamicParams = false;
export function generateStaticParams() {
  return [...liveSets(), ...allArchivedSets()].map((s) => ({ game: gameOf(s).slug, set: s.slug }));
}

export default function Image({ params }: { params: { set: string } }) {
  const s = setBySlug(params.set);
  return s ? setPicture(s) : homePicture();
}
