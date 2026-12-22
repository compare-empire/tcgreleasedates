// A game's link picture: its next releases (lib/link-picture.tsx). Drawn at the daily build, one file per game.
import { gamesWithPages, releasedSets, setsOfGame, buildToday } from "@/lib/data";
import { gameBySlug } from "@/lib/games";
import { homePicture, pickReleases, PICTURE, releasesPicture } from "@/lib/link-picture";
import { isUpcoming } from "@/lib/window";

export const alt = "The next releases of this card game, with their dates";
export const size = PICTURE;
export const contentType = "image/png";

export const dynamicParams = false;
export function generateStaticParams() {
  return gamesWithPages().map((g) => ({ game: g.slug }));
}

export default function Image({ params }: { params: { game: string } }) {
  const g = gameBySlug(params.game);
  if (!g) return homePicture();
  const next = setsOfGame(g).filter((s) => isUpcoming(s, buildToday()));
  // Nothing announced: the newest that came out.
  const sets = next.length ? pickReleases(next, false) : releasedSets().filter((s) => s.line === g.id).slice(0, 4);
  return sets.length ? releasesPicture(`${g.short} release dates`, sets) : homePicture();
}
